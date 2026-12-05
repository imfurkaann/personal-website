# deckerj.com: page layout and section structure

Note: the saved index.html was truncated (head and CSS only). This file comes from the live HTML fetched with curl. Structure only; nothing here is to be copied.

## Global
- Single page, anchors only. Body is white, `overflow-x:hidden`. Content container `.wrap` is max 1180px, centered, 28px side padding. Several "stage" blocks (work, play, bento) go wider with only 16-24px side padding.
- Height unit is `--vh` (JS-set for mobile, avoids URL-bar jumps). Most long scroll sections are written as `calc(var(--vh)*N)`.
- Order: `header.nav` (fixed), `section.hero#top`, then `main.sheet` holding: `#about`, `#what`, `#growth`, `#ai`, `#work`, `#play`, `#contact` (which contains `footer.ft`).
- `.sheet` slides over the hero with `margin-top:-100vh; z-index:10`. Every `.panel` has padding `clamp(90px, 12vh, 130px) 0`. Each panel has a `data-bg` color, and JS fades the body background between them (`#eef0ff` only for Process; everything else is white).

## Nav (`.nav`, fixed)
- `inset:18px 24px auto`, grid `1fr auto 1fr` (14px 16px and 2 columns under 860px). Three separate pills, all 48px high, 2px ink border, `0 4px 0` hard offset shadow, fully round. They look like stickers because each has a slight tilt: logo -3deg, mail +3deg, links straight.
- Left: logo pill (animated beanie canvas + "JD"), links to `#top`.
- Center `.links`: Process, Growth, AI, Work, Play, Contact. A sliding dark highlight `.hl` (36px high) moves under the hovered or active link with a spring ease. Under 860px the links are hidden.
- Active link: JS picks the last section whose top is above 45% of the viewport. No link is active while scrollY is under 1.2 viewports (the hero and intro).
- Hide on scroll: it gets `.away` (translateY(-150%), opacity 0) after scrolling down more than 70px. It comes back after scrolling up more than 24px, and is always visible under 80px. The scroll lock used by the case-study drawer keeps it visible.
- Right `.mail` pill: email text + "Copy" button. Click does `clipboard.writeText`. The label becomes a check icon, the button turns green (`.ok`), and it resets after 1.6s. Under 860px the address is hidden and the button reads "Copy email".

## Hero (`.hero#top`)
- Height `340vh`. Inside it, `.pin` is `position:sticky; top:0; height:100vh`. It is a scroll-driven scene: copy-a (centered H1 at about 12vh+52px, a short subline) cross-fades into copy-b ("That's me." H2 at 15vh), with a stage image in the middle (width about 76vh * 1120/1715) and floating glyphs that fade out in the first 5% of scroll. All text is centered. Under 760px a handwritten tag moves below the image.

## Sections (top to bottom)
1. `#about` (intro, `.p-intro.center`): a large bio, `clamp(34px,4.6vw,66px)`, line-height 1.34, one `.ln` per line. Desktop with hover (width over 900px, height over 640px): min-height 165vh and the `.wrap` is `sticky; top:15vh`, so the lines light up one by one as you scroll (scrub). Words are greyed (#cbcbc6) until lit. Inline logo chips open the case-study drawer.
2. `#what` (Process, blue-tint bg): `.craft-track` is 620vh (500vh under 700px) holding `.craft-pin` (sticky, 100vh, column, centered, padding-top 84px). It holds an H2 with a spinning beanie canvas inline, a `.steps` pill row (a stepper with 28px progress bars; labels collapse to icons under 1000px), and a screen mockup that swaps per step. Scroll position equals the active step.
3. `#growth`: `.wrap` with `.sec-head` (H2 on the left, intro paragraph on the right, flex, `align-items:flex-end`, 56px bottom margin). Then `.jr` with a 190px high chart revealed by `clip-path` (2s), then `.loop` with 4 equal cards (`repeat(4,1fr)`, gap 16, margin-top 96; 2 columns on tablet, 1 on mobile). Each card has tile bg `#f2f2f0`, radius 24, a 170px illustration, and an h3 plus a short paragraph. Padding 120px 0 130px. No pinning.
4. `#ai`: same `.sec-head`, then `.aig` 2 columns, gap 12, with 4 `.aic` cards. Each is a tile (radius 26, padding 6) holding a white `.ai-st` stage 368px high (350-440 by breakpoint) and a caption row (h3, text max 44ch, mono tag on the right). Then `.ai-rules`: 3 columns, gap 16 (1 column on mobile), with 3 rules statements.
5. `#work`: `.work-head` (H2 left, line right, wraps), then `.wl` (padding 0 24px) with `.wl-stage`. This is a locked, rounded (32px) dot-grid box with min-height `clamp(600px, 76vh, 1000px)`, with floating tilted badges and a lock message ("Locked, for now."). Below it is a hidden `.wk` 12-column grid (cards span 7 and 5, radius 26) and `.wk-more`, a 6-column mini grid (3 on tablet, 2 on mobile).
6. `#play`: `.knoll-track` 250vh (220vh on mobile), with `.knoll-pin` sticky 100vh. A centered head (tilted "About me" tag, H2, lead) sits above `.knoll`, a rounded (32px) dot-grid box with `flex:1` and margin 22px 20px. Objects scatter and tidy up as you scroll; they can also be dragged.
7. `#contact` (`.p-contact`, brand blue `#1f3dff`, radius `40px 40px 0 0`, white text, `overflow:hidden`) holds `footer.ft`:
   - `.ft-tz`: 2-column grid `.75fr / 1.25fr`, gap 56, margin 72/80px. Left: "Based in X" H3 (28-46px). Right: live city clocks (Prague, Krakow, London, New York) and an "everyone online" tag. It is 1 column under about 900px.
   - `.ft-row`: social tag pills (tilted `.kick`, open in a new tab) on the left, and a "Back to top" button (`#top`) on the right.
   - `.ft-word`: the person's name set huge (`clamp(76px,17.2vw,330px)`, line-height .78, letter-spacing -.065em, nowrap, centered, margin-top 110px). It is cropped at the bottom edge, with the beanie canvas falling onto a letter.
   - `.ft-bot`: copyright on the left, "designed and coded with love" plus a beating heart on the right, 13px, 1px top border at 22% white.

## Alignment and rhythm
- Section heads are left-aligned and stacked (title and lead side by side). Hero, intro, play and contact title are centered. Cards are all in tile style (grey `#f2f2f0` outer shell, 5-10px padding, white inner stage, radius about 5px smaller on the inner).
- Total scroll is roughly 340 + 165 + 620 + about 150 + about 250 + about 150 + 250 + footer, so about 2300-2500vh. Three pinned scenes (hero, process, play) carry the storytelling; the other sections scroll normally.
- Nav anchors use plain `#id` links (`#what`, `#growth`, ...); for pinned sections, the scroll code maps a step to a scrollTo position inside the track, and `#top` returns to the hero.
