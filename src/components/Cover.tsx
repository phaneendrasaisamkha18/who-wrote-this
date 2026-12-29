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
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { TiltCard } from '@/components/TiltCard';
import { SAMPLES } from '@/data/samples';
import type { ThemeId } from '@/types';

type CoverProps = {
  bestScore: number | null;
  totalRounds: number;
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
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
      initial={reduced ? { opacity: 1, scale: 1, rotate: -7 } : { opacity: 0, scale: 1.55, rotate: -14 }}
      animate={{ opacity: 1, scale: 1, rotate: -7 }}
      transition={reduced ? { duration: 0 } : { duration: 0.24, delay: 0.25, ease: EASE_EDITORIAL }}
      className="shrink-0 select-none"
      aria-hidden="true"
    >
      <svg width="84" height="30" viewBox="0 0 84 30" className="overflow-visible">
        <defs>
          <filter id={filterId} x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.1" />
          </filter>
        </defs>
        <g filter={`url(#${filterId})`}>
          <rect
            x="1.5"
            y="1.5"
            width="81"
            height="27"
            rx="3"
            fill="none"
            stroke="var(--accent-human)"
            strokeWidth="1.75"
          />
          <rect
            x="4"
            y="4"
            width="76"
            height="22"
            rx="1.5"
            fill="none"
            stroke="var(--accent-human)"
            strokeWidth="0.75"
            strokeOpacity="0.65"
          />
          <text
            x="42"
            y="19"
            textAnchor="middle"
            fill="var(--accent-human)"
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

export function Cover({ bestScore, totalRounds, theme, onThemeChange, onStart }: CoverProps) {
  const prefersReducedMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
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
        className={`sticky top-0 z-30 bg-[var(--bg-desk)] transition-colors ${
          scrolled ? 'border-b border-[var(--border-hairline)]' : 'border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <span className="font-serif-display text-[1.45rem] leading-none text-[var(--ink-primary)]">
            Who Wrote This?
          </span>

          <div className="flex items-center gap-4">
            <ThemeSwitcher theme={theme} onChange={onThemeChange} />
            <span className="hidden text-sm font-medium text-[var(--ink-secondary)] md:inline">
              Rewind 2K26
            </span>
            <button
              type="button"
              onClick={onStart}
              className="hidden min-h-[38px] cursor-pointer rounded-[9px] border border-[var(--ink-primary)] border-b-2 border-b-[var(--ink-secondary)] bg-[var(--ink-primary)] px-4 py-1.5 text-sm font-bold text-[var(--bg-desk)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)] active:translate-y-px md:inline-flex md:items-center"
            >
              Play 10 rounds
            </button>
          </div>
        </div>
      </header>

      {/* Hero: 52/48 split, single crisp straight Letter card */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-5 pb-10 sm:px-8 lg:flex lg:min-h-[calc(100vh-3.5rem)] lg:max-h-[680px] lg:items-center lg:py-6">
        <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-[52fr_48fr] lg:gap-12">
          {/* Left Column */}
          <div className="flex flex-col gap-5">
            <h1
              className="font-serif-display tracking-[-0.02em] text-[var(--ink-primary)]"
              style={{
                fontSize: 'clamp(3.5rem, 6.5vw, 5.5rem)',
                lineHeight: 0.95,
              }}
            >
              Who wrote this?
            </h1>

            <p className="max-w-xl text-[1.0625rem] leading-[1.6] text-[var(--ink-secondary)] sm:text-[1.125rem]">
              Ten excerpts, some by people and some by AI: letters, emails, chats, reviews and code. Read closely, make your call, then see the clues.
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { y: 2, scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                onClick={onStart}
                className="min-h-[56px] cursor-pointer rounded-[12px] border border-[var(--ink-primary)] border-b-4 border-b-[var(--ink-secondary)] bg-[var(--ink-primary)] px-7 py-3 text-[1.125rem] font-bold text-[var(--bg-desk)] transition-opacity hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent-brass)] active:border-b-2"
              >
                Play 10 rounds
              </motion.button>

              <button
                type="button"
                onClick={scrollToHowItWorks}
                className="min-h-[44px] cursor-pointer text-base font-medium text-[var(--ink-primary)] underline decoration-[var(--border-hairline)] decoration-2 underline-offset-6 transition-colors hover:decoration-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-brass)]"
              >
                How it works
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 border-t border-[var(--border-hairline)] pt-3.5 text-sm font-medium text-[var(--ink-secondary)] tabular-nums">
              <span>{SAMPLE_COUNT} samples</span>
              <span>{FORMAT_COUNT} formats</span>
              <span>About 4 minutes</span>
              {bestScore !== null && (
                <span className="font-semibold text-[var(--ink-primary)]">
                  Best {bestScore}/{totalRounds}
                </span>
              )}
            </div>
          </div>

          {/* Right Column: Single straight, centered, high-contrast Letter card */}
          <div className="mx-auto w-full max-w-[460px] py-2">
            <TiltCard maxTilt={4} className="paper-cardstock px-5 py-5 sm:px-6 sm:py-6">
              <article aria-label="Example specimen card" className="relative">
                <div className="mb-3 flex min-h-[30px] items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[var(--ink-secondary)]">Letter</span>
                  <HeroStamp visible={clueVisible} reduced={prefersReducedMotion} />
                </div>

                <div
                  className="border-l-2 pl-4"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--accent-ai) 38%, transparent)',
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, transparent 0, transparent calc(1.64em - 1px), rgba(242, 236, 226, 0.06) calc(1.64em - 1px), rgba(242, 236, 226, 0.06) 1.64em)',
                  }}
                >
                  <p className="font-serif-display text-[1.22rem] leading-[1.64] text-[var(--ink-primary)] opacity-100 sm:text-[1.3rem]">
                    I&apos;ve bought yellow denim curtains and cushions and a mahogany desk (second hand for three dollars) and a rattan chair and a brown rug with an ink spot in the middle.{' '}
                    {clueVisible ? (
                      <span
                        className="clue-underline inline rounded-[2px] text-[var(--ink-primary)]"
                        style={{
                          backgroundColor: 'var(--accent-human-tint)',
                          backgroundImage:
                            'linear-gradient(to right, var(--accent-human), var(--accent-human))',
                          backgroundSize: drawn ? '100% 2px' : '0% 2px',
                        }}
                      >
                        I stand the chair over the spot.
                      </span>
                    ) : (
                      <span className="text-[var(--ink-primary)]">
                        I stand the chair over the spot.
                      </span>
                    )}
                  </p>
                </div>

                <p className="mt-3 text-sm font-medium text-[var(--ink-secondary)]">
                  Jean Webster, Daddy-Long-Legs, 1912
                </p>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-hairline)] pt-3">
                  {clueVisible ? (
                    <motion.p
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.25, delay: 0.3, ease: EASE_EDITORIAL }
                      }
                      className="flex-1 text-sm leading-snug text-[var(--ink-primary)]"
                    >
                      A small fix nobody asked about. A clue, not proof.
                    </motion.p>
                  ) : (
                    <p className="flex-1 text-sm text-[var(--ink-secondary)]">
                      Clue hidden — read the excerpt fresh.
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setClueVisible((v) => !v);
                      setDrawn(true);
                    }}
                    className="shrink-0 cursor-pointer text-sm font-semibold text-[var(--accent-human)] underline decoration-[var(--accent-human)]/45 underline-offset-4 hover:decoration-[var(--accent-human)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)]"
                  >
                    {clueVisible ? 'Hide clue' : 'Show clue'}
                  </button>
                </div>
              </article>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* Band C: Six everyday formats */}
      <section className="border-y border-[var(--border-hairline)] bg-[var(--surface-recessed)] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="font-serif-display text-[2.25rem] leading-tight text-[var(--ink-primary)] sm:text-[2.75rem]">
            Six everyday formats
          </h2>

          <div className="mt-8 grid grid-cols-2 border-t border-[var(--border-hairline)] md:grid-cols-3">
            {FORMATS_SHOWCASE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  tabIndex={0}
                  className="format-tile group relative overflow-hidden border-b border-[var(--border-hairline)] px-3 py-6 outline-none hover:bg-[var(--surface-card)] focus-visible:bg-[var(--surface-card)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-brass)] sm:px-5 sm:py-7"
                >
                  <div
                    aria-hidden="true"
                    className="paper-sheen pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-200 group-hover:opacity-60 group-focus-visible:opacity-60"
                  />
                  <div className="relative z-10 flex items-center gap-2.5 text-[var(--ink-primary)]">
                    <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                    <h3 className="text-base font-bold text-[var(--ink-primary)]">{item.title}</h3>
                  </div>
                  <p className={`relative z-10 mt-2.5 text-[var(--ink-secondary)] ${item.fontClass}`}>
                    {item.example}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band D: How it works */}
      <section id="how-it-works" className="bg-[var(--bg-desk)] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="font-serif-display text-[2.25rem] leading-tight text-[var(--ink-primary)] sm:text-[2.75rem]">
            How it works
          </h2>

          <ol className="mt-8 grid grid-cols-1 gap-8 border-t border-[var(--border-hairline)] pt-7 md:grid-cols-3">
            {HOW_IT_WORKS.map((step) => (
              <li key={step.num} className="space-y-2">
                <span className="font-serif-display block text-[2rem] leading-none text-[var(--ink-secondary)] tabular-nums">
                  {step.num}
                </span>
                <h3 className="text-lg font-bold text-[var(--ink-primary)]">{step.title}</h3>
                <p className="text-base leading-relaxed text-[var(--ink-secondary)]">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Band E: Closing CTA + Footer */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-4 pb-12 sm:px-8 sm:pb-16">
        <div className="editorial-double-rule mb-10" aria-hidden="true" />

        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <h2 className="font-serif-display text-[2.25rem] leading-tight text-[var(--ink-primary)] sm:text-[3rem]">
            Think you can spot the difference?
          </h2>
          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { y: 2, scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            onClick={onStart}
            className="min-h-[56px] shrink-0 cursor-pointer rounded-[12px] border border-[var(--ink-primary)] border-b-4 border-b-[var(--ink-secondary)] bg-[var(--ink-primary)] px-7 py-3 text-[1.125rem] font-bold text-[var(--bg-desk)] transition-opacity hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent-brass)] active:border-b-2"
          >
            Play 10 rounds
          </motion.button>
        </div>
      </section>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-desk)] px-5 py-4 text-center text-sm text-[var(--ink-secondary)]">
        Rewind 2K26. Human samples were written by real people; AI samples by an AI model. Clues are hints, not proof.
      </footer>
    </div>
  );
}
