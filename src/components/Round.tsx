import { useEffect, useId, useState, type RefObject } from 'react';
import NumberFlow from '@number-flow/react';
import { ArrowRight, Check, Cpu, Flame, Pen, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { FORMAT_LABELS, Specimen } from '@/components/Specimen';
import { TiltCard } from '@/components/TiltCard';
import type { Confidence, RoundRecord, Sample, Source } from '@/types';

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

type RoundProps = {
  sample: Sample;
  roundIndex: number;
  totalRounds: number;
  guess: Source | null;
  confidence: Confidence | null;
  isLocked: boolean;
  isSuspense: boolean;
  isRevealed: boolean;
  isLastRound: boolean;
  records: RoundRecord[];
  liveScore: number;
  streak: number;
  sampleRef: RefObject<HTMLElement | null>;
  nextButtonRef: RefObject<HTMLButtonElement | null>;
  onConfidenceChange: (level: Confidence) => void;
  onGuess: (choice: Source) => void;
  onNext: () => void;
};

function RubberInkStamp({ source, reduced }: { source: Source; reduced: boolean | null }) {
  const filterId = useId();
  const isHuman = source === 'human';
  const color = isHuman ? 'var(--accent-human)' : 'var(--accent-ai)';
  const label = isHuman ? 'HUMAN' : 'AI';

  return (
    <motion.div
      initial={reduced ? { opacity: 1, scale: 1, rotate: -8 } : { scale: 1.6, opacity: 0, rotate: -15 }}
      animate={{ scale: 1, opacity: 1, rotate: -8 }}
      transition={
        reduced
          ? { duration: 0 }
          : { type: 'spring', stiffness: 380, damping: 22, mass: 0.85 }
      }
      className="shrink-0 select-none"
      aria-hidden="true"
    >
      <svg width="82" height="30" viewBox="0 0 82 30" className="overflow-visible">
        <defs>
          <filter id={filterId} x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="2" seed="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.15" />
          </filter>
        </defs>
        <g filter={`url(#${filterId})`}>
          <rect x="1" y="1" width="80" height="28" rx="3" fill="none" stroke={color} strokeWidth="1.8" />
          <rect
            x="3.5"
            y="3.5"
            width="75"
            height="23"
            rx="1.5"
            fill="none"
            stroke={color}
            strokeWidth="0.75"
            strokeOpacity="0.68"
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
  confidence,
  isLocked,
  isSuspense,
  isRevealed,
  isLastRound,
  isCorrect,
  reduced,
  sampleRef,
  nextButtonRef,
  onConfidenceChange,
  onGuess,
  onNext,
}: {
  sample: Sample;
  roundIndex: number;
  totalRounds: number;
  guess: Source | null;
  confidence: Confidence | null;
  isLocked: boolean;
  isSuspense: boolean;
  isRevealed: boolean;
  isLastRound: boolean;
  isCorrect: boolean;
  reduced: boolean | null;
  sampleRef: RefObject<HTMLElement | null>;
  nextButtonRef: RefObject<HTMLButtonElement | null>;
  onConfidenceChange: (level: Confidence) => void;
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
  const humanPressed = isSuspense && guess === 'human';
  const aiPressed = isSuspense && guess === 'ai';

  const cardReactionAnimate = reduced
    ? { x: 0, scale: 1 }
    : isRevealed
      ? isCorrect
        ? { x: 0, scale: [1, 0.992, 1] }
        : { x: [0, -6, 6, -4, 4, 0], scale: [1, 0.992, 1] }
      : { x: 0, scale: 1 };

  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 20, rotateX: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      exit={reduced ? { opacity: 1 } : { opacity: 0, x: -28, rotateZ: -0.8 }}
      transition={reduced ? { duration: 0 } : { duration: 0.26, ease: EASE_EDITORIAL }}
      className="flex flex-col gap-3.5"
    >
      {/* Question / Dark Verdict Bar slot */}
      <div className="min-h-[54px] flex items-center" aria-live="polite">
        {!isRevealed ? (
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif-display text-[1.75rem] leading-tight text-[var(--ink-primary)] sm:text-[2rem]">
              Did a person or AI write this?
            </h2>

            {/* Optional quiet confidence toggle (never blocks H / A quick guess) */}
            <div
              className="flex items-center gap-1 rounded-[9px] border border-[var(--border-hairline)] bg-[var(--surface-recessed)] p-1 text-sm"
              role="group"
              aria-label="Confidence (optional)"
            >
              {(['hunch', 'certain'] as const).map((level) => {
                const active = confidence === level;
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onConfidenceChange(level)}
                    className={`min-h-[30px] cursor-pointer rounded-[6px] px-2.5 py-0.5 text-sm font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent-brass)] ${
                      active
                        ? 'bg-[var(--surface-subtle)] text-[var(--ink-primary)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.2, ease: EASE_EDITORIAL }}
            className="paper-bevel flex min-h-[54px] w-full flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 py-2 text-[var(--ink-primary)]"
          >
            <div className="flex items-center gap-2.5 text-base font-bold sm:text-lg">
              {isCorrect ? (
                <Check size={22} strokeWidth={2} className="shrink-0 text-[var(--ink-primary)]" aria-hidden="true" />
              ) : (
                <X size={22} strokeWidth={2} className="shrink-0 text-[var(--ink-primary)]" aria-hidden="true" />
              )}
              <span>{isCorrect ? 'You got it' : 'Fooled you'}</span>
            </div>
            <span
              className="text-sm font-semibold sm:text-[0.9375rem]"
              style={{
                color: isHumanSource ? 'var(--accent-human)' : 'var(--accent-ai)',
              }}
            >
              {isHumanSource ? 'Written by a human' : 'Written by AI'}
            </span>
          </motion.div>
        )}
      </div>

      {/* Specimen Card with ±2deg TiltCard (paused once locked/revealed) and stamp recoil */}
      <motion.div
        animate={cardReactionAnimate}
        transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
      >
        <TiltCard maxTilt={2} paused={isLocked} className="paper-cardstock px-5 py-4 sm:px-7 sm:py-5">
          <article
            ref={sampleRef}
            tabIndex={-1}
            aria-label={`Sample ${roundIndex + 1} of ${totalRounds}`}
            className="relative outline-none"
          >
            <div className="mb-2.5 flex min-h-[30px] items-center justify-between gap-4">
              <span className="text-sm font-medium text-[var(--ink-secondary)]">
                {FORMAT_LABELS[sample.format]}
              </span>
              {isRevealed && <RubberInkStamp source={sample.source} reduced={reduced} />}
            </div>

            <Specimen
              sample={sample}
              revealed={isRevealed}
              activeClueIndex={activeClueIndex}
              onActiveClueChange={setActiveClueIndex}
              instantUnderlines={Boolean(reduced)}
            />
          </article>
        </TiltCard>
      </motion.div>

      {/* Action Area: 3D Letterpress Guess Buttons or Next Round */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-hairline)] bg-[var(--bg-desk)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:border-t-0 sm:bg-transparent sm:p-0">
        {!isRevealed ? (
          <div className="mx-auto grid max-w-[760px] grid-cols-2 gap-3 sm:gap-4">
            <motion.button
              type="button"
              aria-disabled={isLocked}
              whileTap={reduced ? undefined : { y: 2, scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              onClick={() => onGuess('human')}
              style={{
                backgroundColor: 'color-mix(in srgb, var(--accent-human) 15%, var(--surface-card))',
                borderColor: 'color-mix(in srgb, var(--accent-human) 42%, transparent)',
                borderBottomColor: 'var(--accent-human-lip)',
              }}
              className={`flex min-h-[64px] cursor-pointer items-center justify-between rounded-[12px] border border-b-4 px-4 py-3 text-[1.125rem] font-bold text-[var(--ink-primary)] transition-[transform,background-color,border-bottom-width] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent-brass)] active:translate-y-0.5 active:border-b-2 sm:px-6 sm:text-[1.25rem] ${
                humanPressed ? 'translate-y-[3px] border-b-2 brightness-110' : ''
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Pen size={20} strokeWidth={1.5} className="text-[var(--accent-human)]" aria-hidden="true" />
                <span>Human</span>
              </span>
              <kbd
                style={{
                  borderBottomColor: 'var(--accent-human-lip)',
                }}
                className={`key-hint rounded-[6px] border border-[var(--border-hairline)] border-b-2 bg-[var(--surface-recessed)] px-2 py-0.5 text-sm font-medium text-[var(--accent-human)] transition-transform ${
                  humanPressed ? 'translate-y-[1.5px] border-b' : ''
                }`}
              >
                H
              </kbd>
            </motion.button>

            <motion.button
              type="button"
              aria-disabled={isLocked}
              whileTap={reduced ? undefined : { y: 2, scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              onClick={() => onGuess('ai')}
              style={{
                backgroundColor: 'color-mix(in srgb, var(--accent-ai) 15%, var(--surface-card))',
                borderColor: 'color-mix(in srgb, var(--accent-ai) 42%, transparent)',
                borderBottomColor: 'var(--accent-ai-lip)',
              }}
              className={`flex min-h-[64px] cursor-pointer items-center justify-between rounded-[12px] border border-b-4 px-4 py-3 text-[1.125rem] font-bold text-[var(--ink-primary)] transition-[transform,background-color,border-bottom-width] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent-brass)] active:translate-y-0.5 active:border-b-2 sm:px-6 sm:text-[1.25rem] ${
                aiPressed ? 'translate-y-[3px] border-b-2 brightness-110' : ''
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Cpu size={20} strokeWidth={1.5} className="text-[var(--accent-ai)]" aria-hidden="true" />
                <span>AI</span>
              </span>
              <kbd
                style={{
                  borderBottomColor: 'var(--accent-ai-lip)',
                }}
                className={`key-hint rounded-[6px] border border-[var(--border-hairline)] border-b-2 bg-[var(--surface-recessed)] px-2 py-0.5 text-sm font-medium text-[var(--accent-ai)] transition-transform ${
                  aiPressed ? 'translate-y-[1.5px] border-b' : ''
                }`}
              >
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
              className="flex min-h-[64px] w-full cursor-pointer items-center justify-between rounded-[12px] border border-[var(--ink-primary)] border-b-4 border-b-[var(--ink-secondary)] bg-[var(--ink-primary)] px-6 py-3 text-[1.125rem] font-bold text-[var(--bg-desk)] transition-opacity hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent-brass)] active:translate-y-0.5 active:border-b-2 sm:text-[1.25rem]"
            >
              <span className="flex items-center gap-2">
                <span>{isLastRound ? 'See Results' : 'Next Round'}</span>
                <ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <kbd className="key-hint rounded-[6px] border border-[var(--bg-desk)]/25 border-b-2 border-b-[var(--bg-desk)]/45 px-2.5 py-0.5 text-sm font-medium text-[var(--bg-desk)]">
                Enter
              </kbd>
            </motion.button>
          </div>
        )}
      </div>

      {/* Clue chips + Explanation + Origin */}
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
                    style={{
                      backgroundColor: isActive
                        ? isHumanSource
                          ? 'var(--accent-human-tint)'
                          : 'var(--accent-ai-tint)'
                        : 'var(--surface-card)',
                      borderColor: isActive
                        ? isHumanSource
                          ? 'var(--accent-human)'
                          : 'var(--accent-ai)'
                        : 'var(--border-hairline)',
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-[10px] border px-3.5 py-2 text-left text-sm leading-snug text-[var(--ink-primary)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)]"
                  >
                    <span
                      style={{
                        backgroundColor: isHumanSource ? 'var(--accent-human)' : 'var(--accent-ai)',
                        color: 'var(--bg-desk)',
                      }}
                      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] text-xs font-bold tabular-nums"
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
            <p className="text-[1rem] leading-[1.65] text-[var(--ink-primary)]">
              {sample.explanation}
            </p>
            <p className="text-sm font-medium text-[var(--ink-secondary)]">{sample.origin}</p>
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
  confidence,
  isLocked,
  isSuspense,
  isRevealed,
  isLastRound,
  records,
  liveScore,
  streak,
  sampleRef,
  nextButtonRef,
  onConfidenceChange,
  onGuess,
  onNext,
}: RoundProps) {
  const prefersReducedMotion = useReducedMotion();
  const isCorrect = guess === sample.source;

  return (
    <section className="mx-auto flex w-full max-w-[760px] flex-1 flex-col px-5 pt-3.5 pb-5 sm:px-8 sm:pt-4">
      {/* Top Bar */}
      <header className="mb-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
        <div className="flex items-center gap-3.5">
          <span className="text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
            Round {roundIndex + 1} of {totalRounds}
          </span>

          <div className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: totalRounds }, (_, i) => {
              const rec = records[i];
              const showCompleted = rec && (i < roundIndex || isRevealed);
              let dotStyle: React.CSSProperties = { backgroundColor: 'var(--border-hairline)' };
              let dotExtraClass = '';
              if (showCompleted) {
                dotStyle = {
                  backgroundColor:
                    rec.sample.source === 'human' ? 'var(--accent-human)' : 'var(--accent-ai)',
                };
              } else if (i === roundIndex) {
                dotStyle = { backgroundColor: 'var(--ink-primary)' };
                dotExtraClass = 'ring-2 ring-[var(--accent-brass)]/45';
              }
              return (
                <span
                  key={i}
                  style={dotStyle}
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${dotExtraClass}`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <div className="flex items-center gap-1.5 font-medium text-[var(--ink-primary)] tabular-nums">
            <span className="text-[var(--ink-secondary)]">Score</span>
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
            className="flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-1 font-medium text-[var(--ink-primary)] tabular-nums"
          >
            <Flame size={15} strokeWidth={1.5} className="text-[var(--accent-ai)]" aria-hidden="true" />
            <span>Streak</span>
            <NumberFlow value={streak} respectMotionPreference />
          </motion.div>
        </div>
      </header>

      <div style={{ perspective: '1100px' }}>
        <AnimatePresence mode="wait">
          <RoundStage
            key={sample.id}
            sample={sample}
            roundIndex={roundIndex}
            totalRounds={totalRounds}
            guess={guess}
            confidence={confidence}
            isLocked={isLocked}
            isSuspense={isSuspense}
            isRevealed={isRevealed}
            isLastRound={isLastRound}
            isCorrect={isCorrect}
            reduced={prefersReducedMotion}
            sampleRef={sampleRef}
            nextButtonRef={nextButtonRef}
            onConfidenceChange={onConfidenceChange}
            onGuess={onGuess}
            onNext={onNext}
          />
        </AnimatePresence>
      </div>
    </section>
  );
}
