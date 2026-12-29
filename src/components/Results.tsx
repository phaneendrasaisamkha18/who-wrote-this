import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, X } from 'lucide-react';
import { Specimen } from '@/components/Specimen';
import { buildCopyText } from '@/hooks/useGame';
import type { GameStats, RoundRecord } from '@/types';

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
    <section className="mx-auto max-w-3xl px-6 py-10">
      <div className="border-b border-[#E0D6C8] pb-6">
        <p className="text-5xl tabular-nums" style={{ fontFamily: '"Instrument Serif", serif' }}>
          {stats.score} / {stats.total}
        </p>
        <h2
          className="mt-2 text-3xl text-[#231A16]"
          style={{ fontFamily: '"Instrument Serif", serif' }}
        >
          {stats.verdict}
        </h2>
        <p className="mt-2 text-base text-[#231A16]/75">{stats.biasLine}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 border-b border-[#E0D6C8] py-6 sm:grid-cols-2">
        <div>
          <div className="mb-2 flex justify-between text-sm">
            <span>Human spotted</span>
            <span className="tabular-nums">
              {stats.humanCorrect}/{stats.humanTotal}
            </span>
          </div>
          <div className="h-1.5 w-full bg-[#E0D6C8]">
            <div className="h-full bg-[#4A6B5D]" style={{ width: `${humanPct}%` }} />
          </div>
        </div>

        <div>
          <div className="mb-2 flex justify-between text-sm">
            <span>AI spotted</span>
            <span className="tabular-nums">
              {stats.aiCorrect}/{stats.aiTotal}
            </span>
          </div>
          <div className="h-1.5 w-full bg-[#E0D6C8]">
            <div className="h-full bg-[#C25E3E]" style={{ width: `${aiPct}%` }} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 py-6">
        <button
          type="button"
          onClick={onPlayAgain}
          className="min-h-[48px] cursor-pointer border border-[#231A16] bg-[#231A16] px-6 py-3 text-base font-medium text-[#FBF7F0] hover:bg-[#231A16]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
        >
          Play again
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="flex min-h-[48px] cursor-pointer items-center gap-2 border border-[#231A16] bg-[#F2EAE0] px-5 py-3 text-base font-medium text-[#231A16] hover:bg-[#E0D6C8]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
        >
          <Copy size={16} strokeWidth={1.5} aria-hidden="true" />
          <span>{copied ? 'Copied' : 'Copy result'}</span>
        </button>
      </div>

      {fallbackText && (
        <div className="mb-6 border border-[#E0D6C8] bg-[#F2EAE0] p-4">
          <p className="mb-2 text-xs text-[#231A16]/75">Select and copy your result:</p>
          <textarea
            readOnly
            rows={4}
            value={fallbackText}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full border border-[#E0D6C8] bg-[#FBF7F0] p-2 text-sm"
          />
        </div>
      )}

      <div className="mt-4">
        <h3 className="mb-3 text-lg font-medium">Specimen Review Log</h3>
        <div className="divide-y divide-[#E0D6C8] border-y border-[#E0D6C8]">
          {records.map((rec, idx) => {
            const isOpen = expandedIndex === idx;
            return (
              <div key={rec.sample.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedIndex(isOpen ? null : idx)}
                  className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
                >
                  <div className="flex items-center gap-3">
                    {rec.isCorrect ? (
                      <Check size={16} strokeWidth={1.5} className="text-[#4A6B5D]" aria-hidden="true" />
                    ) : (
                      <X size={16} strokeWidth={1.5} className="text-[#9E4226]" aria-hidden="true" />
                    )}
                    <span className="text-sm font-medium tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm capitalize">{rec.sample.format}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[#231A16]/75">
                    <span>{rec.sample.source === 'human' ? 'Human' : 'AI'}</span>
                    {isOpen ? (
                      <ChevronUp size={16} strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true" />
                    )}
                  </div>
                </button>
                {isOpen && (
                  <div className="space-y-4 pb-5 pt-2">
                    <Specimen sample={rec.sample} revealed />
                    <p className="text-sm text-[#231A16]/75">{rec.sample.origin}</p>
                    <p className="text-base">{rec.sample.explanation}</p>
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
