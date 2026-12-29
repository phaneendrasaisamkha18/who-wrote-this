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

  return (
    <section className="mx-auto flex w-full max-w-[760px] flex-1 flex-col gap-6 px-5 py-7 sm:px-8 sm:py-9">
      {/* Embossed Score Ticket wrapped in TiltCard ±5deg */}
      <TiltCard maxTilt={5} className="paper-cardstock px-6 py-6 sm:px-8 sm:py-7">
        <div className="paper-bevel -mx-6 -mt-6 mb-5 flex items-center justify-between border-b border-dashed border-[#E8DFD3] bg-[#F2EAE0]/55 px-6 py-3 text-sm font-medium text-[#6B5B53] sm:-mx-8 sm:-mt-7 sm:px-8">
          <span>Session ticket</span>
          <span className="tabular-nums">{stats.total} specimens evaluated</span>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E8DFD3] pb-5">
          <div>
            <p className="text-sm font-medium text-[#6B5B53]">Final score</p>
            <div
              className="font-serif-display mt-1 flex items-baseline gap-1 text-[3.5rem] leading-none text-[#231A16] tabular-nums sm:text-[4.5rem]"
              style={{ textShadow: '0 1px 0 rgba(255, 252, 247, 0.9)' }}
            >
              <NumberFlow value={displayScore} respectMotionPreference />
              <span className="text-[#6B5B53]">/{stats.total}</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-sm font-medium text-[#6B5B53]">Accuracy</p>
              <p className="font-serif-display mt-1 text-[2.25rem] leading-none text-[#231A16] tabular-nums sm:text-[2.75rem]">
                <NumberFlow value={displayAccuracy} suffix="%" respectMotionPreference />
              </p>
            </div>
            <div className="h-10 w-px bg-[#E8DFD3]" aria-hidden="true" />
            <div className="text-right">
              <p className="text-sm font-medium text-[#6B5B53]">Best streak</p>
              <p className="font-serif-display mt-1 flex items-center justify-end gap-1.5 text-[2.25rem] leading-none text-[#231A16] tabular-nums sm:text-[2.75rem]">
                <Flame size={20} strokeWidth={1.5} className="text-[#9E4226]" aria-hidden="true" />
                <NumberFlow value={displayStreak} respectMotionPreference />
              </p>
            </div>
          </div>
        </div>

        <h2 className="font-serif-display mt-5 text-[2rem] leading-tight text-[#231A16] sm:text-[2.5rem]">
          {stats.verdict}
        </h2>

        {/* Accuracy Bars */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-8">
          <div>
            <div className="mb-2 flex items-baseline justify-between text-sm">
              <span className="font-medium text-[#231A16]">Human spotted</span>
              <span className="font-bold text-[#3E6254] tabular-nums">
                {stats.humanCorrect}/{stats.humanTotal}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E8DFD3] shadow-[inset_0_1px_2px_rgba(35,26,22,0.08)]">
              <div
                className="h-full rounded-full bg-[#3E6254] transition-[width] duration-500 ease-out"
                style={{ width: `${humanPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-baseline justify-between text-sm">
              <span className="font-medium text-[#231A16]">AI spotted</span>
              <span className="font-bold text-[#9E4226] tabular-nums">
                {stats.aiCorrect}/{stats.aiTotal}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E8DFD3] shadow-[inset_0_1px_2px_rgba(35,26,22,0.08)]">
              <div
                className="h-full rounded-full bg-[#9E4226] transition-[width] duration-500 ease-out"
                style={{ width: `${aiPct}%` }}
              />
            </div>
          </div>
        </div>
      </TiltCard>

      {/* Bias Insight Card */}
      <div className="paper-bevel rounded-[16px] border border-[#E8DFD3] bg-[#F2EAE0]/75 px-6 py-4">
        <p className="text-base font-bold text-[#231A16]">{stats.biasTitle}</p>
        <p className="mt-1 text-sm leading-relaxed text-[#6B5B53] sm:text-[0.9375rem]">
          {stats.biasLine}
        </p>
      </div>

      {/* 10-Tile Round Strip with staggered flip */}
      <div>
        <p className="mb-2.5 text-sm font-medium text-[#6B5B53]">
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
                className={`paper-bevel flex min-h-[58px] cursor-pointer flex-col items-center justify-between rounded-[12px] border p-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231A16] ${
                  isSelected
                    ? 'border-[#231A16] bg-[#FFFCF7] ring-2 ring-[#231A16]/20'
                    : 'border-[#E8DFD3] bg-[#FFFCF7] hover:border-[#6B5B53]'
                }`}
              >
                <span className="text-sm font-medium text-[#6B5B53] tabular-nums">
                  {idx + 1}
                </span>

                <div className="flex items-center gap-1.5">
                  {rec.isCorrect ? (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#231A16] text-[#FBF7F0]">
                      <Check size={12} strokeWidth={2.25} aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#231A16] bg-transparent text-[#231A16]">
                      <X size={12} strokeWidth={2} aria-hidden="true" />
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${
                      isHuman ? 'bg-[#3E6254]' : 'bg-[#9E4226]'
                    }`}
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
          className="flex min-h-[64px] flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-[12px] border border-[#231A16] border-b-4 border-b-[#0D0907] bg-[#231A16] px-7 py-3 text-[1.25rem] font-bold text-[#FBF7F0] transition-colors hover:bg-[#332721] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#231A16] active:border-b-2"
        >
          <RotateCcw size={20} strokeWidth={1.75} aria-hidden="true" />
          <span>Play Again</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
          onClick={handleCopy}
          className="flex min-h-[64px] cursor-pointer items-center justify-center gap-2.5 rounded-[12px] border border-[#E8DFD3] border-b-4 border-b-[#D5C9B9] bg-[#FFFCF7] px-6 py-3 text-base font-bold text-[#231A16] transition-colors hover:border-[#6B5B53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231A16] active:border-b-2 sm:min-w-[190px]"
        >
          <Copy size={18} strokeWidth={1.5} aria-hidden="true" />
          <span>{copied ? 'Copied' : 'Copy Result'}</span>
        </motion.button>
      </div>

      {fallbackText && (
        <div className="rounded-[12px] border border-[#E8DFD3] bg-[#FFFCF7] p-4">
          <p className="mb-2 text-sm font-medium text-[#6B5B53]">
            Clipboard unavailable. Select and copy your summary:
          </p>
          <textarea
            readOnly
            rows={5}
            value={fallbackText}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-[8px] border border-[#E8DFD3] bg-[#FBF7F0] p-3 text-sm text-[#231A16]"
          />
        </div>
      )}

      {/* Expandable Review Log with soft lift on open */}
      <div className="paper-cardstock px-5 py-4 sm:px-7 sm:py-5">
        <h3 className="font-serif-display mb-2 text-[1.65rem] text-[#231A16]">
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
                className="accordion-lift border-[#E8DFD3] transition-[transform,box-shadow,background-color] duration-200 data-[state=open]:my-1 data-[state=open]:-translate-y-0.5 data-[state=open]:rounded-[12px] data-[state=open]:bg-[#FFFCF7] data-[state=open]:px-3 data-[state=open]:shadow-[0_6px_18px_-8px_rgba(35,26,22,0.12)]"
              >
                <AccordionTrigger className="min-h-[54px] cursor-pointer items-center py-3.5 text-base hover:no-underline">
                  <div className="flex flex-1 items-center justify-between gap-3 pr-2">
                    <div className="flex items-center gap-3">
                      {rec.isCorrect ? (
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#231A16] text-[#FBF7F0]">
                          <Check size={14} strokeWidth={2.25} aria-hidden="true" />
                        </span>
                      ) : (
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#231A16] text-[#231A16]">
                          <X size={14} strokeWidth={2} aria-hidden="true" />
                        </span>
                      )}
                      <span className="text-sm font-medium text-[#6B5B53] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-base font-medium text-[#231A16]">
                        {FORMAT_LABELS[rec.sample.format]}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span
                        className={isHuman ? 'text-[#3E6254]' : 'text-[#9E4226]'}
                      >
                        {isHuman ? 'Human' : 'AI'}
                      </span>
                    </div>
                  </div>
                </AccordionTrigger>

                <AccordionContent>
                  <div className="space-y-4 border-t border-[#E8DFD3] pt-4">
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
                          const badgeStyles = isHuman
                            ? 'bg-[#3E6254] text-[#FBF7F0]'
                            : 'bg-[#9E4226] text-[#FBF7F0]';
                          const activeStyles = isHuman
                            ? 'border-[#3E6254] bg-[#EBF2EE]'
                            : 'border-[#9E4226] bg-[#FAEEE9]';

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
                              className={`flex min-h-[38px] cursor-pointer items-center gap-2 rounded-[10px] border px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231A16] ${
                                isActive
                                  ? activeStyles
                                  : 'border-[#E8DFD3] bg-[#FBF7F0] hover:border-[#6B5B53]'
                              }`}
                            >
                              <span
                                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] text-xs font-bold tabular-nums ${badgeStyles}`}
                              >
                                {clueNum}
                              </span>
                              <span className="text-[#231A16]">{clue.note}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="space-y-1 border-t border-[#E8DFD3] pt-3">
                      <p className="text-base leading-[1.65] text-[#231A16]">
                        {rec.sample.explanation}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-[#6B5B53]">
                        <span>{rec.sample.origin}</span>
                        <span>Your guess: {rec.guess === 'human' ? 'Human' : 'AI'}</span>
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
