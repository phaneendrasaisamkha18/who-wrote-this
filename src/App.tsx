import { useReducedMotion } from 'motion/react';
import { Cover } from '@/components/Cover';
import { Results } from '@/components/Results';
import { Round } from '@/components/Round';
import { useGame } from '@/hooks/useGame';

function PaperGrain() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.03]"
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

function AmbientWarmGlow({ reduced }: { reduced: boolean | null }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        className={`absolute -top-28 left-1/2 h-[540px] w-[680px] -translate-x-1/2 rounded-full opacity-60 ${
          reduced ? '' : 'ambient-glow'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(194, 94, 62, 0.08) 0%, rgba(242, 234, 224, 0.35) 45%, rgba(251, 247, 240, 0) 74%)',
        }}
      />
    </div>
  );
}

export function App() {
  const game = useGame();
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative flex min-h-screen flex-col bg-[#FBF7F0] text-[#231A16]">
      <AmbientWarmGlow reduced={prefersReducedMotion} />
      <PaperGrain />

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

      <footer
        className={`relative border-t border-[#E8DFD3] px-5 py-3.5 text-center text-sm text-[#6B5B53] ${
          game.screen === 'round' ? 'pb-28 lg:pb-3.5' : ''
        }`}
      >
        Human samples were written by real people; AI samples by an AI model. Clues are hints, not proof.
      </footer>
    </div>
  );
}

export default App;
