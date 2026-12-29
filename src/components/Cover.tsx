import { motion } from 'motion/react';

type CoverProps = {
  bestScore: number | null;
  totalRounds: number;
  onStart: () => void;
};

export function Cover({ bestScore, totalRounds, onStart }: CoverProps) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-10 sm:px-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="editorial-double-rule mb-10 w-full"
        aria-hidden="true"
      />

      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        className="font-serif-display text-[3.25rem] leading-[1.02] tracking-[-0.015em] text-[#231A16] sm:text-[4.5rem]"
      >
        Who wrote this?
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        className="mt-5 max-w-xl text-lg leading-relaxed text-[#231A16]/80 sm:text-[1.1875rem]"
      >
        Ten short samples. Some by people, some by AI. Read closely and call it.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="mt-9 flex flex-wrap items-center gap-6"
      >
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onStart}
          className="hover-lift min-h-[48px] cursor-pointer rounded-[3px] border border-[#231A16] bg-[#231A16] px-8 py-3 text-base font-medium text-[#FBF7F0] hover:bg-[#231A16]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
        >
          Start
        </motion.button>

        {bestScore !== null && (
          <p className="text-sm font-medium text-[#231A16]/75 tabular-nums">
            Best score: {bestScore}/{totalRounds}
          </p>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, delay: 0.28 }}
        className="editorial-double-rule mt-12 w-full"
        aria-hidden="true"
      />
    </section>
  );
}
