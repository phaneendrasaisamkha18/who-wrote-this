import { Cover } from '@/components/Cover';
import { Results } from '@/components/Results';
import { Round } from '@/components/Round';
import { useGame } from '@/hooks/useGame';

export function App() {
  const game = useGame();

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF7F0] text-[#231A16]">
      <main className="flex-1">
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

      <footer className="border-t border-[#E0D6C8] px-6 py-4 text-center text-xs text-[#231A16]/65">
        Human samples were written by real people; AI samples by an AI model. Curated for comparison, not a detection test.
      </footer>
    </div>
  );
}

export default App;
