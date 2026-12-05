# deckerj.com: design tokens (learning only, do not copy)

Source: inline CSS in the HTML (`:root` block plus rules). Light only (`theme-color #fff`), no dark mode. The one dark area is the blue contact block and a dark card.

## Fonts
| Role | Family | Use |
|---|---|---|
| `--display` | Bricolage Grotesque (variable 400-800, opsz) | h1/h2, nav logo, pills, card titles, big numbers |
| `--body` | Inter (400-700) | body, nav links, buttons, small captions |
| `--mono` | JetBrains Mono (400-700) | flying code glyphs in hero, scroll hint, tags, city chip, "open" links, labels |
| hand | Reenie Beanie 400 | single hero annotation, `clamp(28px,2.5vw,38px)/.85`, colour `--brand`, rotated -5deg |

The CSS also declares Caveat, Geist, Satoshi, Instrument and others, but they are inside embedded demo mockups only.

## Type scale
| Element | Spec |
|---|---|
| Hero h1 (`--h1`) | `clamp(36px,4vw,62px)`, wt 720, ls -.02em, lh 1; under 560px `min(8.4vw,36px)`, ls -.03em |
| `.disp` base | wt 720, ls -.018em, lh 1.02, `text-wrap:balance`, opsz 36 |
| Hero subhead | 15px (13px on mobile), `--muted`, margin-top 14px, Inter |
| Section h2 (`.h2`) | `clamp(34px,4.6vw,64px)`; the second hero copy uses `clamp(40px,5.4vw,76px)` |
| Bio statement | `clamp(34px,4.6vw,66px)`, lh 1.34, ls -.025em; "lead" line .7em, grey |
| Nav links | Inter 600 14px, ls -.005em |
| Nav logo | Bricolage 800 21px, ls -.05em |
| Pills/kicker | Bricolage 700 17px, ls -.02em (small: 14px) |
| Card h3 | Bricolage 680 18px lh 1.2 ls -.025em; wide card h3 700 `clamp(26px,1.9vw,38px)` ls -.04em |
| Card text | Inter 13.5px lh 1.5 `--muted`; head text 15px |
| Body | Inter 400 16px/1.5, antialiased |
| Mono label | 500 11px, ls .12em, UPPERCASE (hint); 12px for links; 10.5px for dimension tags |
| Buttons | Inter 600 15px, h 50px |

## Colours
| Token | Hex | Role |
|---|---|---|
| `--bg` | #ffffff | page |
| `--ink` | #141414 | text and outlines |
| `--muted` | #6b6b66 | secondary text |
| `--g` | #8c8c87 | grey lead text |
| `--line` | #e8e8e4 | hairlines |
| `--p1` / `--p2` | #f5f5f3 / #fafaf9 | soft panels |
| `--tile` | #f2f2f0 | card tray |
| `--brand` | #1f3dff | blue accent (focus ring, hand text, contact block bg, tips) |
| Pink | #EF2583 | rare accent (tips, error message) |
| Green | #16a34a / #22c55e | status dot |
| Dark | #0f0f10, #111 to #201e1d | dark card and mockups |
| Dim glyph | #cfcfca, #cbcbc6 | decorative grey |

Brand blue button ramp: top #4660ff, bottom #2442f6, lip #1530c8. Palette idea: warm off-white greys plus one saturated blue, with ink at near-black.

## The outlined pill (the signature)
`.jdm/.links/.mail/.kick/.chip/.vt/.al`:
```
background:#fff; border:2px solid var(--ink); border-radius:999px;
box-shadow:0 4px 0 var(--ink);   /* hard offset, zero blur */
rotate:-3deg / 3deg / -2deg      /* each pill tilted a little */
```
- Heights: nav 48px, kick 42px (sm 34px, border 1.5px, shadow 3px), toggle 40px, hero bubble 52px with asymmetrical radius `26px 26px 26px 6px`.
- Inline chips in text use em units: `box-shadow:0 .07em 0 ink`, height 1.02-1.14em.
- Hover: pill `translateY(2px)` and shadow shrinks to `0 2px 0`. Active: `translateY(3px)` and shadow `0 1px 0`. Tilt relaxes to 0 on logo hover. Dark-card variants use a white border and `0 3px 0 rgba(255,255,255,.3)`.
- Nav links: a 36px ink highlight slides behind the active link (spring), active text turns white.
- Focus: `outline:2px solid var(--brand); outline-offset:2-6px` via `:focus-visible`.

## Solid buttons (`.btn`)
Pill, h 50px, padding 0 24px, wt 600. Gradient `radial-gradient(130% 120% at 50% 0%, top, bottom 70%)`, plus `inset` highlights and `0 3px 0 var(--lip)` bottom lip and `0 10px 22px -8px` drop. Variants set only `--lip/--top/--bot`: dark (#2e2e2e/#141414/lip #050505), light (#fff/#f1f1ee/lip #d6d6d1), blue, green (#2fbf65/#1aa451), red (#f26d71/#e5484d). Hover `brightness(1.05)`. Active `translateY(3px)`, lip goes to 0 (presses in). Transition .18s.

## Shape, shadow, spacing
- Radii: pill 999px; cards 16-32px (tile tray 26px with 6px padding, inner 21px; contact block top corners 40px; large stage 32px; window frame 18px; chips 4-10px).
- Soft card shadow: `0 0 0 1px rgba(0,0,0,.07), 0 2px 4px rgba(0,0,0,.04), 0 30px 70px rgba(0,0,0,.10)`. Ring shadow trick: 1px ring instead of border.
- Layout: `.wrap` max-width 1180px, padding 0 28px. Section padding 110/130px; hero 340vh tall with a sticky 100vh pin. Nav is fixed at `inset:18px 24px` (mobile 14px 16px), grid `1fr auto 1fr`, centre links hidden under 860px.
- Dotted background: `radial-gradient(circle,#e3e3df 1px,transparent 1.3px) 0 0/24px 24px`.
- Paper-note label: tilted, torn `clip-path`, SVG noise grain, tape strip.

## Motion
- Easings: `--ease cubic-bezier(.2,.8,.2,1)`, `--spring cubic-bezier(.3,1.5,.5,1)`.
- Word reveal: opacity, translateY .45em, blur 6px, .9s, 38ms stagger. `.rise` 28px, 1s.
- Idle "bob" on inline icons (5s). Reduced motion is handled only for some parts (bio, tunes, some loops).
