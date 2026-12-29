import { useEffect, useState } from 'react';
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
  activeClueIndex?: number | null;
  onActiveClueChange?: (index: number | null) => void;
  instantUnderlines?: boolean;
  showFormatHeader?: boolean;
};

export function Specimen({
  sample,
  revealed = false,
  activeClueIndex = null,
  onActiveClueChange,
  instantUnderlines = false,
  showFormatHeader = false,
}: SpecimenProps) {
  const [drawn, setDrawn] = useState(() => Boolean(revealed && instantUnderlines));

  useEffect(() => {
    if (!revealed) {
      setDrawn(false);
      return;
    }
    if (instantUnderlines) {
      setDrawn(true);
      return;
    }
    const id = window.requestAnimationFrame(() => {
      setDrawn(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, [revealed, instantUnderlines, sample.id]);

  const segments = revealed
    ? splitTextWithClues(sample.text, sample.clues)
    : [{ type: 'text' as const, value: sample.text }];

  const isHuman = sample.source === 'human';
  const underlineGradient = isHuman
    ? 'linear-gradient(to right, var(--accent-human), var(--accent-human))'
    : 'repeating-linear-gradient(to right, var(--accent-ai) 0 6px, transparent 6px 10px)';

  const renderedBody = (
    <>
      {segments.map((seg, i) => {
        if (seg.type === 'text') {
          return <span key={i}>{seg.value}</span>;
        }
        const isActive = activeClueIndex === seg.index;
        const bgTint = isHuman
          ? isActive
            ? 'rgba(123, 174, 149, 0.25)'
            : 'var(--accent-human-tint)'
          : isActive
            ? 'rgba(220, 126, 95, 0.25)'
            : 'var(--accent-ai-tint)';
        const supColor = isHuman ? 'text-[var(--accent-human)]' : 'text-[var(--accent-ai)]';

        return (
          <span
            key={`${sample.id}-clue-${seg.index}`}
            role="button"
            tabIndex={0}
            aria-pressed={isActive}
            aria-label={`Highlight clue ${seg.index}: ${seg.clue.note}`}
            onMouseEnter={() => onActiveClueChange?.(seg.index)}
            onMouseLeave={() => onActiveClueChange?.(null)}
            onFocus={() => onActiveClueChange?.(seg.index)}
            onBlur={() => onActiveClueChange?.(null)}
            onClick={() => onActiveClueChange?.(isActive ? null : seg.index)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onActiveClueChange?.(isActive ? null : seg.index);
              }
            }}
            className="clue-underline inline cursor-pointer rounded-[2px] text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)]"
            style={{
              backgroundColor: bgTint,
              backgroundImage: underlineGradient,
              backgroundSize: drawn ? '100% 2px' : '0% 2px',
              transitionDelay: instantUnderlines ? '0ms' : `${(seg.index - 1) * 200}ms`,
            }}
          >
            {seg.value}
            <sup
              style={{ verticalAlign: 'super', lineHeight: 0 }}
              className={`ml-0.5 text-[0.68em] font-bold tabular-nums ${supColor}`}
            >
              {seg.index}
            </sup>
          </span>
        );
      })}
    </>
  );

  const commitLineCount =
    sample.format === 'commit' ? Math.max(1, sample.text.split('\n').length) : 0;

  return (
    <div>
      {showFormatHeader && (
        <p className="mb-2.5 text-sm font-medium text-[var(--ink-secondary)]">
          {FORMAT_LABELS[sample.format]}
        </p>
      )}

      {/* Email: recessed header strip + crisp bevel hairline over matte bond body */}
      {sample.format === 'email' && (
        <div>
          <div className="paper-bevel rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-recessed)] px-4 py-3 text-sm">
            <div className="space-y-1">
              <div className="grid grid-cols-[4.5rem_1fr] gap-2">
                <span className="font-medium text-[var(--ink-secondary)]">From</span>
                <span className="font-medium text-[var(--ink-primary)]">{sample.meta?.from ?? 'Sender'}</span>
              </div>
              <div className="grid grid-cols-[4.5rem_1fr] gap-2">
                <span className="font-medium text-[var(--ink-secondary)]">To</span>
                <span className="font-medium text-[var(--ink-primary)]">All staff</span>
              </div>
              <div className="grid grid-cols-[4.5rem_1fr] gap-2">
                <span className="font-medium text-[var(--ink-secondary)]">Subject</span>
                <span className="font-medium text-[var(--ink-primary)]">{sample.meta?.subject ?? 'Subject'}</span>
              </div>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="mt-3 h-px bg-[var(--border-hairline)] shadow-[0_1px_0_var(--border-highlight)]"
          />
          <p className="relative z-10 mt-3.5 whitespace-pre-line text-[1.0625rem] leading-[1.68] text-[var(--ink-primary)]">
            {renderedBody}
          </p>
        </div>
      )}

      {/* Chat: dark matte phone-card inner well + softly sculpted message bubble */}
      {sample.format === 'chat' && (
        <div className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--surface-recessed)] px-4 py-4 shadow-[inset_0_2px_6px_rgba(0,0,0,0.35)]">
          <div className="max-w-xl rounded-2xl rounded-bl-[4px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4.5 py-3.5 shadow-[inset_0_1px_0_var(--border-highlight),0_4px_12px_-4px_rgba(0,0,0,0.45)]">
            <p className="relative z-10 whitespace-pre-line text-[1.0625rem] leading-[1.68] text-[var(--ink-primary)]">
              {renderedBody}
            </p>
          </div>
          <p className="mt-2 pl-1 text-sm text-[var(--ink-secondary)]">10:42 AM</p>
        </div>
      )}

      {/* Commit: recessed dark-ink monospace header + subtle line-number gutter */}
      {sample.format === 'commit' && (
        <div className="overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-recessed)]">
          <div className="border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 py-2 text-sm font-medium text-[var(--ink-secondary)]">
            <span className="font-mono-commit">main · 2 files changed</span>
          </div>
          <div className="flex gap-3 px-4 py-3.5">
            <div
              aria-hidden="true"
              className="font-mono-commit select-none border-r border-[var(--border-hairline)] pr-3 text-right text-[1rem] leading-[1.65] text-[var(--ink-muted)] tabular-nums"
            >
              {Array.from({ length: commitLineCount }, (_, idx) => (
                <div key={idx}>{String(idx + 1).padStart(2, '0')}</div>
              ))}
            </div>
            <pre className="font-mono-commit relative z-10 min-w-0 flex-1 whitespace-pre-wrap break-words text-[1rem] leading-[1.65] text-[var(--ink-primary)]">
              {renderedBody}
            </pre>
          </div>
        </div>
      )}

      {/* Literary: heavy dark hardcover book page with curved spine-gutter shadow */}
      {sample.format === 'literary' && (
        <div className="relative overflow-hidden rounded-[8px] bg-[var(--surface-recessed)]/50 py-2.5">
          <div aria-hidden="true" className="book-gutter pointer-events-none absolute inset-0 z-0" />
          <blockquote className="relative z-10 pr-4 pl-6 sm:pl-8">
            <p className="font-serif-display whitespace-pre-line text-[1.45rem] leading-[1.52] text-[var(--ink-primary)] sm:text-[1.6875rem]">
              {renderedBody}
            </p>
          </blockquote>
        </div>
      )}

      {/* Letter: dark cotton stationery, ruled lines, left margin rule, tri-fold crease */}
      {sample.format === 'letter' && (
        <div className="relative overflow-hidden rounded-[8px] bg-[var(--surface-card)]">
          <div aria-hidden="true" className="paper-crease pointer-events-none absolute inset-0 z-0" />
          <div
            className="relative z-10 border-l-2 pl-5 sm:pl-6"
            style={{
              borderColor: 'color-mix(in srgb, var(--accent-ai) 38%, transparent)',
              backgroundImage:
                'repeating-linear-gradient(to bottom, transparent 0, transparent calc(1.7em - 1px), rgba(242, 236, 226, 0.06) calc(1.7em - 1px), rgba(242, 236, 226, 0.06) 1.7em)',
            }}
          >
            <p className="font-serif-display whitespace-pre-line text-[1.375rem] leading-[1.7] text-[var(--ink-primary)] sm:text-[1.55rem]">
              {renderedBody}
            </p>
          </div>
        </div>
      )}

      {/* Review: dark catalog tear-sheet with faint double-rule embossing */}
      {sample.format === 'review' && (
        <div className="rounded-[8px] bg-[var(--surface-recessed)]/70 px-4 py-3.5">
          <div aria-hidden="true" className="editorial-double-rule mb-3" />
          <p className="relative z-10 whitespace-pre-line text-[1.0625rem] leading-[1.68] text-[var(--ink-primary)]">
            {renderedBody}
          </p>
          <div aria-hidden="true" className="editorial-double-rule mt-3" />
        </div>
      )}
    </div>
  );
}

export { FORMAT_LABELS };
