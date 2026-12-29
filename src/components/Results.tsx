import { useEffect, useState } from 'react';
import NumberFlow from '@number-flow/react';
import { Check, Copy, Flame, RotateCcw, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { FORMAT_LABELS, Specimen } from '@/components/Specimen';
import { TiltCard } from '@/components/TiltCard';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { buildCopyText } from '@/hooks/useGame';
import type { GameStats, RoundRecord } from '@/types';

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

type ResultsProps = {
  stats: GameStats;
  records: RoundRecord[];
  onPlayAgain: () => void;
};

export function Results({ stats, records, onPlayAgain }: ResultsProps) {
  const prefersReducedMotion = useReducedMotion();
  const [openItem, setOpenItem] = useState<string>('');
  const [activeClueBySample, setActiveClueBySample] = useState<Record<string, number | null>>({});
  const [copied, setCopied] = useState(false);
  const [fallbackText, setFallbackText] = useState<string | null>(null);

  const [displayScore, setDisplayScore] = useState(() =>
    prefersReducedMotion ? stats.score : 0,
  );
  const [displayAccuracy, setDisplayAccuracy] = useState(() =>
    prefersReducedMotion ? stats.accuracyPct : 0,
  );
  const [displayStreak, setDisplayStreak] = useState(() =>
    prefersReducedMotion ? stats.bestStreak : 0,
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayScore(stats.score);
      setDisplayAccuracy(stats.accuracyPct);
      setDisplayStreak(stats.bestStreak);
      return;
    }
    const id = window.requestAnimationFrame(() => {
      setDisplayScore(stats.score);
      setDisplayAccuracy(stats.accuracyPct);
      setDisplayStreak(stats.bestStreak);
    });
    return () => window.cancelAnimationFrame(id);
  }, [prefersReducedMotion, stats.score, stats.accuracyPct, stats.bestStreak]);

  const summaryText = buildCopyText(stats, records);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setFallbackText(null);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setFallbackText(summaryText);
    }
  };

  const handleTileClick = (sampleId: string) => {
    setOpenItem((prev) => (prev === sampleId ? '' : sampleId));
  };

  const humanPct = stats.humanTotal > 0 ? (stats.humanCorrect / stats.humanTotal) * 100 : 0;
  const aiPct = stats.aiTotal > 0 ? (stats.aiCorrect / stats.aiTotal) * 100 : 0;
  const { confidenceSummary } = stats;

  return (
    <section className="mx-auto flex w-full max-w-[760px] flex-1 flex-col gap-6 px-5 py-7 sm:px-8 sm:py-9">
      {/* Embossed Dark Archival Ticket */}
      <TiltCard maxTilt={4} className="paper-cardstock px-6 py-6 sm:px-8 sm:py-7">
        <div className="paper-bevel -mx-6 -mt-6 mb-5 flex items-center justify-between border-b border-dashed border-[var(--border-hairline)] bg-[var(--surface-recessed)] px-6 py-3 text-sm font-medium text-[var(--ink-secondary)] sm:-mx-8 sm:-mt-7 sm:px-8">
          <span>Session ticket</span>
          <span className="tabular-nums">{stats.total} specimens evaluated</span>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
          <div>
            <p className="text-sm font-medium text-[var(--ink-secondary)]">Final score</p>
            <div className="font-serif-display mt-1 flex items-baseline gap-1 text-[3.5rem] leading-none text-[var(--ink-primary)] tabular-nums sm:text-[4.5rem]">
              <NumberFlow value={displayScore} respectMotionPreference />
              <span className="text-[var(--ink-secondary)]">/{stats.total}</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-sm font-medium text-[var(--ink-secondary)]">Accuracy</p>
              <p className="font-serif-display mt-1 text-[2.25rem] leading-none text-[var(--ink-primary)] tabular-nums sm:text-[2.75rem]">
                <NumberFlow value={displayAccuracy} suffix="%" respectMotionPreference />
              </p>
            </div>
            <div className="h-10 w-px bg-[var(--border-hairline)]" aria-hidden="true" />
            <div className="text-right">
              <p className="text-sm font-medium text-[var(--ink-secondary)]">Best streak</p>
              <p className="font-serif-display mt-1 flex items-center justify-end gap-1.5 text-[2.25rem] leading-none text-[var(--ink-primary)] tabular-nums sm:text-[2.75rem]">
                <Flame size={20} strokeWidth={1.5} className="text-[var(--accent-ai)]" aria-hidden="true" />
                <NumberFlow value={displayStreak} respectMotionPreference />
              </p>
            </div>
          </div>
        </div>

        <h2 className="font-serif-display mt-5 text-[2rem] leading-tight text-[var(--ink-primary)] sm:text-[2.5rem]">
          {stats.verdict}
        </h2>

        {/* Accuracy Bars */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-8">
          <div>
            <div className="mb-2 flex items-baseline justify-between text-sm">
              <span className="font-medium text-[var(--ink-primary)]">Human spotted</span>
              <span className="font-bold text-[var(--accent-human)] tabular-nums">
                {stats.humanCorrect}/{stats.humanTotal}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-recessed)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]">
              <div
                className="h-full rounded-full bg-[var(--accent-human)] transition-[width] duration-500 ease-out"
                style={{ width: `${humanPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-baseline justify-between text-sm">
              <span className="font-medium text-[var(--ink-primary)]">AI spotted</span>
              <span className="font-bold text-[var(--accent-ai)] tabular-nums">
                {stats.aiCorrect}/{stats.aiTotal}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-recessed)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]">
              <div
                className="h-full rounded-full bg-[var(--accent-ai)] transition-[width] duration-500 ease-out"
                style={{ width: `${aiPct}%` }}
              />
            </div>
          </div>
        </div>
      </TiltCard>

      {/* Bias Insight + Optional Confidence Calibration */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div
          className={`paper-bevel rounded-[16px] border border-[var(--border-hairline)] bg-[var(--surface-card)] px-6 py-4 ${
            confidenceSummary.used ? '' : 'sm:col-span-2'
          }`}
        >
          <p className="text-base font-bold text-[var(--ink-primary)]">{stats.biasTitle}</p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-[0.9375rem]">
            {stats.biasLine}
          </p>
        </div>

        {confidenceSummary.used && (
          <div className="paper-bevel rounded-[16px] border border-[var(--border-hairline)] bg-[var(--surface-card)] px-6 py-4">
            <p className="text-base font-bold text-[var(--ink-primary)]">
              Confidence calibration
            </p>
            <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--ink-secondary)] tabular-nums">
              {confidenceSummary.certainTotal > 0 && (
                <span>
                  Certain: <strong className="text-[var(--ink-primary)]">{confidenceSummary.certainCorrect}/{confidenceSummary.certainTotal}</strong> right
                </span>
              )}
              {confidenceSummary.hunchTotal > 0 && (
                <span>
                  Hunch: <strong className="text-[var(--ink-primary)]">{confidenceSummary.hunchCorrect}/{confidenceSummary.hunchTotal}</strong> right
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 10-Tile Round Strip with staggered flip */}
      <div>
        <p className="mb-2.5 text-sm font-medium text-[var(--ink-secondary)]">
          Round by round (select a tile to review)
        </p>
        <div
          className="grid grid-cols-5 gap-2 sm:grid-cols-10"
          style={{ perspective: '900px' }}
        >
          {records.map((rec, idx) => {
            const isHuman = rec.sample.source === 'human';
            const isSelected = openItem === rec.sample.id;

            return (
              <motion.button
                key={rec.sample.id}
                type="button"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, rotateX: -75 }}
                animate={{ opacity: 1, rotateX: 0 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.34, delay: idx * 0.045, ease: EASE_EDITORIAL }
                }
                onClick={() => handleTileClick(rec.sample.id)}
                aria-label={`Round ${idx + 1}: ${rec.isCorrect ? 'Correct' : 'Missed'}, written by ${isHuman ? 'human' : 'AI'}`}
                className={`paper-bevel flex min-h-[58px] cursor-pointer flex-col items-center justify-between rounded-[12px] border p-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)] ${
                  isSelected
                    ? 'border-[var(--accent-brass)] bg-[var(--surface-subtle)] ring-1 ring-[var(--accent-brass)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-subtle)]'
                }`}
              >
                <span className="text-sm font-medium text-[var(--ink-secondary)] tabular-nums">
                  {idx + 1}
                </span>

                <div className="flex items-center gap-1.5">
                  {rec.isCorrect ? (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ink-primary)] text-[var(--bg-desk)]">
                      <Check size={12} strokeWidth={2.25} aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[var(--ink-secondary)] bg-transparent text-[var(--ink-primary)]">
                      <X size={12} strokeWidth={2} aria-hidden="true" />
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: isHuman ? 'var(--accent-human)' : 'var(--accent-ai)',
                    }}
                    className="h-2 w-2 rounded-full"
                  />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Primary & Secondary Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <motion.button
          type="button"
          whileTap={prefersReducedMotion ? undefined : { y: 2, scale: 0.99 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          onClick={onPlayAgain}
          className="flex min-h-[64px] flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-[12px] border border-[var(--ink-primary)] border-b-4 border-b-[var(--ink-secondary)] bg-[var(--ink-primary)] px-7 py-3 text-[1.25rem] font-bold text-[var(--bg-desk)] transition-opacity hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent-brass)] active:border-b-2"
        >
          <RotateCcw size={20} strokeWidth={1.75} aria-hidden="true" />
          <span>Play Again</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
          onClick={handleCopy}
          className="flex min-h-[64px] cursor-pointer items-center justify-center gap-2.5 rounded-[12px] border border-[var(--border-hairline)] border-b-4 border-b-black/60 bg-[var(--surface-card)] px-6 py-3 text-base font-bold text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)] active:border-b-2 sm:min-w-[190px]"
        >
          <Copy size={18} strokeWidth={1.5} aria-hidden="true" />
          <span>{copied ? 'Copied' : 'Copy Result'}</span>
        </motion.button>
      </div>

      {fallbackText && (
        <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4">
          <p className="mb-2 text-sm font-medium text-[var(--ink-secondary)]">
            Clipboard unavailable. Select and copy your summary:
          </p>
          <textarea
            readOnly
            rows={5}
            value={fallbackText}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-[8px] border border-[var(--border-hairline)] bg-[var(--surface-recessed)] p-3 text-sm text-[var(--ink-primary)]"
          />
        </div>
      )}

      {/* Expandable Review Log */}
      <div className="paper-cardstock px-5 py-4 sm:px-7 sm:py-5">
        <h3 className="font-serif-display mb-2 text-[1.65rem] text-[var(--ink-primary)]">
          Review the samples
        </h3>
        <Accordion
          type="single"
          collapsible
          value={openItem}
          onValueChange={setOpenItem}
        >
          {records.map((rec, idx) => {
            const isHuman = rec.sample.source === 'human';
            const activeClue = activeClueBySample[rec.sample.id] ?? null;
            const setActiveClue = (clueIdx: number | null) =>
              setActiveClueBySample((prev) => ({ ...prev, [rec.sample.id]: clueIdx }));

            return (
              <AccordionItem
                key={rec.sample.id}
                value={rec.sample.id}
                className="accordion-lift border-[var(--border-hairline)] transition-[transform,box-shadow,background-color] duration-200 data-[state=open]:my-1 data-[state=open]:-translate-y-0.5 data-[state=open]:rounded-[12px] data-[state=open]:bg-[var(--surface-subtle)]/55 data-[state=open]:px-3 data-[state=open]:shadow-[0_10px_24px_-12px_rgba(0,0,0,0.55)]"
              >
                <AccordionTrigger className="min-h-[54px] cursor-pointer items-center py-3.5 text-base hover:no-underline">
                  <div className="flex flex-1 items-center justify-between gap-3 pr-2">
                    <div className="flex items-center gap-3">
                      {rec.isCorrect ? (
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--ink-primary)] text-[var(--bg-desk)]">
                          <Check size={14} strokeWidth={2.25} aria-hidden="true" />
                        </span>
                      ) : (
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--ink-secondary)] text-[var(--ink-primary)]">
                          <X size={14} strokeWidth={2} aria-hidden="true" />
                        </span>
                      )}
                      <span className="text-sm font-medium text-[var(--ink-secondary)] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-base font-medium text-[var(--ink-primary)]">
                        {FORMAT_LABELS[rec.sample.format]}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span
                        style={{
                          color: isHuman ? 'var(--accent-human)' : 'var(--accent-ai)',
                        }}
                      >
                        {isHuman ? 'Human' : 'AI'}
                      </span>
                    </div>
                  </div>
                </AccordionTrigger>

                <AccordionContent>
                  <div className="space-y-4 border-t border-[var(--border-hairline)] pt-4">
                    <Specimen
                      sample={rec.sample}
                      revealed
                      instantUnderlines
                      activeClueIndex={activeClue}
                      onActiveClueChange={setActiveClue}
                    />

                    {rec.sample.clues.length > 0 && (
                      <div className="flex flex-wrap gap-2" role="group" aria-label="Clue notes">
                        {rec.sample.clues.map((clue, cIdx) => {
                          const clueNum = cIdx + 1;
                          const isActive = activeClue === clueNum;

                          return (
                            <button
                              key={clueNum}
                              type="button"
                              aria-pressed={isActive}
                              onMouseEnter={() => setActiveClue(clueNum)}
                              onMouseLeave={() => setActiveClue(null)}
                              onFocus={() => setActiveClue(clueNum)}
                              onBlur={() => setActiveClue(null)}
                              onClick={() => setActiveClue(isActive ? null : clueNum)}
                              style={{
                                backgroundColor: isActive
                                  ? isHuman
                                    ? 'var(--accent-human-tint)'
                                    : 'var(--accent-ai-tint)'
                                  : 'var(--surface-recessed)',
                                borderColor: isActive
                                  ? isHuman
                                    ? 'var(--accent-human)'
                                    : 'var(--accent-ai)'
                                  : 'var(--border-hairline)',
                              }}
                              className="flex min-h-[38px] cursor-pointer items-center gap-2 rounded-[10px] border px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)]"
                            >
                              <span
                                style={{
                                  backgroundColor: isHuman
                                    ? 'var(--accent-human)'
                                    : 'var(--accent-ai)',
                                  color: 'var(--bg-desk)',
                                }}
                                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] text-xs font-bold tabular-nums"
                              >
                                {clueNum}
                              </span>
                              <span className="text-[var(--ink-primary)]">{clue.note}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="space-y-1 border-t border-[var(--border-hairline)] pt-3">
                      <p className="text-base leading-[1.65] text-[var(--ink-primary)]">
                        {rec.sample.explanation}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-[var(--ink-secondary)]">
                        <span>{rec.sample.origin}</span>
                        <span>Your guess: {rec.guess === 'human' ? 'Human' : 'AI'}</span>
                        {rec.confidence && (
                          <span className="capitalize">Confidence: {rec.confidence}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </div>
    </section>
  );
}
