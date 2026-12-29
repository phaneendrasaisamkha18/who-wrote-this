import { useEffect, useState } from 'react';
import { Cover } from '@/components/Cover';
import { Results } from '@/components/Results';
import { Round } from '@/components/Round';
import { useGame } from '@/hooks/useGame';

export function App() {
  const game = useGame();
  const [confirmLeave, setConfirmLeave] = useState(false);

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
    <div className="relative flex min-h-screen flex-col bg-[#FBF7F0] text-[#231A16]">
      <div aria-hidden="true" className="desk-surface-layer" />

      {(game.screen === 'round' || game.screen === 'results') && (
        <nav
          aria-label="Game navigation"
          className="relative border-b border-[#E8DFD3] bg-[#FBF7F0]"
        >
          <div className="mx-auto flex min-h-[52px] w-full max-w-[760px] flex-wrap items-center justify-between gap-3 px-5 py-2 sm:px-8">
            <button
              type="button"
              onClick={handleWordmarkClick}
              className="font-serif-display cursor-pointer text-[1.4rem] leading-none text-[#231A16] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#231A16]"
            >
              Who Wrote This?
            </button>

            {confirmLeave && game.screen === 'round' && (
              <div
                role="alertdialog"
                aria-label="Confirm leaving game"
                className="flex flex-wrap items-center gap-2 text-sm"
              >
                <span className="font-medium text-[#231A16]">
                  Leave this game? Progress will be lost.
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConfirmLeave(false)}
                    className="min-h-[34px] cursor-pointer rounded-[8px] border border-[#E8DFD3] bg-[#FFFCF7] px-3 py-1 text-sm font-medium text-[#231A16] hover:border-[#6B5B53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231A16]"
                  >
                    Stay
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmLeave(false);
                      game.goHome();
                    }}
                    className="min-h-[34px] cursor-pointer rounded-[8px] bg-[#231A16] px-3 py-1 text-sm font-medium text-[#FBF7F0] hover:bg-[#332721] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231A16]"
                  >
                    Leave
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>
      )}

      <main className="relative flex flex-1 flex-col">
        {game.screen === 'cover' && (
          <Cover
            bestScore={game.bestScore}
            totalRounds={game.totalRounds}
            onStart={game.start}
          />
        )}

        {game.screen === 'round' && game.currentSample && (
          <Round
            sample={game.currentSample}
            roundIndex={game.roundIndex}
            totalRounds={game.totalRounds}
            guess={game.currentGuess}
            isLocked={game.isLocked}
            isSuspense={game.isSuspense}
            isRevealed={game.isRevealed}
            isLastRound={game.isLastRound}
            records={game.records}
            liveScore={game.liveScore}
            streak={game.streak}
            sampleRef={game.sampleRef}
            nextButtonRef={game.nextButtonRef}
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
          className={`relative border-t border-[#E8DFD3] bg-[#FBF7F0] px-5 py-3.5 text-center text-sm text-[#6B5B53] ${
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
