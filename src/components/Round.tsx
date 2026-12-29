import { useEffect, type RefObject } from 'react';
import { Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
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

function ArchivalStamp({ source }: { source: Source }) {
  const isHuman = source === 'human';
  const color = isHuman ? '#4A6B5D' : '#C25E3E';
  const label = isHuman ? 'HUMAN' : 'SYNTHETIC';

  return (
    <motion.div
      initial={{ scale: 1.12, opacity: 0, rotate: -6 }}
      animate={{ scale: 1, opacity: 1, rotate: -4 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="shrink-0 select-none"
      aria-label={`Classified as ${label}`}
    >
      <svg
        width="108"
        height="38"
        viewBox="0 0 108 38"
        role="img"
        aria-hidden="true"
        className="overflow-visible"
      >
        <rect
          x="1.5"
          y="1.5"
          width="105"
          height="35"
          rx="2"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
        <rect
          x="4.5"
          y="4.5"
          width="99"
          height="29"
          rx="1"
          fill="none"
          stroke={color}
          strokeWidth="0.75"
          strokeOpacity="0.65"
        />
        <text
          x="54"
          y="23"
          textAnchor="middle"
          fill={color}
          fontFamily='"DM Sans", sans-serif'
          fontSize="12"
          fontWeight="700"
          letterSpacing="2.2"
        >
          {label}
        </text>
      </svg>
    </motion.div>
  );
}

function RoundStage({
  sample,
  roundIndex,
  totalRounds,
  isRevealed,
  isLastRound,
  isCorrect,
  sampleRef,
  nextButtonRef,
  onGuess,
  onNext,
}: {
  sample: Sample;
  roundIndex: number;
  totalRounds: number;
  isRevealed: boolean;
  isLastRound: boolean;
  isCorrect: boolean;
  sampleRef: RefObject<HTMLElement | null>;
  nextButtonRef: RefObject<HTMLButtonElement | null>;
  onGuess: (choice: Source) => void;
  onNext: () => void;
}) {
  useEffect(() => {
    if (!isRevealed) {
      sampleRef.current?.focus({ preventScroll: true });
    }
  }, [sampleRef, isRevealed]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="grid flex-1 grid-cols-1 gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-12"
    >
      <article
        ref={sampleRef}
        tabIndex={-1}
        aria-label={`Sample ${roundIndex + 1} of ${totalRounds}`}
        className="outline-none"
      >
        <Specimen sample={sample} revealed={isRevealed} />
      </article>

      <aside className="flex flex-col lg:max-h-[calc(100vh-13rem)] lg:overflow-y-auto lg:border-l lg:border-[#E0D6C8] lg:pl-10">
        <p className="font-serif-display text-2xl leading-tight text-[#231A16]">
          Who wrote this?
        </p>

        {!isRevealed ? (
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E0D6C8] bg-[#FBF7F0] px-5 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] lg:static lg:mt-6 lg:border-t-0 lg:bg-transparent lg:p-0">
            <div className="mx-auto grid max-w-md grid-cols-2 gap-3 lg:max-w-none lg:grid-cols-1 lg:gap-3.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => onGuess('human')}
                className="hover-lift flex min-h-[48px] cursor-pointer items-center justify-between rounded-[3px] border border-[#E0D6C8] bg-[#F2EAE0] px-5 py-3.5 text-base font-medium text-[#231A16] hover:border-[#231A16]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
              >
                <span>Human</span>
                <kbd className="key-hint rounded-[2px] border border-[#231A16]/20 bg-[#FBF7F0] px-2 py-0.5 text-xs font-medium text-[#231A16]/75">
                  H
                </kbd>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => onGuess('ai')}
                className="hover-lift flex min-h-[48px] cursor-pointer items-center justify-between rounded-[3px] border border-[#E0D6C8] bg-[#F2EAE0] px-5 py-3.5 text-base font-medium text-[#231A16] hover:border-[#231A16]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
              >
                <span>AI</span>
                <kbd className="key-hint rounded-[2px] border border-[#231A16]/20 bg-[#FBF7F0] px-2 py-0.5 text-xs font-medium text-[#231A16]/75">
                  A
                </kbd>
              </motion.button>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 space-y-5"
          >
            <div
              aria-live="polite"
              className="flex items-center justify-between gap-4 border-y border-[#E0D6C8] py-3.5"
            >
              <div className="flex items-center gap-2.5 text-base font-medium text-[#231A16]">
                {isCorrect ? (
                  <Check size={18} strokeWidth={1.5} className="shrink-0 text-[#231A16]" aria-hidden="true" />
                ) : (
                  <X size={18} strokeWidth={1.5} className="shrink-0 text-[#231A16]" aria-hidden="true" />
                )}
                <span>{isCorrect ? 'You were right' : 'Not this time'}</span>
              </div>
              <ArchivalStamp source={sample.source} />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-[#231A16]/75">{sample.origin}</p>
              <p className="text-[1rem] leading-[1.62] text-[#231A16]">{sample.explanation}</p>
            </div>

            {sample.clues.length > 0 && (
              <div className="border-t border-[#E0D6C8] pt-4">
                <p className="mb-3 text-sm font-medium text-[#231A16]/75">Proofreader’s notes</p>
                <ol className="space-y-2.5 text-sm leading-relaxed text-[#231A16]">
                  {sample.clues.map((clue, idx) => {
                    const markerClass =
                      sample.source === 'human'
                        ? 'border-b-[1.5px] border-solid border-[#4A6B5D] text-[#4A6B5D]'
                        : 'border-b-[1.5px] border-dashed border-[#C25E3E] text-[#9E4226]';
                    return (
                      <li key={idx} className="flex items-baseline gap-2.5">
                        <span className={`shrink-0 pb-0.5 text-xs font-bold tabular-nums ${markerClass}`}>
                          {idx + 1}
                        </span>
                        <span>{clue.note}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E0D6C8] bg-[#FBF7F0] px-5 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] lg:static lg:border-t-0 lg:bg-transparent lg:p-0 lg:pt-1">
              <div className="mx-auto max-w-md lg:max-w-none">
                <motion.button
                  ref={nextButtonRef}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={onNext}
                  className="hover-lift flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-[3px] border border-[#231A16] bg-[#231A16] px-5 py-3 text-base font-medium text-[#FBF7F0] hover:bg-[#231A16]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
                >
                  <span>{isLastRound ? 'See results' : 'Next'}</span>
                  <kbd className="key-hint rounded-[2px] border border-[#FBF7F0]/30 px-2 py-0.5 text-xs font-medium text-[#FBF7F0]/80">
                    Enter
                  </kbd>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </aside>
    </motion.div>
  );
}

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
  const roundNumeral = String(roundIndex + 1).padStart(2, '0');
  const progressPct = ((roundIndex + (isRevealed ? 1 : 0)) / totalRounds) * 100;

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 pt-5 pb-6 sm:px-10 lg:py-6">
      <header className="mb-5 shrink-0">
        <div className="flex items-end justify-between gap-4 pb-3">
          <span
            aria-hidden="true"
            className="font-serif-display text-[3.25rem] leading-[0.82] text-[#231A16]/[0.1] select-none tabular-nums lg:text-[4.25rem]"
          >
            {roundNumeral}
          </span>
          <div className="text-right">
            <span className="text-sm font-medium text-[#231A16]/75 tabular-nums">
              {roundIndex + 1} / {totalRounds}
            </span>
          </div>
        </div>
        <div className="editorial-double-rule relative">
          <div
            className="absolute inset-y-0 left-0 bg-[#231A16]/55 transition-[width] duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      <AnimatePresence mode="wait">
        <RoundStage
          key={sample.id}
          sample={sample}
          roundIndex={roundIndex}
          totalRounds={totalRounds}
          isRevealed={isRevealed}
          isLastRound={isLastRound}
          isCorrect={isCorrect}
          sampleRef={sampleRef}
          nextButtonRef={nextButtonRef}
          onGuess={onGuess}
          onNext={onNext}
        />
      </AnimatePresence>
    </section>
  );
}
