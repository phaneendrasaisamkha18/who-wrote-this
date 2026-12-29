import type { RefObject } from 'react';
import { Check, X } from 'lucide-react';
import { Specimen } from '@/components/Specimen';
import type { Sample, Source } from '@/types';

type RoundProps = {
  sample: Sample;
  roundIndex: number;
  totalRounds: number;
  guess: Source | null;
  isRevealed: boolean;
  isLastRound: boolean;
  sampleRef: RefObject<HTMLElement | null>;
  nextButtonRef: RefObject<HTMLButtonElement | null>;
  onGuess: (choice: Source) => void;
  onNext: () => void;
};

export function Round({
  sample,
  roundIndex,
  totalRounds,
  guess,
  isRevealed,
  isLastRound,
  sampleRef,
  nextButtonRef,
  onGuess,
  onNext,
}: RoundProps) {
  const isCorrect = guess === sample.source;
  const roundLabel = String(roundIndex + 1).padStart(2, '0');

  return (
    <section className="mx-auto max-w-5xl px-6 py-8 pb-28 lg:pb-8">
      <div className="mb-6 flex items-baseline justify-between border-b border-[#E0D6C8] pb-3">
        <span
          className="text-3xl text-[#231A16]/30 tabular-nums"
          style={{ fontFamily: '"Instrument Serif", serif' }}
        >
          {roundLabel}
        </span>
        <span className="text-sm text-[#231A16]/70 tabular-nums">
          Round {roundIndex + 1} of {totalRounds}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <article
          ref={sampleRef}
          tabIndex={-1}
          aria-label={`Sample ${roundIndex + 1}`}
          className="outline-none lg:col-span-7"
        >
          <p className="mb-3 text-sm text-[#231A16]/65 capitalize">{sample.format}</p>
          <Specimen sample={sample} revealed={isRevealed} />
        </article>

        <aside className="lg:col-span-5 lg:border-l lg:border-[#E0D6C8] lg:pl-8">
          <p className="mb-4 text-base font-medium">Who wrote this?</p>

          {!isRevealed ? (
            <div className="fixed inset-x-0 bottom-0 z-20 flex gap-3 border-t border-[#E0D6C8] bg-[#FBF7F0] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:static lg:border-t-0 lg:bg-transparent lg:p-0">
              <button
                type="button"
                onClick={() => onGuess('human')}
                className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-between border border-[#231A16] bg-[#F2EAE0] px-4 py-3 text-base font-medium text-[#231A16] hover:bg-[#E0D6C8]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
              >
                <span>Human</span>
                <kbd className="key-hint border border-[#231A16]/25 px-1.5 py-0.5 text-xs">H</kbd>
              </button>
              <button
                type="button"
                onClick={() => onGuess('ai')}
                className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-between border border-[#231A16] bg-[#F2EAE0] px-4 py-3 text-base font-medium text-[#231A16] hover:bg-[#E0D6C8]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
              >
                <span>AI</span>
                <kbd className="key-hint border border-[#231A16]/25 px-1.5 py-0.5 text-xs">A</kbd>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div aria-live="polite" className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-base font-medium">
                  {isCorrect ? (
                    <Check size={18} strokeWidth={1.5} className="text-[#4A6B5D]" aria-hidden="true" />
                  ) : (
                    <X size={18} strokeWidth={1.5} className="text-[#9E4226]" aria-hidden="true" />
                  )}
                  <span>{isCorrect ? 'You were right' : 'Not this time'}</span>
                </div>
                <span
                  className={`border px-2 py-0.5 text-xs font-medium tracking-wider uppercase ${
                    sample.source === 'human'
                      ? 'border-[#4A6B5D] text-[#4A6B5D]'
                      : 'border-[#C25E3E] text-[#9E4226]'
                  }`}
                >
                  {sample.source === 'human' ? 'HUMAN' : 'SYNTHETIC'}
                </span>
              </div>

              <p className="text-sm text-[#231A16]/75">{sample.origin}</p>
              <p className="text-base leading-relaxed">{sample.explanation}</p>

              {sample.clues.length > 0 && (
                <ol className="space-y-2 border-t border-[#E0D6C8] pt-4 text-sm">
                  {sample.clues.map((clue, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-medium tabular-nums">[{idx + 1}]</span>
                      <span>{clue.note}</span>
                    </li>
                  ))}
                </ol>
              )}

              <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#E0D6C8] bg-[#FBF7F0] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:static lg:border-t-0 lg:bg-transparent lg:p-0 lg:pt-2">
                <button
                  ref={nextButtonRef}
                  type="button"
                  onClick={onNext}
                  className="min-h-[48px] w-full cursor-pointer border border-[#231A16] bg-[#231A16] px-5 py-3 text-base font-medium text-[#FBF7F0] hover:bg-[#231A16]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
                >
                  {isLastRound ? 'See results' : 'Next'}
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
