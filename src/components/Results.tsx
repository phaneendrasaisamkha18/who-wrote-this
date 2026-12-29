import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, X } from 'lucide-react';
import { motion } from 'motion/react';
import { Specimen } from '@/components/Specimen';
import { buildCopyText } from '@/hooks/useGame';
import type { Format, GameStats, RoundRecord } from '@/types';

const FORMAT_LABELS: Record<Format, string> = {
  email: 'Email',
  review: 'Product review',
  chat: 'Chat message',
  commit: 'Commit message',
  literary: 'Literary excerpt',
  product: 'Product description',
};

type ResultsProps = {
  stats: GameStats;
  records: RoundRecord[];
  onPlayAgain: () => void;
};

export function Results({ stats, records, onPlayAgain }: ResultsProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [fallbackText, setFallbackText] = useState<string | null>(null);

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

  const humanPct = stats.humanTotal > 0 ? (stats.humanCorrect / stats.humanTotal) * 100 : 0;
  const aiPct = stats.aiTotal > 0 ? (stats.aiCorrect / stats.aiTotal) * 100 : 0;

  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-10 sm:px-10">
      <div className="editorial-double-rule mb-8" aria-hidden="true" />

      <div className="pb-7">
        <p className="font-serif-display text-[4rem] leading-none text-[#231A16] tabular-nums sm:text-[5rem]">
          {stats.score}/{stats.total}
        </p>
        <h2 className="font-serif-display mt-3 text-3xl text-[#231A16] sm:text-4xl">
          {stats.verdict}
        </h2>
        <p className="mt-2.5 text-base text-[#231A16]/80">{stats.biasLine}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 border-y border-[#E0D6C8] py-6 sm:grid-cols-2 sm:gap-10">
        <div>
          <div className="mb-2.5 flex items-baseline justify-between text-sm">
            <span className="font-medium text-[#231A16]">Human spotted</span>
            <span className="font-medium text-[#4A6B5D] tabular-nums">
              {stats.humanCorrect}/{stats.humanTotal}
            </span>
          </div>
          <div className="h-[3px] w-full bg-[#E0D6C8]">
            <div className="h-full bg-[#4A6B5D]" style={{ width: `${humanPct}%` }} />
          </div>
        </div>

        <div>
          <div className="mb-2.5 flex items-baseline justify-between text-sm">
            <span className="font-medium text-[#231A16]">AI spotted</span>
            <span className="font-medium text-[#9E4226] tabular-nums">
              {stats.aiCorrect}/{stats.aiTotal}
            </span>
          </div>
          <div className="h-[3px] w-full bg-[#E0D6C8]">
            <div className="h-full bg-[#C25E3E]" style={{ width: `${aiPct}%` }} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 py-7">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onPlayAgain}
          className="hover-lift min-h-[48px] cursor-pointer rounded-[3px] border border-[#231A16] bg-[#231A16] px-7 py-3 text-base font-medium text-[#FBF7F0] hover:bg-[#231A16]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
        >
          Play again
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={handleCopy}
          className="hover-lift flex min-h-[48px] cursor-pointer items-center gap-2 rounded-[3px] border border-[#E0D6C8] bg-[#F2EAE0] px-5 py-3 text-base font-medium text-[#231A16] hover:border-[#231A16]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
        >
          <Copy size={16} strokeWidth={1.5} aria-hidden="true" />
          <span>{copied ? 'Copied' : 'Copy result'}</span>
        </motion.button>
      </div>

      {fallbackText && (
        <div className="mb-7 bg-[#F2EAE0] p-4">
          <p className="mb-2 text-xs font-medium text-[#231A16]/75">
            Clipboard access was unavailable. Select and copy your result:
          </p>
          <textarea
            readOnly
            rows={4}
            value={fallbackText}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full border border-[#E0D6C8] bg-[#FBF7F0] p-3 text-sm text-[#231A16]"
          />
        </div>
      )}

      <div className="mt-2">
        <h3 className="font-serif-display mb-4 text-2xl text-[#231A16]">
          Specimen review log
        </h3>
        <div className="divide-y divide-[#E0D6C8] border-y border-[#E0D6C8]">
          {records.map((rec, idx) => {
            const isOpen = expandedIndex === idx;
            const isHuman = rec.sample.source === 'human';
            return (
              <div key={rec.sample.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedIndex(isOpen ? null : idx)}
                  className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-[#F2EAE0]/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
                >
                  <div className="flex items-center gap-3.5">
                    {rec.isCorrect ? (
                      <Check size={16} strokeWidth={1.5} className="shrink-0 text-[#231A16]" aria-hidden="true" />
                    ) : (
                      <X size={16} strokeWidth={1.5} className="shrink-0 text-[#231A16]" aria-hidden="true" />
                    )}
                    <span className="font-serif-display text-lg text-[#231A16]/55 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-medium text-[#231A16]">
                      {FORMAT_LABELS[rec.sample.format]}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-sm">
                    <span
                      className={`font-medium ${
                        isHuman ? 'text-[#4A6B5D]' : 'text-[#9E4226]'
                      }`}
                    >
                      {isHuman ? 'Human' : 'AI'}
                    </span>
                    {isOpen ? (
                      <ChevronUp size={16} strokeWidth={1.5} className="text-[#231A16]/70" aria-hidden="true" />
                    ) : (
                      <ChevronDown size={16} strokeWidth={1.5} className="text-[#231A16]/70" aria-hidden="true" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="space-y-4 pb-6 pt-3">
                    <Specimen sample={rec.sample} revealed />
                    <div className="space-y-2 border-t border-[#E0D6C8] pt-3">
                      <p className="text-sm font-medium text-[#231A16]/75">{rec.sample.origin}</p>
                      <p className="text-base leading-relaxed text-[#231A16]">{rec.sample.explanation}</p>
                    </div>
                    {rec.sample.clues.length > 0 && (
                      <ol className="space-y-2 text-sm text-[#231A16]/90">
                        {rec.sample.clues.map((clue, cIdx) => {
                          const markerClass = isHuman
                            ? 'border-b-[1.5px] border-solid border-[#4A6B5D] text-[#4A6B5D]'
                            : 'border-b-[1.5px] border-dashed border-[#C25E3E] text-[#9E4226]';
                          return (
                            <li key={cIdx} className="flex items-baseline gap-2.5">
                              <span className={`shrink-0 pb-0.5 text-xs font-bold tabular-nums ${markerClass}`}>
                                {cIdx + 1}
                              </span>
                              <span>{clue.note}</span>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
