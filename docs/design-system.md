# Design system

**This file is the single source of truth for every screen.** Its tokens live in `apps/web/app/globals.css`, its primitives in `packages/ui`, and the rules for using them are here. It replaces the old `/design` page: there is no rendered style guide any more, so this document and `globals.css` must always agree.

**If a screen needs a colour, size, radius, shadow or treatment this system does not define, do not invent it in the component. Ask first, then add it to `globals.css` and to this file, and only then use it.** A token that exists in `globals.css` but not here (or the reverse) is a bug: fix both in the same change.

Personality: approachable, editorial (strong type, whitespace, intentional composition), practical (the real coding experience is the centrepiece), playful but restrained (small hand-drawn accents, never cartoonish), technical (the editor feels authentic). A welcoming learning experience built around a serious coding environment.

## Colour tokens

Every colour has a job. Use the Tailwind class built from the token (`bg-ink`, `text-secondary`, `border-line`).

### Brand

| Token         | Hex     | Use                                                                                                         |
| ------------- | ------- | ----------------------------------------------------------------------------------------------------------- |
| `ink`         | #202020 | Text, headings, primary button                                                                              |
| `ink-hover`   | #3A3A3A | Primary button hover                                                                                        |
| `ivory`       | #F8F6F2 | Page background                                                                                             |
| `paper`       | #FFFFFF | Content surfaces, cards, the live preview                                                                   |
| `butter`      | #FFE18A | Brand accent, highlights                                                                                    |
| `butter-pale` | #FFF0C2 | Tags, brand fills                                                                                           |
| `marker`      | #F2DC9C | The marker sweep under words in the course intro's scenes (butter desaturated, so it sits under bold words) |
| `coach`       | #D6AD45 | The coach at work: pointer, its line, "Your turn". Nothing else                                             |
| `coach-pale`  | #FFF3CC | Coach hints and labels on a light surface                                                                   |

### Neutral

| Token       | Hex     | Use                     |
| ----------- | ------- | ----------------------- |
| `secondary` | #686873 | Body text, descriptions |
| `muted`     | #989895 | Placeholders, hints     |
| `line`      | #E6E1D9 | Dividers, card borders  |
| `subtle`    | #F1EEE8 | Quiet fills             |

### Functional

| Token           | Hex     | Use                                              |
| --------------- | ------- | ------------------------------------------------ |
| `progress`      | #7862D8 | Learning progress and the active lesson only     |
| `success`       | #16834A | Run, successful actions only                     |
| `success-hover` | #12703F | Hover for `success`                              |
| `danger`        | #DC4545 | Errors only                                      |
| `warning`       | #B7791F | Hints and things that need attention, not errors |

### Editor

These belong inside the dark editor and code blocks only.

| Token             | Hex     | Use                                                 |
| ----------------- | ------- | --------------------------------------------------- |
| `code-bg`         | #191B24 | The code editor                                     |
| `code-line`       | #30333E | Editor borders, splits                              |
| `code-text`       | #E6E6EB | Interface text on the editor: tabs, labels, console |
| `code-text-muted` | #9A9CA8 | Quiet editor labels                                 |
| `code-hover`      | #232634 | Hover and active fills on the editor                |
| `code-fg`         | #C0CAF5 | Identifiers and plain code                          |
| `code-plain`      | #A9B1D6 | Body text inside a code block                       |
| `code-comment`    | #565F89 | Comments and dimmed code                            |
| `code-punct`      | #89DDFF | Operators and punctuation                           |
| `code-keyword`    | #BB9AF7 | `const`, `return`, `function`                       |
| `code-function`   | #7AA2F7 | Function and method names                           |
| `code-string`     | #9ECE6A | Strings                                             |
| `code-number`     | #FF9E64 | Numbers and booleans                                |
| `code-property`   | #73DACA | Object keys and attributes                          |
| `code-class`      | #E0AF68 | Class names and parameters                          |

## Reserved colours

