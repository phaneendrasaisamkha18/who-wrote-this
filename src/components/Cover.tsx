type CoverProps = {
  bestScore: number | null;
  totalRounds: number;
  onStart: () => void;
};

export function Cover({ bestScore, totalRounds, onStart }: CoverProps) {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col justify-center px-6 py-12">
      <h1
        className="text-5xl tracking-tight text-[#231A16]"
        style={{ fontFamily: '"Instrument Serif", serif' }}
      >
        Who wrote this?
      </h1>
      <p className="mt-4 text-lg text-[#231A16]/80">
        Ten short samples. Some by people, some by AI. Read closely and call it.
      </p>
      <div className="mt-8 flex items-center gap-6">
        <button
          type="button"
          onClick={onStart}
          className="min-h-[48px] cursor-pointer border border-[#231A16] bg-[#231A16] px-6 py-3 text-base font-medium text-[#FBF7F0] hover:bg-[#231A16]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E3E]"
        >
          Start
        </button>
        {bestScore !== null && (
          <p className="text-sm text-[#231A16]/70 tabular-nums">
            Best score: {bestScore}/{totalRounds}
          </p>
        )}
      </div>
    </section>
  );
}
