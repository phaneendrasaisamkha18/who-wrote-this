import type { ThemeId } from '@/types';

const THEMES: Array<{ id: ThemeId; label: string; swatch: string }> = [
  { id: 'obsidian', label: 'Obsidian theme', swatch: '#221F1C' },
  { id: 'slate', label: 'Slate theme', swatch: '#1D2430' },
  { id: 'study', label: 'Study theme', swatch: '#1C2621' },
];

type ThemeSwitcherProps = {
  theme: ThemeId;
  onChange: (theme: ThemeId) => void;
};

export function ThemeSwitcher({ theme, onChange }: ThemeSwitcherProps) {
  return (
    <div className="flex items-center gap-1" role="group" aria-label="Color theme">
      {THEMES.map((item) => {
        const active = theme === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent-brass)]"
          >
            <span
              className={`block h-3.5 w-3.5 rounded-full border transition-transform ${
                active
                  ? 'scale-110 border-[var(--accent-brass)] ring-1 ring-[var(--accent-brass)]'
                  : 'border-[var(--border-hairline)] hover:scale-110'
              }`}
              style={{ backgroundColor: item.swatch }}
            />
          </button>
        );
      })}
    </div>
  );
}
