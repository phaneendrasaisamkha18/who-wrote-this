import { Cover } from '@/components/Cover';
import { Results } from '@/components/Results';
import { Round } from '@/components/Round';
import { useGame } from '@/hooks/useGame';

function PaperGrain() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.035]"
    >
      <filter id="editorial-paper-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.8"
          numOctaves="3"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter="url(#editorial-paper-grain)" />
    </svg>
  );
}

export function App() {
  const game = useGame();

  return (
    <div className="relative flex min-h-screen flex-col bg-[#FBF7F0] text-[#231A16]">
      <PaperGrain />

      <main className="flex flex-1 flex-col">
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
            isRevealed={game.isRevealed}
            isLastRound={game.isLastRound}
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

      <footer
        className={`border-t border-[#E0D6C8] px-6 py-4 text-center text-xs text-[#231A16]/75 ${
          game.screen === 'round' ? 'pb-24 lg:pb-4' : ''
        }`}
      >
        Human samples were written by real people; AI samples by an AI model. Curated for comparison, not a detection test.
      </footer>
    </div>
  );
}

export default App;
