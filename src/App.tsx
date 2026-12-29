import { useEffect, useState } from 'react';
import { Cover } from '@/components/Cover';
import { Results } from '@/components/Results';
import { Round } from '@/components/Round';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { useGame } from '@/hooks/useGame';
import type { ThemeId } from '@/types';

const THEME_KEY = 'who-wrote-this:theme';

function readTheme(): ThemeId {
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    if (raw === 'obsidian' || raw === 'slate' || raw === 'study') {
      return raw;
    }
    return 'obsidian';
  } catch {
    return 'obsidian';
  }
}

export function App() {
  const game = useGame();
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [theme, setTheme] = useState<ThemeId>(readTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    setConfirmLeave(false);
  }, [game.screen, game.roundIndex]);

  const handleWordmarkClick = () => {
    if (game.screen === 'round' && game.records.length > 0) {
      setConfirmLeave(true);
      return;
    }
    game.goHome();
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg-desk)] text-[var(--ink-primary)]">
      <div aria-hidden="true" className="desk-surface-layer" />

      {(game.screen === 'round' || game.screen === 'results') && (
        <nav
          aria-label="Game navigation"
          className="relative border-b border-[var(--border-hairline)] bg-[var(--bg-desk)]"
        >
          <div className="mx-auto flex min-h-[52px] w-full max-w-[760px] flex-wrap items-center justify-between gap-3 px-5 py-2 sm:px-8">
            <button
              type="button"
              onClick={handleWordmarkClick}
              className="font-serif-display cursor-pointer text-[1.45rem] leading-none text-[var(--ink-primary)] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-brass)]"
            >
              Who Wrote This?
            </button>

            <div className="flex items-center gap-3">
              {confirmLeave && game.screen === 'round' ? (
                <div
                  role="alertdialog"
                  aria-label="Confirm leaving game"
                  className="flex flex-wrap items-center gap-2 text-sm"
                >
                  <span className="font-medium text-[var(--ink-primary)]">
                    Leave this game? Progress will be lost.
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConfirmLeave(false)}
                      className="min-h-[34px] cursor-pointer rounded-[8px] border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-1 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)]"
                    >
                      Stay
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmLeave(false);
                        game.goHome();
                      }}
                      className="min-h-[34px] cursor-pointer rounded-[8px] bg-[var(--ink-primary)] px-3 py-1 text-sm font-medium text-[var(--bg-desk)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)]"
                    >
                      Leave
                    </button>
                  </div>
                </div>
              ) : (
                <ThemeSwitcher theme={theme} onChange={setTheme} />
              )}
            </div>
          </div>
        </nav>
      )}

      <main className="relative flex flex-1 flex-col">
        {game.screen === 'cover' && (
          <Cover
            bestScore={game.bestScore}
            totalRounds={game.totalRounds}
            theme={theme}
            onThemeChange={setTheme}
            onStart={game.start}
          />
        )}

        {game.screen === 'round' && game.currentSample && (
          <Round
            sample={game.currentSample}
            roundIndex={game.roundIndex}
            totalRounds={game.totalRounds}
            guess={game.currentGuess}
            confidence={game.currentConfidence}
            isLocked={game.isLocked}
            isSuspense={game.isSuspense}
            isRevealed={game.isRevealed}
            isLastRound={game.isLastRound}
            records={game.records}
            liveScore={game.liveScore}
            streak={game.streak}
            sampleRef={game.sampleRef}
            nextButtonRef={game.nextButtonRef}
            onConfidenceChange={game.toggleConfidence}
            onGuess={game.submitGuess}
            onNext={game.next}
          />
        )}

        {game.screen === 'results' && (
          <Results
            stats={game.stats}
            records={game.records}
            onPlayAgain={game.start}
          />
        )}
      </main>

      {game.screen !== 'cover' && (
        <footer
          className={`relative border-t border-[var(--border-hairline)] bg-[var(--bg-desk)] px-5 py-3.5 text-center text-sm text-[var(--ink-secondary)] ${
            game.screen === 'round' ? 'pb-28 sm:pb-3.5' : ''
          }`}
        >
          Rewind 2K26. Human samples were written by real people; AI samples by an AI model. Clues are hints, not proof.
        </footer>
      )}
    </div>
  );
}

export default App;
