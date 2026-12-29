# DESIGN.md — "Who Wrote This?" (Rewind 2K26)

> Precedence: Master Rebuild Prompt > DESIGN.md > `design-system/who-wrote-this/MASTER.md` > external tool output.

---

## 1. Product Goal & 3-Second Clarity
A stranger must understand the game in **3 seconds**:
**Read → Pick Human or AI → See the clues → Beat your score.**

---

## 2. DESIGN

- **Mood**: Warm editorial luxury that plays like a game. Tactile cards, bold buttons, visible momentum.
- **Colors**:
  - Paper background: `#FBF7F0` (soft warm radial glow, subtle paper grain at `0.03` opacity)
  - Card surface: `#FFFCF7`
  - Sand surface: `#F2EAE0`
  - Border: `#E8DFD3`
  - Ink (primary text): `#231A16`
  - Muted ink: `#6B5B53`
  - Human source: `#3E6254` (wash `#EBF2EE`)
  - AI source: `#9E4226` (wash `#FAEEE9`)
  - Terracotta accent: `#C25E3E` (for large accents only; never small text)
- **Cards**:
  - Border radius: `16px`
  - Shadow: `0 12px 40px -16px rgba(35, 26, 22, 0.12)`
- **Typography**:
  - `Instrument Serif` (headlines, literary excerpts, letters)
  - `DM Sans` (UI, body, explanations)
  - `JetBrains Mono` (commit messages only)
  - Body text at least `16px` with `line-height: 1.65`; nothing under `14px`.
  - Bundled locally via `@fontsource` (zero CDN fonts, zero external scripts or images).
- **COLOR RULE**:
  - Sage (`#3E6254`) and terracotta (`#9E4226` / `#C25E3E`) mean **ONLY** who wrote it (`Human` vs `AI`).
  - Right or wrong is shown by icon plus words (`Check` + `"You got it"` / `X` + `"Fooled you"`).
- **Action Buttons**:
  - `Human` (`#3E6254` sage, `Pen` / pen icon from `lucide-react`) and `AI` (`#9E4226` deep terracotta, `Cpu` icon from `lucide-react`).
  - Identical size: at least `64px` tall, `20px` bold labels, raised tactile bottom edge that presses down, small `H` / `A` keycaps (hidden on touch devices).
- **Banned**:
  - Purple/blue/neon gradients, sparkle/glitter/robot emojis, badge clutter, boxes inside boxes, walls of text, unlabeled icons.

---

## 3. SCREENS

1. **COVER**:
   - Headline: `"Who Wrote This?"`
   - Subheadline: `"Read a short sample. Did a person or AI write it?"`
   - 3-step strip with icons and labels: `Read`, `Decide`, `Spot the clues`
   - Mini preview card with the example `"Sorry this is late, my bus broke down outside the post office."`, highlighting `"outside the post office"` once with the note `"A very specific detail. A clue, not proof."`
   - Prominent `"Start Game"` button, `"10 rounds"`, and saved best score.
   - Everything visible above the fold without scrolling.
2. **ROUND, UNANSWERED**:
   - Top bar with `"Round X of 10"`, `10` progress dots, rolling `Score`, and `Streak` pill.
   - One centered column (`max-w-[760px]`), no side rail: question `"Did a person or AI write this?"`, specimen card, two buttons side by side.
   - Authentic format styling: email header (`From` / `Subject`), chat bubble, monospace commit, book page (`literary`), review card, ruled letter paper (`letter`).
3. **REVEALED**:
   - Same centered column; nothing above the action area jumps or shifts.
   - The question line becomes a dark ink verdict bar: big check `"You got it"` or cross `"Fooled you"`, plus `"Written by a human"` or `"Written by AI"`.
   - Angled `HUMAN` or `AI` stamp that never covers specimen text.
   - Numbered underlines inside the sample with matching clue chips; hover, focus, or tap links chip and quote both ways.
   - Plain-English explanation and origin.
   - `"Next Round →"` replaces the two buttons and is always visible.
4. **RESULTS**:
   - Rolling score and accuracy `%`.
   - Verdict: `9–10` `"A sharp eye"`, `6–8` `"Good instincts, a few blind spots"`, `0–5` `"The machines had you this time"`.
   - `Human spotted x/5` and `AI spotted y/5` progress bars.
   - Bias card from how often the player guessed AI (`>5` skeptical, `<5` trusting, `5` balanced).
   - Best streak.
   - 10-tile round strip (filled check, outlined cross, source color dot).
   - Expandable review log reusing the specimen card with clues and explanations.
   - `Copy Result` button (with selectable fallback) and prominent `"Play Again"` button.
- **Footer**:
  - `"Human samples were written by real people; AI samples by an AI model. Clues are hints, not proof."`
- **Mobile (`390×844`)**:
  - Single column, sticky bottom bar for `Human`/`AI` buttons and `Next Round →`, safe-area padding (`env(safe-area-inset-bottom)`), zero horizontal scroll.

---

## 4. MOTION

- **Properties**: `transform` and `opacity` only. One exception: clue underlines animate `background-size` (`box-decoration-break: slice`) so they draw line by line.
- **Easing**: `[0.22, 1, 0.36, 1]`.
- **Cover**: Stagger `80ms`, `400ms` each.
- **New round**: Old card slides left and fades (`180ms`); new card deals up from `y: 24`, `scale: 0.97` (`280ms`).
- **Guess**: Button spring press (`stiffness: 500`, `damping: 30`), `250ms` suspense beat, verdict bar (`200ms`), stamp lands (`scale: 1.35` to `1`, `rotate: -8deg`), underlines draw (`450ms`, `200ms` apart), explanation rises `12px`.
- **Score & Streak**: On correct guess, score and streak roll (`@number-flow/react` with `respectMotionPreference`), streak pops once. On wrong guess, card nudges `6px` once.
- **Ambient**: One barely visible warm radial glow drifting over `30s`.
- **Controls & Safety**: Interruptible, no jitter, no confetti. Ignore `Next` for `400ms` after a guess so `Enter` cannot accidentally skip the reveal.
- **Reduced motion**: No suspense beat, no ambient drift, instant underlines. `<MotionConfig reducedMotion="user">` plus `@media (prefers-reduced-motion: reduce)` and `useReducedMotion()`.

---

## 5. UX & Accessibility Rules (from `ui-ux-pro-max` skill)

- **Contrast**: Normal text and CTA button labels must maintain at least `4.5:1` contrast against their backgrounds (`#231A16`, `#6B5B53` on `#FBF7F0`/`#FFFCF7`; `#FFFFFF`/`#FBF7F0` on `#3E6254`, `#9E4226`, and `#231A16`).
- **Visible Focus**: Focus boundaries and rings must remain clearly visible across all interactive elements for keyboard navigation (`H`, `A`, `Enter`, `Space`, `Tab`).
- **Live Announcements**: Announce round verdict with `aria-live="polite"`.
- **Cursors & Targets**: `cursor: pointer` on all clickable elements; mobile touch targets cleanly sized (`>= 48px` minimum, `64px` primary buttons); no content hidden behind sticky/fixed bars.
- **Responsive Viewports**: Verify layout, zero clipping, and zero horizontal scroll at `390×844` (mobile), `1280×720` (laptop), and `1440×900` (desktop).
- **Icons**: Use `lucide-react` (`strokeWidth={1.5}`) consistently; zero emojis used as icons; all icon-only controls labeled.
