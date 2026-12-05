# deckerj.com: animation and interaction (learning notes only)

Source: live HTML, its inline JS (~105 KB) and `assets/moments/hulls.json`. No GSAP, Lenis, matter.js or three.js. It uses vanilla JS, canvas 2D, CSS transitions, Web Animations (`el.animate`), IntersectionObserver, ResizeObserver, one SVG filter, and one vendor script (`fluffbots.js`, a mascot web component). Nothing is copied.

## Shared mechanics
- **Easing**: `cubic-bezier(.2,.8,.2,1)` for reveals (.6 to 1s), `cubic-bezier(.3,1.5,.5,1)` springs for pills (.5 s). Helper `seg(p,a,b)` clamps to 0..1 and maps slices of `p` to transform, opacity, blur or clip-path.
- **Pinned scenes**: a tall track (hero 340vh, craft 620vh, knoll 250vh) holds a `position:sticky; 100vh` child. One rAF loop computes `p = -rect.top/(height-vh)` and writes inline styles. No CSS scroll-timeline. The hero eases `cur += (target-cur)*.2`.
- **Reveals**: `.split` wraps each word in a span (translateY .45em, blur 6px, opacity 0 to clear, 38ms stagger). `.rise` lifts 28px over 1s. Both fire from IntersectionObserver (threshold .15).

## Hero
- **Stippled head**: `head-tone.webp` is a tone map (R = ink, G = mask). It is downsampled to cells of 3 to 4px. Each cell becomes a particle drawn as a code character from a pre-rendered glyph atlas (10 sizes, black and blue rows). `head-stipple.webp` is the fallback under the canvas.
- **Intro and spring**: particles start 40 to 260px away and spring home (`v += (home-pos)*.085; v *= .74^dt`) with a random, top-biased delay over about 1.8s.
- **Pointer**: within about 17% of the width, particles are pushed (`f²·7.5`), turn blue and swap characters. 40px tile bins redraw only dirty tiles. The radius shrinks if a frame costs over 14ms. A 9ms first-frame check sets `lowPower`. Idle flips 8 random characters every 180ms. A demo cursor sweeps after 3.1s (2.4s, in-out).
- **Glasses lens**: `.lens` has `mask:url(lens-mask.png)`. Inside, `.lens-refract` uses `filter:url(#liquid)`: an `feImage` of `lens-disp.png` feeding `feDisplacementMap` (R to x, G to y, scale 60 scaled to size). It distorts a second canvas that copies the live head every frame, so the refracted eyes stay animated. Over it: a tint, `lens-edge.webp`, a glow and `lens-gloss.webp` (`mix-blend-mode:screen`). The scene is counter-transformed so the lens keeps showing the right part of the head while the frame flies.
- **Scroll**: beanie lifts (p .03 to .4), glasses fly up (.12 to .44), head blurs out (.55 to .74), headline A swaps for B.
- **Beanie click**: three `animate()` moves (hop and tilt, spin with squash, `rotateY` flip). The class `hat-off` shows `hat-eraser.webp` as a bg-coloured mask, which hides the hat's spot until it lands. Squash overshoot uses `cubic-bezier(.34,1.56,.64,1)`.
- **Floating words**: ~35 terms in 3 depth layers; CSS `fly` keyframe (11 to 18s) moves each outward with blur and rotation; a radial mask keeps the face clear; pointer parallax (lerp .05).

## Sections
- **Bio**: lines light up in order from scroll progress inside a sticky wrapper.
- **Craft (Halden)**: all DOM, no video. Stakeholder notes and noise bubbles arrive by phase. Torn-paper edges are a random `clip-path:polygon`. SVG lines grow from notes to pins. A wireframe is wiped into the final UI with `clip-path:inset(0 X% 0 0)` plus a scan line. A PR card ticks its checks, then shows a merge badge. Five step buttons with progress bars follow the phase, and the caption cross-fades.
- **Funnel**: SVG built in JS with two Catmull-Rom curves (fixed, leaky) and a pinging leak dot, started by IntersectionObserver. Card illustrations are pure CSS; wires use SVG `animateMotion`.
- **Mobile demo**: liquid glass is `backdrop-filter:blur(7px) saturate(1.9)` plus inset highlights; a scripted fake finger taps and scrolls.
- **3D objects**: Blender (Cycles) renders exported as a **sprite sheet** (beanie 144 frames, 12 columns). A canvas draws frame `i` and cross-fades to `i+1` with `globalAlpha`, at n/8 fps (2.6x on hover). It loads lazily via IntersectionObserver or on idle, via `createImageBitmap`, and pauses off-screen. The toggle uses a sheet too, the hand is a still.
- **Hold to ship**: a canvas dot grid (22px). The cursor swells and pushes dots (smoothstep falloff). Holding (pointer, Space or Enter) raises `--p` in 1.05s and drains in .35s, driving a `clip-path` fill. Completion adds a ripple (520px/s), 8 floating glyphs and a green state. After 2.6s idle a ghost cursor demonstrates it.
- **Everything in its place**: not matter.js. Each item has a spring (k .085, damping .76) toward a point between a scattered state and a tidy grid, mixed by scroll (ease-in-out, staggered). `hulls.json` holds an 18-point hull per image: hit testing is point-in-polygon on the rotated hull, and the selection box is the minimum-area rotated rectangle with a size label. Dragging raises stiffness (.35), release adds a small spin, and a click spawns glyph, chip and cursor particles with gravity. Items and Apps toggle through a sliding thumb.

- **Smaller touches**: wave emoji (CSS rotate, 2.4s, 0.9s on hover; click cycles jokes and copies the email); handwritten note with a static SVG arrow; locked-work lock tilts to the pointer; nav hides on scroll down; footer clocks use `Intl.DateTimeFormat`.

## Reduced motion
JS `reduce`: particles start at home with no intro, sweep or flicker. The scroll lerp, hat click, scrubbed bio and ghost cursor are off. Sprites are static, videos do not autoload, and smooth scroll becomes instant. CSS shows reveal elements with no transform.

## Recreate with Next.js
1. **Pinned scenes**: tall wrapper, sticky child, a `useScrollProgress(ref)` hook that writes `--p` through a rAF-throttled listener, and CSS `calc()` on top. Avoid React state per frame.
2. **Word reveals**: split strings on the server, and toggle one class with a shared IntersectionObserver hook.
3. **Particle portrait**: client canvas. Sample a greyscale image with `getImageData`, keep `{hx,hy,x,y,vx,vy}`, run spring plus pointer repulsion, pause when off-screen or reduced.
5. **3D**: Blender sprite sheet on a canvas. Use `@react-three/fiber` only for real orbit.
6. **Hold button**: pointer events plus rAF writing `--p` to a clip-path.
8. **Reduced motion**: a `useReducedMotion` hook and a CSS media query. Gate every rAF effect.
