import { useEffect, useId, useState } from 'react';
import {
  BookOpen,
  GitCommitHorizontal,
  Mail,
  MessageSquare,
  MessageSquareText,
  ScrollText,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { SAMPLES } from '@/data/samples';

type CoverProps = {
  bestScore: number | null;
  totalRounds: number;
  onStart: () => void;
};

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const FORMAT_COUNT = new Set(SAMPLES.map((s) => s.format)).size;
const SAMPLE_COUNT = SAMPLES.length;

const FORMATS_SHOWCASE = [
  {
    icon: ScrollText,
    title: 'Letter',
    example: 'Dear cousin, the parcel arrived before noon.',
    fontClass: 'font-serif-display text-[1.2rem] leading-snug',
  },
  {
    icon: Mail,
    title: 'Email',
    example: 'Can we move Thursday’s check-in to room 3B?',
    fontClass: 'text-[0.95rem] leading-relaxed',
  },
  {
    icon: MessageSquare,
    title: 'Chat',
    example: 'just got off the tram, grabbing milk on the way',
    fontClass: 'text-[0.95rem] leading-relaxed',
  },
  {
    icon: MessageSquareText,
    title: 'Product review',
    example: 'Holds heat well, though the pour spout drips.',
    fontClass: 'text-[0.95rem] leading-relaxed',
  },
  {
    icon: BookOpen,
    title: 'Literary excerpt',
    example: 'Rain ticked against the conservatory glass all afternoon.',
    fontClass: 'font-serif-display text-[1.2rem] leading-snug',
  },
  {
    icon: GitCommitHorizontal,
    title: 'Git commit',
    example: 'fix: trim trailing space on pasted email',
    fontClass: 'font-mono-commit text-[0.875rem] leading-relaxed',
  },
] as const;

const HOW_IT_WORKS = [
  {
    num: '01',
    title: 'Read the sample',
    body: 'Look closely at cadence, specifics and formatting.',
  },
  {
    num: '02',
    title: 'Call Human or AI',
    body: 'Commit to your hunch before seeing the breakdown.',
  },
  {
    num: '03',
    title: 'Check the clues',
    body: 'Compare highlighted tells against who actually wrote it.',
  },
] as const;

function HeroStamp({ visible, reduced }: { visible: boolean; reduced: boolean | null }) {
  const filterId = useId();
  if (!visible) return null;

  return (
    <motion.div
      initial={reduced ? { opacity: 1, scale: 1, rotate: -7 } : { opacity: 0, scale: 1.35, rotate: -13 }}
      animate={{ opacity: 1, scale: 1, rotate: -7 }}
      transition={reduced ? { duration: 0 } : { duration: 0.26, delay: 0.3, ease: EASE_EDITORIAL }}
      className="shrink-0 select-none"
      aria-hidden="true"
    >
      <svg width="84" height="30" viewBox="0 0 84 30" className="overflow-visible">
        <defs>
          <filter id={filterId} x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="2" seed="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.15" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter={`url(#${filterId})`}>
          <rect x="1.5" y="1.5" width="81" height="27" rx="3" fill="none" stroke="#3E6254" strokeWidth="1.75" />
          <rect x="4" y="4" width="76" height="22" rx="1.5" fill="none" stroke="#3E6254" strokeWidth="0.75" strokeOpacity="0.65" />
          <text
            x="42"
            y="19"
            textAnchor="middle"
            fill="#3E6254"
            fontFamily='"DM Sans", sans-serif'
            fontSize="11.5"
            fontWeight="700"
            letterSpacing="2"
          >
            HUMAN
          </text>
        </g>
      </svg>
    </motion.div>
  );
}

export function Cover({ bestScore, totalRounds, onStart }: CoverProps) {
  const prefersReducedMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [stackHovered, setStackHovered] = useState(false);
  const [clueVisible, setClueVisible] = useState(true);
  const [drawn, setDrawn] = useState(() => Boolean(prefersReducedMotion));

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDrawn(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setDrawn(true);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  const scrollToHowItWorks = () => {
    document.getElementById('how-it-works')?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <div className="flex flex-1 flex-col">
      {/* Sticky Header */}
      <header
        className={`sticky top-0 z-30 bg-[#FBF7F0]/92 backdrop-blur-xs transition-colors ${
          scrolled ? 'border-b border-[#E8DFD3]' : 'border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-13 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <span className="font-serif-display text-[1.45rem] leading-none text-[#231A16]">
            Who Wrote This?
          </span>

          <div className="hidden items-center gap-5 md:flex">
            <span className="text-sm font-medium text-[#6B5B53]">Rewind 2K26</span>
            <button
              type="button"
              onClick={onStart}
              className="min-h-[38px] cursor-pointer rounded-[9px] border border-[#231A16] bg-[#231A16] px-4 py-1.5 text-sm font-bold text-[#FBF7F0] transition-colors hover:bg-[#332721] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231A16]"
            >
              Play 10 rounds
            </button>
          </div>
        </div>
      </header>

      {/* Hero: 52/48 split fitting 1280x640, stacks on mobile */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-4 pb-8 sm:px-8 lg:flex lg:min-h-[calc(100vh-3.5rem)] lg:max-h-[680px] lg:items-center lg:py-4">
        <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-[52fr_48fr] lg:gap-10">
          {/* Left Column */}
          <div className="flex flex-col gap-5">
            <h1
              className="font-serif-display text-[#231A16] tracking-[-0.02em]"
              style={{
                fontSize: 'clamp(3.5rem, 6.5vw, 5.5rem)',
                lineHeight: 0.95,
              }}
            >
              Who wrote this?
            </h1>

            <p className="max-w-xl text-[1.0625rem] leading-[1.6] text-[#231A16]/85 sm:text-[1.125rem]">
              Ten excerpts, some by people and some by AI: letters, emails, chats, reviews and code. Read closely, make your call, then see the clues.
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { y: 2, scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                onClick={onStart}
                className="min-h-[56px] cursor-pointer rounded-[12px] border border-[#231A16] border-b-4 border-b-[#0D0907] bg-[#231A16] px-7 py-3 text-[1.125rem] font-bold text-[#FBF7F0] transition-colors hover:bg-[#332721] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#231A16] active:border-b-2"
              >
                Play 10 rounds
              </motion.button>

              <button
                type="button"
                onClick={scrollToHowItWorks}
                className="min-h-[44px] cursor-pointer text-base font-medium text-[#231A16] underline decoration-[#E8DFD3] decoration-2 underline-offset-6 transition-colors hover:decoration-[#231A16] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#231A16]"
              >
                How it works
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 border-t border-[#E8DFD3] pt-3.5 text-sm font-medium text-[#6B5B53] tabular-nums">
              <span>{SAMPLE_COUNT} samples</span>
              <span>{FORMAT_COUNT} formats</span>
              <span>About 4 minutes</span>
              {bestScore !== null && (
                <span className="font-semibold text-[#231A16]">
                  Best {bestScore}/{totalRounds}
                </span>
              )}
            </div>
          </div>

          {/* Right Column: Fanned Stack of 3 Paper Cards */}
          <div className="overflow-x-clip px-6 py-10 sm:px-8 lg:py-8">
            <div
              onMouseEnter={() => setStackHovered(true)}
              onMouseLeave={() => setStackHovered(false)}
              className="relative mx-auto max-w-[440px]"
            >
              {/* Back Card: Git commit (-4deg, peeking top-left) */}
              <motion.div
                aria-hidden="true"
                animate={{
                  rotate: stackHovered && !prefersReducedMotion ? -1.5 : -4,
                  x: stackHovered && !prefersReducedMotion ? -8 : -18,
                  y: stackHovered && !prefersReducedMotion ? -18 : -34,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="card-tactile pointer-events-none absolute inset-x-0 top-0 z-0 px-5 py-3.5"
              >
                <p className="font-mono-commit text-sm font-medium text-[#6B5B53]">
                  main · 2 files changed
                </p>
                <p className="font-mono-commit mt-1.5 text-sm leading-relaxed text-[#231A16]/80">
                  fix: debounce search input before fetch
                </p>
              </motion.div>

              {/* Middle Card: Email memo (3deg, peeking bottom-right) */}
              <motion.div
                aria-hidden="true"
                animate={{
                  rotate: stackHovered && !prefersReducedMotion ? 1.2 : 3,
                  x: stackHovered && !prefersReducedMotion ? 10 : 20,
                  y: stackHovered && !prefersReducedMotion ? 18 : 34,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="card-tactile pointer-events-none absolute inset-x-0 bottom-0 z-10 px-5 py-3.5"
              >
                <div className="space-y-0.5 text-sm text-[#6B5B53]">
                  <p className="grid grid-cols-[4rem_1fr]">
                    <span>From</span>
                    <span className="font-medium text-[#231A16]">Office Desk</span>
                  </p>
                  <p className="grid grid-cols-[4rem_1fr]">
                    <span>To</span>
                    <span className="font-medium text-[#231A16]">All staff</span>
                  </p>
                  <p className="grid grid-cols-[4rem_1fr]">
                    <span>Subject</span>
                    <span className="font-medium text-[#231A16]">Bike rack keys</span>
                  </p>
                </div>
                <p className="mt-1.5 text-sm text-[#231A16]/80">
                  Spare keys are at reception. Sign the logbook if you borrow one.
                </p>
              </motion.div>

              {/* Front Card: Ruled letter (-0.5deg) */}
              <motion.article
                aria-label="Example specimen card"
                animate={{
                  rotate: stackHovered && !prefersReducedMotion ? 0 : -0.5,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="card-tactile relative z-20 px-5 py-4 sm:px-6 sm:py-5"
              >
                <div className="mb-2.5 flex min-h-[30px] items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#6B5B53]">Letter</span>
                  <HeroStamp visible={clueVisible} reduced={prefersReducedMotion} />
                </div>

                <div
                  className="border-l-2 border-[#C25E3E]/25 pl-4"
                  style={{
                    boxShadow: 'inset 3px 0 0 rgba(232, 223, 211, 0.45)',
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, transparent 0, transparent calc(1.62em - 1px), rgba(232, 223, 211, 0.72) calc(1.62em - 1px), rgba(232, 223, 211, 0.72) 1.62em)',
                  }}
                >
                  <p className="font-serif-display text-[1.2rem] leading-[1.62] text-[#231A16] sm:text-[1.28rem]">
                    I&apos;ve bought yellow denim curtains and cushions and a mahogany desk (second hand for three dollars) and a rattan chair and a brown rug with an ink spot in the middle.{' '}
                    {clueVisible ? (
                      <span
                        className="clue-underline inline rounded-[2px] bg-[#EBF2EE]"
                        style={{
                          backgroundImage: 'linear-gradient(to right, #3E6254, #3E6254)',
                          backgroundSize: drawn ? '100% 2px' : '0% 2px',
                        }}
                      >
                        I stand the chair over the spot.
                      </span>
                    ) : (
                      <span>I stand the chair over the spot.</span>
                    )}
                  </p>
                </div>

                <p className="mt-2.5 text-sm font-medium text-[#6B5B53]">
                  Jean Webster, Daddy-Long-Legs, 1912
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E8DFD3] pt-3">
                  {clueVisible ? (
                    <motion.p
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.25, delay: 0.35, ease: EASE_EDITORIAL }
                      }
                      className="flex-1 text-sm leading-snug text-[#231A16]"
                    >
                      A small fix nobody asked about. A clue, not proof.
                    </motion.p>
                  ) : (
                    <p className="flex-1 text-sm text-[#6B5B53]">
                      Clue hidden — read the excerpt fresh.
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setClueVisible((v) => !v);
                      setDrawn(true);
                    }}
                    className="shrink-0 cursor-pointer text-sm font-semibold text-[#3E6254] underline decoration-[#3E6254]/40 underline-offset-4 hover:decoration-[#3E6254] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231A16]"
                  >
                    {clueVisible ? 'Hide clue' : 'Show clue'}
                  </button>
                </div>
              </motion.article>
            </div>
          </div>
        </div>
      </section>

      {/* Band C: Six everyday formats on #F2EAE0 */}
      <section className="border-y border-[#E8DFD3] bg-[#F2EAE0] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="font-serif-display text-[2.25rem] leading-tight text-[#231A16] sm:text-[2.75rem]">
            Six everyday formats
          </h2>

          <div className="mt-8 grid grid-cols-2 border-t border-[#E8DFD3] md:grid-cols-3">
            {FORMATS_SHOWCASE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="border-b border-[#E8DFD3] py-6 pr-4 odd:pr-5 sm:py-7 md:px-5 md:first:pl-0 md:[&:nth-child(3n+1)]:pl-0"
                >
                  <div className="flex items-center gap-2.5 text-[#231A16]">
                    <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                    <h3 className="text-base font-bold text-[#231A16]">{item.title}</h3>
                  </div>
                  <p className={`mt-2.5 text-[#6B5B53] ${item.fontClass}`}>
                    {item.example}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band D: How it works on #FBF7F0 */}
      <section id="how-it-works" className="bg-[#FBF7F0] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="font-serif-display text-[2.25rem] leading-tight text-[#231A16] sm:text-[2.75rem]">
            How it works
          </h2>

          <ol className="mt-8 grid grid-cols-1 gap-8 border-t border-[#E8DFD3] pt-7 md:grid-cols-3">
            {HOW_IT_WORKS.map((step) => (
              <li key={step.num} className="space-y-2">
                <span className="font-serif-display block text-[2rem] leading-none text-[#6B5B53] tabular-nums">
                  {step.num}
                </span>
                <h3 className="text-lg font-bold text-[#231A16]">{step.title}</h3>
                <p className="text-base leading-relaxed text-[#6B5B53]">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Band E: Closing CTA + Footer */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-4 pb-12 sm:px-8 sm:pb-16">
        <div className="editorial-double-rule mb-10" aria-hidden="true" />

        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <h2 className="font-serif-display text-[2.25rem] leading-tight text-[#231A16] sm:text-[3rem]">
            Think you can spot the difference?
          </h2>
          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { y: 2, scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            onClick={onStart}
            className="min-h-[56px] shrink-0 cursor-pointer rounded-[12px] border border-[#231A16] border-b-4 border-b-[#0D0907] bg-[#231A16] px-7 py-3 text-[1.125rem] font-bold text-[#FBF7F0] transition-colors hover:bg-[#332721] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#231A16] active:border-b-2"
          >
            Play 10 rounds
          </motion.button>
        </div>
      </section>

      <footer className="border-t border-[#E8DFD3] px-5 py-4 text-center text-sm text-[#6B5B53]">
        Rewind 2K26. Human samples were written by real people; AI samples by an AI model. Clues are hints, not proof.
      </footer>
    </div>
  );
}
