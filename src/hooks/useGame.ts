import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SAMPLES } from '@/data/samples';
import type { GameStats, RoundRecord, Sample, Screen, Source } from '@/types';

const BEST_SCORE_KEY = 'who-wrote-this:best-score';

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

export function computeStats(records: RoundRecord[]): GameStats {
  const total = records.length;
  let score = 0;
  let humanCorrect = 0;
  let humanTotal = 0;
  let aiCorrect = 0;
  let aiTotal = 0;
  let aiGuesses = 0;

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
  }

  let verdict = 'The machines had you this time';
  if (score >= 9) {
    verdict = 'A sharp eye';
  } else if (score >= 6) {
    verdict = 'Good instincts, a few blind spots';
  }

  let biasLine = 'Your guesses were balanced';
  if (aiGuesses > 5) {
    biasLine = 'You leaned skeptical';
  } else if (aiGuesses < 5) {
    biasLine = 'You leaned trusting';
  }

  return {
    score,
    total,
    verdict,
    humanCorrect,
    humanTotal,
    aiCorrect,
    aiTotal,
    aiGuesses,
    biasLine,
  };
}

export function buildCopyText(stats: GameStats, records: RoundRecord[]): string {
  const marks = records.map((r) => (r.isCorrect ? '✓' : '×')).join(' ');
  return [
    `Who Wrote This? — ${stats.score}/${stats.total} (${stats.verdict})`,
    `Human spotted: ${stats.humanCorrect}/${stats.humanTotal} | AI spotted: ${stats.aiCorrect}/${stats.aiTotal}`,
    `${stats.biasLine}`,
    marks,
  ].join('\n');
}

export function useGame() {
  const [screen, setScreen] = useState<Screen>('cover');
  const [deck, setDeck] = useState<Sample[]>(() => shuffleSamples(SAMPLES));
  const [roundIndex, setRoundIndex] = useState(0);
  const [currentGuess, setCurrentGuess] = useState<Source | null>(null);
  const [records, setRecords] = useState<RoundRecord[]>([]);
  const [bestScore, setBestScore] = useState<number | null>(() => readBestScore(SAMPLES.length));

  const sampleRef = useRef<HTMLElement | null>(null);
  const nextButtonRef = useRef<HTMLButtonElement | null>(null);

  const currentSample = deck[roundIndex];
  const isRevealed = currentGuess !== null;
  const isLastRound = roundIndex === deck.length - 1;

  const stats = useMemo(() => computeStats(records), [records]);

  const start = useCallback(() => {
    setDeck(shuffleSamples(SAMPLES));
    setRoundIndex(0);
    setCurrentGuess(null);
    setRecords([]);
    setScreen('round');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const submitGuess = useCallback(
    (choice: Source) => {
      if (screen !== 'round' || currentGuess !== null || !currentSample) return;
      const isCorrect = choice === currentSample.source;
      setCurrentGuess(choice);
      setRecords((prev) => [...prev, { sample: currentSample, guess: choice, isCorrect }]);
    },
    [screen, currentGuess, currentSample],
  );

  const next = useCallback(() => {
    if (screen !== 'round' || currentGuess === null) return;
    if (isLastRound) {
      const finalScore = records.reduce((acc, r) => acc + (r.isCorrect ? 1 : 0), 0);
      setBestScore((prev) => {
        const nextBest = prev === null ? finalScore : Math.max(prev, finalScore);
        writeBestScore(nextBest);
        return nextBest;
      });
      setScreen('results');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    setRoundIndex((i) => i + 1);
    setCurrentGuess(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [screen, currentGuess, isLastRound, records]);

  // Focus Next after a guess; focus sample after advancing to a new round
  useEffect(() => {
    if (screen !== 'round') return;
    if (isRevealed) {
      const id = window.requestAnimationFrame(() => {
        nextButtonRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(id);
    } else {
      const id = window.requestAnimationFrame(() => {
        sampleRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [screen, isRevealed, roundIndex]);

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
      if (!isRevealed) {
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
        if (active && active.tagName === 'BUTTON') {
          return;
        }
        e.preventDefault();
        next();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, isRevealed, submitGuess, next]);

  return {
    screen,
    deck,
    roundIndex,
    totalRounds: deck.length,
    currentSample,
    currentGuess,
    isRevealed,
    isLastRound,
    records,
    stats,
    bestScore,
    sampleRef,
    nextButtonRef,
    start,
    submitGuess,
    next,
  };
}
