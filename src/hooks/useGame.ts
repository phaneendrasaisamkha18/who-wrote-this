import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { SAMPLES } from '@/data/samples';
import type { Confidence, GameStats, RoundRecord, Sample, Screen, Source } from '@/types';

const BEST_SCORE_KEY = 'who-wrote-this:best-score';
const SUSPENSE_BEAT_MS = 250;
const NEXT_LOCK_MS = 400;

function hasLongRun(items: Sample[], maxRun = 3): boolean {
  let run = 1;
  for (let i = 1; i < items.length; i++) {
    if (items[i].source === items[i - 1].source) {
      run += 1;
      if (run > maxRun) return true;
    } else {
      run = 1;
    }
  }
  return false;
}

export function shuffleSamples(sourceList: Sample[]): Sample[] {
  const copy = [...sourceList];
  for (let attempt = 0; attempt < 50; attempt++) {
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (!hasLongRun(copy, 3)) {
      return copy;
    }
  }
  return copy;
}

function readBestScore(maxPossible: number): number | null {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    if (raw === null) return null;
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed <= maxPossible) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeBestScore(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function computeStats(records: RoundRecord[], bestStreak: number): GameStats {
  const total = records.length;
  let score = 0;
  let humanCorrect = 0;
  let humanTotal = 0;
  let aiCorrect = 0;
  let aiTotal = 0;
  let aiGuesses = 0;
  let certainCorrect = 0;
  let certainTotal = 0;
  let hunchCorrect = 0;
  let hunchTotal = 0;

  for (const r of records) {
    if (r.isCorrect) score += 1;
    if (r.guess === 'ai') aiGuesses += 1;
    if (r.sample.source === 'human') {
      humanTotal += 1;
      if (r.isCorrect) humanCorrect += 1;
    } else {
      aiTotal += 1;
      if (r.isCorrect) aiCorrect += 1;
    }
    if (r.confidence === 'certain') {
      certainTotal += 1;
      if (r.isCorrect) certainCorrect += 1;
    } else if (r.confidence === 'hunch') {
      hunchTotal += 1;
      if (r.isCorrect) hunchCorrect += 1;
    }
  }

  const accuracyPct = total > 0 ? Math.round((score / total) * 100) : 0;

  let verdict = 'The machines had you this time';
  if (score >= 9) {
    verdict = 'A sharp eye';
  } else if (score >= 6) {
    verdict = 'Good instincts, a few blind spots';
  }

  let biasTitle = 'Your guesses were balanced';
  let biasLine = `You split your guesses evenly: ${total - aiGuesses} Human and ${aiGuesses} AI.`;
  if (aiGuesses > 5) {
    biasTitle = 'You leaned skeptical';
    biasLine = `You guessed AI ${aiGuesses} out of ${total} times, even when a person wrote it.`;
  } else if (aiGuesses < 5) {
    biasTitle = 'You leaned trusting';
    biasLine = `You guessed AI ${aiGuesses} out of ${total} times, giving writers the benefit of the doubt.`;
  }

  return {
    score,
    total,
    accuracyPct,
    verdict,
    humanCorrect,
    humanTotal,
    aiCorrect,
    aiTotal,
    aiGuesses,
    biasTitle,
    biasLine,
    bestStreak,
    confidenceSummary: {
      used: certainTotal > 0 || hunchTotal > 0,
      certainCorrect,
      certainTotal,
      hunchCorrect,
      hunchTotal,
    },
  };
}

export function buildCopyText(stats: GameStats, records: RoundRecord[]): string {
  const marks = records.map((r) => (r.isCorrect ? '✓' : '×')).join(' ');
  return [
    `Who Wrote This? — ${stats.score}/${stats.total} (${stats.accuracyPct}%)`,
    `${stats.verdict} | Best streak: ${stats.bestStreak}`,
    `Human spotted: ${stats.humanCorrect}/${stats.humanTotal} | AI spotted: ${stats.aiCorrect}/${stats.aiTotal}`,
    `${stats.biasTitle}`,
    marks,
  ].join('\n');
}

export function useGame() {
  const prefersReducedMotion = useReducedMotion();
  const [screen, setScreen] = useState<Screen>('cover');
  const [deck, setDeck] = useState<Sample[]>(() => shuffleSamples(SAMPLES));
  const [roundIndex, setRoundIndex] = useState(0);
  const [currentGuess, setCurrentGuess] = useState<Source | null>(null);
  const [currentConfidence, setCurrentConfidence] = useState<Confidence | null>(null);
  const [isSuspense, setIsSuspense] = useState(false);
  const [canAdvance, setCanAdvance] = useState(false);
  const [records, setRecords] = useState<RoundRecord[]>([]);
  const [bestStreak, setBestStreak] = useState(0);
  const [bestScore, setBestScore] = useState<number | null>(() => readBestScore(SAMPLES.length));

  const sampleRef = useRef<HTMLElement | null>(null);
  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const beatTimerRef = useRef<number | null>(null);
  const lockTimerRef = useRef<number | null>(null);
  const canAdvanceRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (beatTimerRef.current !== null) {
      window.clearTimeout(beatTimerRef.current);
      beatTimerRef.current = null;
    }
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
      lockTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const currentSample = deck[roundIndex];
  const isLocked = currentGuess !== null;
  const isRevealed = isLocked && !isSuspense;
  const isLastRound = roundIndex === deck.length - 1;

  const stats = useMemo(() => computeStats(records, bestStreak), [records, bestStreak]);
  const liveScore = useMemo(() => {
    const visibleRecords = isSuspense ? records.slice(0, -1) : records;
    return visibleRecords.reduce((acc, r) => acc + (r.isCorrect ? 1 : 0), 0);
  }, [records, isSuspense]);
  const liveStreak = useMemo(() => {
    const visibleRecords = isSuspense ? records.slice(0, -1) : records;
    let count = 0;
    for (let i = visibleRecords.length - 1; i >= 0; i--) {
      if (visibleRecords[i].isCorrect) count += 1;
      else break;
    }
    return count;
  }, [records, isSuspense]);

  const start = useCallback(() => {
    clearTimers();
    setDeck(shuffleSamples(SAMPLES));
    setRoundIndex(0);
    setCurrentGuess(null);
    setCurrentConfidence(null);
    setIsSuspense(false);
    setCanAdvance(false);
    canAdvanceRef.current = false;
    setRecords([]);
    setBestStreak(0);
    setScreen('round');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [clearTimers]);

  const goHome = useCallback(() => {
    clearTimers();
    setRoundIndex(0);
    setCurrentGuess(null);
    setCurrentConfidence(null);
    setIsSuspense(false);
    setCanAdvance(false);
    canAdvanceRef.current = false;
    setRecords([]);
    setBestStreak(0);
    setScreen('cover');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [clearTimers]);

  const toggleConfidence = useCallback(
    (level: Confidence) => {
      if (screen !== 'round' || currentGuess !== null) return;
      setCurrentConfidence((prev) => (prev === level ? null : level));
    },
    [screen, currentGuess],
  );

  const submitGuess = useCallback(
    (choice: Source) => {
      if (screen !== 'round' || currentGuess !== null || !currentSample) return;
      clearTimers();

      const isCorrect = choice === currentSample.source;
      setCurrentGuess(choice);
      const nextRecords = [
        ...records,
        {
          sample: currentSample,
          guess: choice,
          isCorrect,
          confidence: currentConfidence,
        },
      ];
      setRecords(nextRecords);

      if (isCorrect) {
        let run = 0;
        for (let i = nextRecords.length - 1; i >= 0; i--) {
          if (nextRecords[i].isCorrect) run += 1;
          else break;
        }
        setBestStreak((best) => Math.max(best, run));
      }

      setCanAdvance(false);
      canAdvanceRef.current = false;

      if (prefersReducedMotion) {
        setIsSuspense(false);
      } else {
        setIsSuspense(true);
        beatTimerRef.current = window.setTimeout(() => {
          setIsSuspense(false);
          beatTimerRef.current = null;
        }, SUSPENSE_BEAT_MS);
      }

      lockTimerRef.current = window.setTimeout(() => {
        setCanAdvance(true);
        canAdvanceRef.current = true;
        lockTimerRef.current = null;
      }, NEXT_LOCK_MS);
    },
    [
      screen,
      currentGuess,
      currentSample,
      currentConfidence,
      records,
      clearTimers,
      prefersReducedMotion,
    ],
  );

  const next = useCallback(() => {
    if (screen !== 'round' || currentGuess === null || !canAdvanceRef.current) return;
    clearTimers();

    if (isLastRound) {
      const finalScore = records.reduce((acc, r) => acc + (r.isCorrect ? 1 : 0), 0);
      setBestScore((prev) => {
        const nextBest = prev === null ? finalScore : Math.max(prev, finalScore);
        writeBestScore(nextBest);
        return nextBest;
      });
      setScreen('results');
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    setRoundIndex((i) => i + 1);
    setCurrentGuess(null);
    setCurrentConfidence(null);
    setIsSuspense(false);
    setCanAdvance(false);
    canAdvanceRef.current = false;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [screen, currentGuess, isLastRound, records, clearTimers]);

  // Focus Next once reveal lands
  useEffect(() => {
    if (screen !== 'round' || !isRevealed) return;
    const id = window.requestAnimationFrame(() => {
      nextButtonRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(id);
  }, [screen, isRevealed]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.repeat) {
        e.preventDefault();
        return;
      }

      if (screen !== 'round') return;

      const key = e.key.toLowerCase();
      if (currentGuess === null) {
        if (key === 'h') {
          e.preventDefault();
          submitGuess('human');
        } else if (key === 'a') {
          e.preventDefault();
          submitGuess('ai');
        }
        return;
      }

      if (e.key === 'Enter' || e.key === ' ') {
        const active = document.activeElement;
        if (active && (active.tagName === 'BUTTON' || active.getAttribute('role') === 'button')) {
          if (!canAdvanceRef.current) {
            e.preventDefault();
          }
          return;
        }
        e.preventDefault();
        next();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, currentGuess, submitGuess, next]);

  return {
    screen,
    deck,
    roundIndex,
    totalRounds: deck.length,
    currentSample,
    currentGuess,
    currentConfidence,
    isLocked,
    isSuspense,
    isRevealed,
    canAdvance,
    isLastRound,
    records,
    liveScore,
    streak: liveStreak,
    bestStreak,
    stats,
    bestScore,
    sampleRef,
    nextButtonRef,
    start,
    goHome,
    toggleConfidence,
    submitGuess,
    next,
  };
}
