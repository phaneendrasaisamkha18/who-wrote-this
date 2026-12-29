import { motion } from 'motion/react';
import type { Clue, Format, Sample } from '@/types';

const FORMAT_LABELS: Record<Format, string> = {
  email: 'Email',
  review: 'Product review',
  chat: 'Chat message',
  commit: 'Commit message',
  literary: 'Literary excerpt',
  letter: 'Letter',
};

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

  const isHuman = sample.source === 'human';
  const markClass = isHuman
    ? 'bg-[#4A6B5D]/14 underline decoration-[#4A6B5D] decoration-solid decoration-[1.5px] underline-offset-[2px]'
    : 'bg-[#C25E3E]/14 underline decoration-[#C25E3E] decoration-dashed decoration-[1.5px] underline-offset-[2px]';
  const supColorClass = isHuman ? 'text-[#4A6B5D]' : 'text-[#9E4226]';

  const renderedBody = (
    <>
      {segments.map((seg, i) =>
        seg.type === 'text' ? (
          <span key={i}>{seg.value}</span>
        ) : (
          <motion.mark
            key={`${sample.id}-clue-${seg.index}`}
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25, delay: (seg.index - 1) * 0.05 }}
            className={`inline text-inherit ${markClass}`}
          >
            {seg.value}
            <sup
              style={{ verticalAlign: 'super', lineHeight: 0 }}
              className={`ml-0.5 text-[0.7em] font-bold tabular-nums ${supColorClass}`}
            >
              {seg.index}
            </sup>
          </motion.mark>
        ),
      )}
    </>
  );

  return (
    <div>
      <p className="mb-3 text-sm font-medium text-[#231A16]/75">
        {FORMAT_LABELS[sample.format]}
      </p>

      {sample.format === 'email' && (
        <div className="bg-[#F2EAE0] px-6 py-5 sm:px-7 sm:py-6">
          <div className="space-y-1.5 border-b border-[#E0D6C8] pb-4 text-sm">
            <div className="flex gap-2">
              <span className="w-16 shrink-0 text-[#231A16]/70">From</span>
              <span className="font-medium text-[#231A16]">{sample.meta?.from ?? 'Unknown'}</span>
            </div>
            <div className="flex gap-2">
              <span className="w-16 shrink-0 text-[#231A16]/70">Subject</span>
              <span className="font-medium text-[#231A16]">{sample.meta?.subject ?? 'No subject'}</span>
            </div>
          </div>
          <p className="mt-4 whitespace-pre-line text-[1.0625rem] leading-[1.7] text-[#231A16]">
            {renderedBody}
          </p>
        </div>
      )}

      {sample.format === 'chat' && (
        <div className="py-2">
          <div className="max-w-lg rounded-2xl rounded-bl-[4px] bg-[#F2EAE0] px-6 py-5">
            <p className="whitespace-pre-line text-[1.0625rem] leading-[1.68] text-[#231A16]">
              {renderedBody}
            </p>
          </div>
        </div>
      )}

      {sample.format === 'commit' && (
        <div className="border-l-2 border-[#231A16]/25 bg-[#F2EAE0] px-6 py-5">
          <pre className="font-mono-commit whitespace-pre-wrap break-words text-[0.9375rem] leading-[1.7] text-[#231A16]">
            {renderedBody}
          </pre>
        </div>
      )}

      {sample.format === 'literary' && (
        <blockquote className="border-l-2 border-[#E0D6C8] py-1 pl-6">
          <p className="font-serif-display whitespace-pre-line text-[1.65rem] leading-[1.38] text-[#231A16] sm:text-[1.9rem]">
            {renderedBody}
          </p>
        </blockquote>
      )}

      {sample.format === 'letter' && (
        <div className="border-y border-[#E0D6C8] py-5">
          <p className="font-serif-display whitespace-pre-line text-[1.45rem] leading-[1.5] text-[#231A16]">
            {renderedBody}
          </p>
        </div>
      )}

      {sample.format === 'review' && (
        <div className="border-y border-[#E0D6C8] py-5">
          <p className="whitespace-pre-line text-[1.0625rem] leading-[1.72] text-[#231A16]">
            {renderedBody}
          </p>
        </div>
      )}
    </div>
  );
}
