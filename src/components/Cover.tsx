import { BookOpen, Scale, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { AnimatedGroup } from '@/components/ui/animated-group';

type CoverProps = {
  bestScore: number | null;
  totalRounds: number;
  onStart: () => void;
};

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const coverContainerVariants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const coverItemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: EASE_EDITORIAL,
    },
  },
};

const STEPS = [
  { icon: BookOpen, label: 'Read' },
  { icon: Scale, label: 'Decide' },
  { icon: Search, label: 'Spot the clues' },
] as const;

export function Cover({ bestScore, totalRounds, onStart }: CoverProps) {
  return (
    <section className="mx-auto flex w-full max-w-[760px] flex-1 flex-col justify-center px-5 py-6 sm:px-8 sm:py-8">
      <AnimatedGroup
        variants={{ container: coverContainerVariants, item: coverItemVariants }}
        className="flex flex-col gap-5 sm:gap-6"
      >
        <div className="space-y-2.5">
          <h1 className="font-serif-display text-[2.85rem] leading-[1.02] tracking-[-0.015em] text-[#231A16] sm:text-[4rem]">
            Who Wrote This?
          </h1>
          <p className="text-[1.0625rem] leading-[1.6] text-[#6B5B53] sm:text-[1.25rem]">
            Read a short sample. Did a person or AI write it?
          </p>
        </div>

        <ol
          aria-label="How it works"
          className="grid grid-cols-3 gap-2.5 border-y border-[#E8DFD3] py-3.5 sm:gap-6"
        >
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li key={step.label} className="flex items-center gap-2 sm:gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F2EAE0] text-[#231A16]">
                  <Icon size={17} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-[#231A16] sm:text-[0.9375rem]">
                  <span className="sr-only">{index + 1}. </span>
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="card-tactile px-5 py-4 sm:px-6 sm:py-5">
          <p className="text-[1.0625rem] leading-[1.65] text-[#231A16]">
            Sorry this is late, my bus broke down{' '}
            <mark
              className="clue-underline rounded-[2px] bg-[#EBF2EE] px-0.5 text-[#231A16]"
              style={{
                backgroundImage: 'linear-gradient(to right, #3E6254, #3E6254)',
              }}
            >
              outside the post office
              <sup
                style={{ verticalAlign: 'super', lineHeight: 0 }}
                className="ml-0.5 text-[0.7em] font-bold text-[#3E6254] tabular-nums"
              >
                1
              </sup>
            </mark>
            .
          </p>

          <div className="mt-3.5 flex items-baseline gap-2.5 border-t border-[#E8DFD3] pt-3 text-sm leading-relaxed text-[#6B5B53]">
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] bg-[#EBF2EE] text-xs font-bold text-[#3E6254] tabular-nums">
              1
            </span>
            <span className="text-[#231A16]">
              A very specific detail. A clue, not proof.
            </span>
          </div>
        </div>

        <div className="flex flex-col items-stretch gap-3.5 pt-1 sm:flex-row sm:items-center sm:gap-6">
          <motion.button
            type="button"
            whileTap={{ y: 2, scale: 0.99 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            onClick={onStart}
            className="min-h-[64px] cursor-pointer rounded-[12px] border border-[#231A16] border-b-4 border-b-[#0D0907] bg-[#231A16] px-8 py-3 text-[1.125rem] font-bold text-[#FBF7F0] transition-colors hover:bg-[#332721] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#231A16] active:border-b-2 sm:min-w-[210px] sm:text-[1.25rem]"
          >
            Start Game
          </motion.button>

          <div className="flex items-center justify-between gap-5 text-sm font-medium text-[#6B5B53] sm:justify-start sm:text-[0.9375rem]">
            <span className="tabular-nums">{totalRounds} rounds</span>
            <span className="h-4 w-px bg-[#E8DFD3]" aria-hidden="true" />
            <span className="text-[#231A16] tabular-nums">
              {bestScore !== null ? `Best score: ${bestScore}/${totalRounds}` : 'Best score: —'}
            </span>
          </div>
        </div>
      </AnimatedGroup>
    </section>
  );
}