- **Ivory** is the page, **paper** is content, **ink** is text and the primary CTA, **butter** is the brand.
- **Progress violet** is learning progress and active lesson states only.
- **Success green** is execution (Run) and successful actions only.
- **Danger red** is errors only.
- **The coach is gold, used small.** `coach` marks only what the instructor is doing: its hand, a thin ring on the one thing it points at, the code line it is on, the line from code to page, and the "Your turn" label. Not the avatar, the waveform, borders or whole regions (pointing at the whole editor shows just the hand). Its hints sit on `coach-pale`.
- **The coach floats small.** A thin pill (`h-7`, `rounded-full`, `bg-code-hover`, `shadow-float`, a plain cap icon, no avatar circle) is always at the bottom left, over the file list; a card (`rounded-panel`, up to half the screen, scrolls inside) opens above the pill only while the coach needs the learner, and closes again. While the coach talks its line shows low at the bottom middle as a caption, like a video's subtitles: `text-body-lg` on a see-through `bg-code-bg/60`, no shadow, so the code or the page shows through it. Changes fade and slide in about 0.2s, never jump. The editor keeps scroll room under its last line for it; the preview runs edge to edge. A walkthrough also has the timeline bar at the bottom (`h-11`, `bg-code-bg`), its track split into chapters with a gap between each, filled in progress violet. Before Play it is a poster: the opening screen under `bg-code-bg/60` with `backdrop-blur-sm`, a `size-18` round `paper` play button, the title in `text-card` and its length in `text-small` muted; no floating pill or card. No chat bubbles: the latest exchange only, as "You asked: …" and the answer.
- Window dots on an editor or browser frame are `danger`, `butter`, `success`, in that order.
- The `code-*` syntax colours (blue, cyan, purple among them) belong inside the dark editor and code blocks only.
- No blue, cyan or purple gradients. No new colour without a functional reason.
- **The QuizMe app is the learner's project**, not the brand. Its black and orange stay inside the preview and never becomes a Coding Coach colour.

## Typography

Inter for everything you read, JetBrains Mono for code, Caveat for small handwritten accents only.

| Token          | Size / line height | Weight  | Use                                                 |
| -------------- | ------------------ | ------- | --------------------------------------------------- |
| `text-hero`    | 60 / 1.08          | bold    | Hero heading. Drops to `text-page` on small screens |
| `text-page`    | 40 / 1.2           | bold    | Page heading                                        |
| `text-section` | 32 / 1.25          | bold    | Section heading                                     |
| `text-card`    | 20 / 1.4           | bold    | Card heading                                        |
| `text-body-lg` | 18 / 1.6           | regular | Lead paragraph                                      |
| `text-body`    | 16 / 1.6           | regular | Everything you read                                 |
| `text-small`   | 14 / 1.5           | regular | Supporting lines                                    |
| `text-caption` | 12 / 1.4           | medium  | Captions and labels                                 |
| `text-micro`   | 11 / 1.4           | medium  | File tabs and tiny labels only                      |

- Letter-spacing: `tracking-display` (-0.03em) for hero and page headings, `tracking-heading` (-0.02em) for section headings.
- Fonts: `font-sans` Inter (headings 650–750, body 400–500, buttons 500–600), `font-mono` JetBrains Mono (code, 400–500), `font-hand` Caveat (a small handwritten note, rotated a few degrees, never body copy).
- No arbitrary `[px]` font sizes.

## Spacing

Tailwind's 4px scale used as an 8px system: 1, 2, 3, 4, 6, 8, 12, 16, 24 (4px to 96px). No arbitrary `[px]` spacing.

## Radius

Not everything is rounded.

| Token            | px  | Use            |
| ---------------- | --- | -------------- |
| `rounded-input`  | 6   | Inputs         |
| `rounded-button` | 10  | Buttons        |
| `rounded-card`   | 10  | Small cards    |
| `rounded-panel`  | 14  | Large panels   |
| `rounded-modal`  | 16  | Modals         |
| `rounded-full`   |     | Tags and pills |

## Shadow

`shadow-panel` and `shadow-dropdown`, used sparingly. `shadow-float` is only for the preview when the learner floats it as a card over the dark editor: a lighter shadow does not show on `code-bg`.

## Layout

