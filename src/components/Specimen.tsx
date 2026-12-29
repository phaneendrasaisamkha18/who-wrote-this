import type { Clue, Sample } from '@/types';

type Segment =
  | { type: 'text'; value: string }
  | { type: 'clue'; value: string; index: number; clue: Clue };

function splitTextWithClues(text: string, clues: Clue[]): Segment[] {
  if (clues.length === 0) return [{ type: 'text', value: text }];

  const matches: Array<{ start: number; end: number; index: number; clue: Clue }> = [];
  clues.forEach((clue, idx) => {
    if (!clue.quote) return;
    const start = text.indexOf(clue.quote);
    if (start !== -1) {
      matches.push({ start, end: start + clue.quote.length, index: idx + 1, clue });
    }
  });

  matches.sort((a, b) => a.start - b.start);

  const segments: Segment[] = [];
  let cursor = 0;

  for (const m of matches) {
    if (m.start < cursor) continue;
    if (m.start > cursor) {
      segments.push({ type: 'text', value: text.slice(cursor, m.start) });
    }
    segments.push({
      type: 'clue',
      value: text.slice(m.start, m.end),
      index: m.index,
      clue: m.clue,
    });
    cursor = m.end;
  }

  if (cursor < text.length) {
    segments.push({ type: 'text', value: text.slice(cursor) });
  }

  return segments;
}

type SpecimenProps = {
  sample: Sample;
  revealed?: boolean;
};

export function Specimen({ sample, revealed = false }: SpecimenProps) {
  const segments = revealed
    ? splitTextWithClues(sample.text, sample.clues)
    : [{ type: 'text' as const, value: sample.text }];

  const highlightStyle =
    sample.source === 'human'
      ? 'bg-[#4A6B5D]/15 underline decoration-[#4A6B5D] decoration-solid underline-offset-4'
      : 'bg-[#C25E3E]/15 underline decoration-[#C25E3E] decoration-dashed underline-offset-4';

  const renderedBody = (
    <>
      {segments.map((seg, i) =>
        seg.type === 'text' ? (
          <span key={i}>{seg.value}</span>
        ) : (
          <mark key={i} className={`text-inherit ${highlightStyle}`}>
            {seg.value}
            <sup className="ml-0.5 text-xs font-medium tabular-nums">[{seg.index}]</sup>
          </mark>
        ),
      )}
    </>
  );

  if (sample.format === 'email') {
    return (
      <div className="space-y-3 border border-[#E0D6C8] bg-[#F2EAE0]/60 p-5">
        <div className="space-y-1 border-b border-[#E0D6C8] pb-3 text-sm">
          <div>
            <span className="text-[#231A16]/70">From: </span>
            <span className="font-medium">{sample.meta?.from ?? 'Unknown'}</span>
          </div>
          <div>
            <span className="text-[#231A16]/70">Subject: </span>
            <span className="font-medium">{sample.meta?.subject ?? 'No subject'}</span>
          </div>
        </div>
        <p className="whitespace-pre-line text-base leading-relaxed">{renderedBody}</p>
      </div>
    );
  }

  if (sample.format === 'chat') {
    return (
      <div className="max-w-lg rounded-2xl rounded-bl-sm border border-[#E0D6C8] bg-[#F2EAE0] px-5 py-4">
        <p className="whitespace-pre-line text-base leading-relaxed">{renderedBody}</p>
      </div>
    );
  }

  if (sample.format === 'commit') {
    return (
      <div className="border border-[#E0D6C8] bg-[#F2EAE0] p-5">
        <pre
          className="whitespace-pre-wrap text-sm leading-relaxed"
          style={{ fontFamily: '"JetBrains Mono", monospace' }}
        >
          {renderedBody}
        </pre>
      </div>
    );
  }

  if (sample.format === 'literary') {
    return (
      <blockquote
        className="border-l-2 border-[#E0D6C8] pl-5 text-2xl leading-snug"
        style={{ fontFamily: '"Instrument Serif", serif' }}
      >
        {renderedBody}
      </blockquote>
    );
  }

  return (
    <div className="border-y border-[#E0D6C8] py-5">
      <p className="whitespace-pre-line text-base leading-relaxed">{renderedBody}</p>
    </div>
  );
}
