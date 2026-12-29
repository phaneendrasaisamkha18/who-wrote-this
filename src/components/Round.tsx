import { useEffect, useId, useState, type RefObject } from 'react';
import NumberFlow from '@number-flow/react';
import { ArrowRight, Check, Cpu, Flame, Pen, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { FORMAT_LABELS, Specimen } from '@/components/Specimen';
import type { RoundRecord, Sample, Source } from '@/types';

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

type RoundProps = {
  sample: Sample;
  roundIndex: number;
  totalRounds: number;
  guess: Source | null;
  isLocked: boolean;
  isSuspense: boolean;
  isRevealed: boolean;
  isLastRound: boolean;
  records: RoundRecord[];
  liveScore: number;
  streak: number;
  sampleRef: RefObject<HTMLElement | null>;
  nextButtonRef: RefObject<HTMLButtonElement | null>;
  onGuess: (choice: Source) => void;
  onNext: () => void;
};

function ArchivalStamp({ source, reduced }: { source: Source; reduced: boolean | null }) {
  const filterId = useId();
  const isHuman = source === 'human';
  const color = isHuman ? '#3E6254' : '#9E4226';
  const label = isHuman ? 'HUMAN' : 'AI';

  return (
    <motion.div
      initial={reduced ? { opacity: 1, scale: 1, rotate: -8 } : { scale: 1.35, opacity: 0, rotate: -14 }}
      animate={{ scale: 1, opacity: 1, rotate: -8 }}
      transition={reduced ? { duration: 0 } : { duration: 0.24, ease: EASE_EDITORIAL }}
      className="shrink-0 select-none"
      aria-hidden="true"
    >
      <svg
        width="82"
        height="30"
        viewBox="0 0 82 30"
        className="overflow-visible"
      >
        <defs>
          <filter id={filterId} x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="2" seed="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.15" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter={`url(#${filterId})`}>
          <rect
            x="1"
            y="1"
            width="80"
            height="28"
            rx="3"
            fill="none"
            stroke={color}
            strokeWidth="1.75"
          />
          <rect
            x="3.5"
            y="3.5"
            width="75"
            height="23"
            rx="1.5"
            fill="none"
            stroke={color}
            strokeWidth="0.75"
            strokeOpacity="0.65"
          />
          <text
            x="41"
            y="19"
            textAnchor="middle"
            fill={color}
            fontFamily='"DM Sans", sans-serif'
            fontSize="12"
            fontWeight="700"
            letterSpacing="2"
          >
            {label}
          </text>
        </g>
      </svg>
    </motion.div>
  );
}

function RoundStage({
  sample,
  roundIndex,
  totalRounds,
  guess,
  isLocked,
  isRevealed,
  isLastRound,
  isCorrect,
  reduced,
  sampleRef,
  nextButtonRef,
  onGuess,
  onNext,
}: {
  sample: Sample;
  roundIndex: number;
  totalRounds: number;
  guess: Source | null;
  isLocked: boolean;
  isRevealed: boolean;
  isLastRound: boolean;
  isCorrect: boolean;
  reduced: boolean | null;
  sampleRef: RefObject<HTMLElement | null>;
  nextButtonRef: RefObject<HTMLButtonElement | null>;
  onGuess: (choice: Source) => void;
  onNext: () => void;
}) {
  const [activeClueIndex, setActiveClueIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!isLocked) {
      sampleRef.current?.focus({ preventScroll: true });
    }
  }, [sampleRef, isLocked]);

  const isHumanSource = sample.source === 'human';

  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduced ? { opacity: 1 } : { opacity: 0, x: -24 }}
      transition={reduced ? { duration: 0 } : { duration: 0.28, ease: EASE_EDITORIAL }}
      className="flex flex-col gap-3.5"
    >
      {/* Question / Verdict Bar slot (stable height so nothing above the action area jumps) */}
      <div className="min-h-[54px] flex items-center" aria-live="polite">
        {!isRevealed ? (
          <h2 className="font-serif-display text-[1.75rem] leading-tight text-[#231A16] sm:text-[2rem]">
            Did a person or AI write this?
          </h2>
        ) : (
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.2, ease: EASE_EDITORIAL }}
            className="flex min-h-[54px] w-full flex-wrap items-center justify-between gap-2 rounded-[12px] bg-[#231A16] px-4 py-2 text-[#FBF7F0]"
          >
            <div className="flex items-center gap-2.5 text-base font-bold sm:text-lg">
              {isCorrect ? (
                <Check size={22} strokeWidth={2} className="shrink-0 text-[#FBF7F0]" aria-hidden="true" />
              ) : (
                <X size={22} strokeWidth={2} className="shrink-0 text-[#FBF7F0]" aria-hidden="true" />
              )}
              <span>{isCorrect ? 'You got it' : 'Fooled you'}</span>
            </div>
            <span className="text-sm font-medium text-[#FBF7F0]/90 sm:text-[0.9375rem]">
              {isHumanSource ? 'Written by a human' : 'Written by AI'}
            </span>
          </motion.div>
        )}
      </div>

      {/* Specimen Card */}
      <motion.article
        ref={sampleRef}
        tabIndex={-1}
        aria-label={`Sample ${roundIndex + 1} of ${totalRounds}`}
        animate={
          isRevealed && !isCorrect && !reduced
            ? { x: [0, -6, 6, -4, 4, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
        className="card-tactile px-5 py-4 outline-none sm:px-7 sm:py-5"
      >
        <div className="mb-2.5 flex min-h-[30px] items-center justify-between gap-4">
          <span className="text-sm font-medium text-[#6B5B53]">
            {FORMAT_LABELS[sample.format]}
          </span>
          {isRevealed && <ArchivalStamp source={sample.source} reduced={reduced} />}
        </div>

        <Specimen
          sample={sample}
          revealed={isRevealed}
          activeClueIndex={activeClueIndex}
          onActiveClueChange={setActiveClueIndex}
          instantUnderlines={Boolean(reduced)}
        />
      </motion.article>

      {/* Action Area: Human / AI buttons OR Next Round button in the exact same slot */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E8DFD3] bg-[#FBF7F0]/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xs sm:static sm:border-t-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        {!isRevealed ? (
          <div className="mx-auto grid max-w-[760px] grid-cols-2 gap-3 sm:gap-4">
            <motion.button
              type="button"
              aria-disabled={isLocked}
              whileTap={reduced ? undefined : { y: 2, scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              onClick={() => onGuess('human')}
              className={`flex min-h-[64px] cursor-pointer items-center justify-between rounded-[12px] border border-[#3E6254] border-b-4 border-b-[#274036] bg-[#3E6254] px-4 py-3 text-[1.125rem] font-bold text-[#FBF7F0] transition-colors hover:bg-[#345447] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#231A16] active:border-b-2 sm:px-6 sm:text-[1.25rem] ${
                guess === 'human' ? 'translate-y-0.5 border-b-2' : ''
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Pen size={20} strokeWidth={1.5} aria-hidden="true" />
                <span>Human</span>
              </span>
              <kbd className="key-hint rounded-[6px] border border-[#FBF7F0]/35 bg-[#274036]/60 px-2 py-0.5 text-sm font-medium text-[#FBF7F0]">
                H
              </kbd>
            </motion.button>

            <motion.button
              type="button"
              aria-disabled={isLocked}
              whileTap={reduced ? undefined : { y: 2, scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              onClick={() => onGuess('ai')}
              className={`flex min-h-[64px] cursor-pointer items-center justify-between rounded-[12px] border border-[#9E4226] border-b-4 border-b-[#6F2B17] bg-[#9E4226] px-4 py-3 text-[1.125rem] font-bold text-[#FBF7F0] transition-colors hover:bg-[#8A371E] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#231A16] active:border-b-2 sm:px-6 sm:text-[1.25rem] ${
                guess === 'ai' ? 'translate-y-0.5 border-b-2' : ''
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Cpu size={20} strokeWidth={1.5} aria-hidden="true" />
                <span>AI</span>
              </span>
              <kbd className="key-hint rounded-[6px] border border-[#FBF7F0]/35 bg-[#6F2B17]/60 px-2 py-0.5 text-sm font-medium text-[#FBF7F0]">
                A
              </kbd>
            </motion.button>
          </div>
        ) : (
          <div className="mx-auto max-w-[760px]">
            <motion.button
              ref={nextButtonRef}
              type="button"
              whileTap={reduced ? undefined : { y: 2, scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              onClick={onNext}
              className="flex min-h-[64px] w-full cursor-pointer items-center justify-between rounded-[12px] border border-[#231A16] border-b-4 border-b-[#0D0907] bg-[#231A16] px-6 py-3 text-[1.125rem] font-bold text-[#FBF7F0] transition-colors hover:bg-[#332721] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#231A16] active:border-b-2 sm:text-[1.25rem]"
            >
              <span className="flex items-center gap-2">
                <span>{isLastRound ? 'See Results' : 'Next Round'}</span>
                <ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <kbd className="key-hint rounded-[6px] border border-[#FBF7F0]/30 px-2.5 py-0.5 text-sm font-medium text-[#FBF7F0]/90">
                Enter
              </kbd>
            </motion.button>
          </div>
        )}
      </div>

      {/* Clue chips + Explanation + Origin (slides in below the action slot so nothing above moves) */}
      {isRevealed && (
        <motion.div
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.24, ease: EASE_EDITORIAL }}
          className="space-y-3 pt-1"
        >
          {sample.clues.length > 0 && (
            <div className="flex flex-wrap gap-2.5" role="group" aria-label="Clue notes">
              {sample.clues.map((clue, idx) => {
                const index = idx + 1;
                const isActive = activeClueIndex === index;
                const activeStyles = isHumanSource
                  ? 'border-[#3E6254] bg-[#EBF2EE] text-[#231A16]'
                  : 'border-[#9E4226] bg-[#FAEEE9] text-[#231A16]';
                const badgeStyles = isHumanSource
                  ? 'bg-[#3E6254] text-[#FBF7F0]'
                  : 'bg-[#9E4226] text-[#FBF7F0]';

                return (
                  <button
                    key={index}
                    type="button"
                    aria-pressed={isActive}
                    onMouseEnter={() => setActiveClueIndex(index)}
                    onMouseLeave={() => setActiveClueIndex(null)}
                    onFocus={() => setActiveClueIndex(index)}
                    onBlur={() => setActiveClueIndex(null)}
                    onClick={() => setActiveClueIndex(isActive ? null : index)}
                    className={`flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-[10px] border px-3.5 py-2 text-left text-sm leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231A16] ${
                      isActive
                        ? activeStyles
                        : 'border-[#E8DFD3] bg-[#FFFCF7] text-[#231A16] hover:border-[#6B5B53]'
                    }`}
                  >
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] text-xs font-bold tabular-nums ${badgeStyles}`}
                    >
                      {index}
                    </span>
                    <span>{clue.note}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="space-y-1 px-1">
            <p className="text-[1rem] leading-[1.65] text-[#231A16]">{sample.explanation}</p>
            <p className="text-sm font-medium text-[#6B5B53]">{sample.origin}</p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

export function Round({
  sample,
  roundIndex,
  totalRounds,
  guess,
  isLocked,
  isRevealed,
  isLastRound,
  records,
  liveScore,
  streak,
  sampleRef,
  nextButtonRef,
  onGuess,
  onNext,
}: RoundProps) {
  const prefersReducedMotion = useReducedMotion();
  const isCorrect = guess === sample.source;

  return (
    <section className="mx-auto flex w-full max-w-[760px] flex-1 flex-col px-5 pt-3.5 pb-5 sm:px-8 sm:pt-4">
      {/* Top Bar: Round X of 10, 10 progress dots, rolling Score, Streak pill */}
      <header className="mb-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E8DFD3] pb-3">
        <div className="flex items-center gap-3.5">
          <span className="text-sm font-semibold text-[#231A16] tabular-nums">
            Round {roundIndex + 1} of {totalRounds}
          </span>

          <div className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: totalRounds }, (_, i) => {
              const rec = records[i];
              const showCompleted = rec && (i < roundIndex || isRevealed);
              let dotClass = 'bg-[#E8DFD3]';
              if (showCompleted) {
                dotClass =
                  rec.sample.source === 'human' ? 'bg-[#3E6254]' : 'bg-[#9E4226]';
              } else if (i === roundIndex) {
                dotClass = 'bg-[#231A16] ring-2 ring-[#231A16]/25';
              }
              return (
                <span
                  key={i}
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${dotClass}`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <div className="flex items-center gap-1.5 font-medium text-[#231A16] tabular-nums">
            <span className="text-[#6B5B53]">Score</span>
            <NumberFlow value={liveScore} respectMotionPreference />
          </div>

          <motion.div
            key={streak}
            initial={
              streak > 0 && !prefersReducedMotion
                ? { scale: 1.18 }
                : { scale: 1 }
            }
            animate={{ scale: 1 }}
            transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
            className="flex items-center gap-1.5 rounded-full border border-[#E8DFD3] bg-[#FFFCF7] px-3 py-1 font-medium text-[#231A16] tabular-nums"
          >
            <Flame size={15} strokeWidth={1.5} className="text-[#9E4226]" aria-hidden="true" />
            <span>Streak</span>
            <NumberFlow value={streak} respectMotionPreference />
          </motion.div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        <RoundStage
          key={sample.id}
          sample={sample}
          roundIndex={roundIndex}
          totalRounds={totalRounds}
          guess={guess}
          isLocked={isLocked}
          isRevealed={isRevealed}
          isLastRound={isLastRound}
          isCorrect={isCorrect}
          reduced={prefersReducedMotion}
          sampleRef={sampleRef}
          nextButtonRef={nextButtonRef}
          onGuess={onGuess}
          onNext={onNext}
        />
      </AnimatePresence>
    </section>
  );
}