- `max-w-page` is 1400px.
- Site header `h-17` (68px). **Workspace header `h-10` (40px)**, dark (`bg-code-bg`, `border-code-line`, muted `code-text-muted` text) for the lesson editor, so the code keeps the height and the eye. Its one action, Submit, is the `onDark` button: light (`code-text` fill, `code-bg` text) on the dark header.
- Horizontal padding 5% or 64–80px on desktop; hero 100–120px vertical.

## Components

Use the primitives from `@coding-coach/ui`; do not restyle them in place.

- **Buttons** are `Button` / `buttonClass(variant, size)`. Variants: `primary` (ink), `secondary` (outlined), `quiet` (text and arrow), `run` (green, for code execution only). `md` is 48px high with 24px padding and 10px radius; `sm` is for bars. Hover is a subtle background change, focus is the shared `FOCUS_RING`, disabled is reduced contrast with no pointer events. No gradients, glow or heavy shadows. The `legacy-*` variants exist only until the dark `/learn` screens move over.
- **Form fields:** `h-12 w-full rounded-input border bg-paper px-4 text-body text-ink placeholder:text-muted`, 1px `line` border. Focus swaps the border and a 1px ring to `success`. Error uses a `danger` border and a `text-caption text-danger` message below.
- **Icons** are Lucide outlines in `currentColor`, re-exported by name from `packages/ui/src/Icons.tsx`. Add one there, never import `lucide-react` elsewhere. Only icons something imports are kept; delete one that nothing uses.
- **`Tag`** is the lesson label pill, neutral or `butter-pale` (`tone="butter"`).
- **Progress bar:** 8px (`h-2`) `rounded-full` track on `subtle`, fill on `progress`, with `role="progressbar"` and `aria-value*`.
- **Coach hint:** `rounded-card bg-coach-pale p-6`, a lightbulb icon and a semibold label, body in `text-ink`.
- **Content card:** `rounded-card border border-line bg-paper p-6`, hover border `ink/30`. Not everything is a card.
- **Code editor and preview:** a `rounded-panel` frame with `border-code-line bg-code-bg shadow-panel`. File tabs in `font-mono text-caption`, the active tab with a `progress` underline. The preview beside it is white (`paper`). The coach points with a thin `coach` outline (`outline-2 outline-offset-4`), small and only on what it means.
- **Signature treatments:** yellow highlights are hand-painted, the learning roadmap uses a restrained graph-paper texture, the code editor is dark charcoal with syntax highlighting, the live preview is white, coach hints are coach pale and the coach's pointer is a small gold mark, progress is violet, and lesson labels are small neutral or pale-yellow pills.

## Avoid AI-generated design

1. Don't put every piece of content inside a card.
2. Don't use gradients as decoration.
3. Don't use random floating icons or decorative blobs.
4. Don't make every section symmetrical.
5. Don't use excessive rounded corners.
6. Don't introduce new colours without a functional reason.
7. Don't use generic illustrations when the actual product can demonstrate the feature.
8. Don't animate just because it looks impressive.
9. Use whitespace to establish hierarchy, and don't make everything bold.
10. Every component must have a reason to exist.

## Migration status

Checked against the code. Legacy means the dark tokens `bg-background`, `text-text-high`, `text-text-low`, `border-border`, `bg-surface*`, `primary`, the raw Tailwind palette classes (`emerald-400`, `sky-300`), and the `legacy-*` button variants. Do not use any of them in new code. They are removed screen by screen as each one moves over.

**On the system (no legacy tokens left):** the landing page (`apps/web/app/_landing`), the phone notice on `/learn` (`apps/web/app/learn/DesktopOnlyNotice.tsx`), the workspace and editor (`packages/workspace`, except the celebration overlay), and the coach tour, help thread and intro (`packages/coach`).

**Still on legacy:**

- **The `/learn` page shell** (`apps/web/app/learn/page.tsx`: the `bg-background` / `text-text-high` wrapper and its loading state).
- **Celebration overlay** (`packages/workspace/src/review/CelebrationMoment.tsx`: `bg-surface-stage`, `text-primary`, the `legacy-glass` button).
- **The `legacy-glass` variant and the `legacy-cta` size** in `packages/ui/src/Button.tsx`, and the legacy dark variables in `globals.css`. Delete them only once nothing above uses them.
