# deckerj.com: tech, performance, responsive, SEO

Method: static analysis of live HTML (265 KB; the local copy in `$TEMP/decker/index.html` is truncated at 81 KB, so I re-fetched), headers via curl, CSS/JS read. No browser resize was done, so the responsive notes come from the CSS.

## Stack and delivery
- Hand-written static site, no framework or bundler fingerprints. One `index.html` (single page, `#top #about #what #growth #ai #work #play #contact`). Vanilla JS (about 105 KB inline in one `<script>`) and CSS (about 115 KB + 9 KB critical, both inline). No React/Vite chunks.
- Hosted on Vercel (`Server: Vercel`, fra1 edge, HSTS, `nosniff`, `Referrer-Policy`). Vercel Web Analytics is injected by inline JS, only on `deckerj.com` and `*.vercel.app`, and loads `/_vercel/insights/script.js` with `defer`.
- Only one third-party library, `assets/vendor/fluffbots.js` (34 KB, self-hosted). It is loaded lazily by an IntersectionObserver when its section scrolls into view.
- Canvas and SVG filters are used for effects. About 34 images and 1 webm.
- HTML is `max-age=0, must-revalidate`. Assets are `max-age=30d, stale-while-revalidate`.

## Performance tactics
- Images are all WebP with responsive `srcset` (560/840/1120w) and `sizes="min(70vw,49vh)"`. Width and height are set on every `<img>` (no layout shift). Below-the-fold images use `loading=lazy decoding=async`. Hero has `fetchpriority=high`. Hero images: head 50 KB, beanie 59 KB (19 KB at 560w). OG image is a 152 KB JPEG, favicon 2.5 KB.
- Preloads: 3 hero images and 1 font (the latin woff2, 77 KB, crossorigin).
- Fonts are self-hosted woff2, split per script (latin and latin-ext with `unicode-range`), variable weights, `font-display:swap`. The `@font-face` rules sit in the first inline `<style>` block. The ~30 files in `assets/fonts` are mostly unused alternates, so I would skip that bloat.
- First paint happens with no render-blocking external CSS or JS. The only extra fetches are the vault JSON (17 KB, on demand), `hulls.json` (3 KB), and logos fetched as SVG and inlined.
- The first paint is a thin shell. A small inline script sets a `--vh` unit and a `short` class for mobile browser-chrome resizing.

## Responsive and touch
- Breakpoints (max-width): 1000, 860, 820, 760, 700, 600, 560. Fluid type with `clamp()` and a `--vh` custom property instead of `100vh`.
- 860 px: the floating pill nav (in-page links) hides (`.links{display:none}`). The grid drops to 2 columns, insets shrink to 14/16, and the email pill loses its address and shows only "email".
- 760 px: hero hand-written note is re-centred and the "hi" bubble shrinks.
- 700 px (and the 360 to 390 range): sections get 28 px side padding, cards get a 24 px radius, floating chips become a marquee, and tap targets are padded to 44 px or more. JS also checks `innerWidth<701` for mobile layout.
- Touch: `@media(hover:hover)` guards hover effects, `pointer:coarse` is detected, `touch-action:pan-y/none` is set where needed, and `overscroll-behavior:contain` is on the drawer. The mailto href is set only on `pointerenter/focus/touchstart`.
- Viewport meta: `interactive-widget=resizes-visual`.

## SEO and metadata
- `lang=en`, title, description, `author`, `robots index,follow,max-image-preview:large,max-snippet:-1`, canonical, `theme-color`, favicon, apple-touch-icon, `site.webmanifest`.
- Open Graph: type=profile, site_name, locale, url, title, description, image 1200x630 with alt, `profile:*`. Twitter `summary_large_image`.
- JSON-LD `@graph`: WebSite, ProfilePage (`dateModified`), Person (jobTitle, worksFor, address, knowsAbout, sameAs).
- `robots.txt` explicitly allows AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended and others) and points to the sitemap. `sitemap.xml` has one URL, `lastmod`, and an image entry.
- No hreflang (single language).

## Accessibility
- Landmarks: `header`, `nav` (aria-label), `main`, `section`, `footer`. One `h1`. Many `aria-label`s, `aria-live=polite`, `aria-expanded/controls/pressed`. Decorative images use `alt=""`, and meaningful ones have alt text.
- `:focus-visible` has a 2 px brand outline with offset. No skip link found. Reduced motion is handled in 64 places (CSS media queries plus JS `reduce`, which also swaps smooth scrolling for `auto`). Esc closes popovers.
- The email address is obfuscated (char codes) and only inserted by JS, which defeats scrapers.

## Navigation
- Anchor links (`#what`, `#work`...). Scrolling is custom JS (`scrollTo ... behavior: reduce?"auto":"smooth"`). There is no CSS `scroll-behavior`, no scroll-snap, and no page transitions. Each section has a `data-bg` colour, and the page background morphs as you scroll. Case-study drawer URLs use `history.replaceState` (`#case=key`). There is one page, so no routing.

## "Locked, for now" card
- A form with `type=password` (`aria-label=Password`) plus a "Don't have a password? Ask me" mailto link. Real client-side crypto: `vault.json` (17 KB, fetched on demand) holds an AES-GCM payload, with the key derived by PBKDF2-SHA256 (salt, iterations, IV in the JSON) via `crypto.subtle`. A correct password decrypts HTML and injects it into the drawer. A wrong one shows "Wrong password. Try again." plus a shake. The protected case studies are therefore not readable in the source (no backend needed).

## Takeaways for us
Inline critical CSS, a preloaded hero and font, `srcset` plus width/height on every image, and lazy-loaded heavy widgets are worth copying. Also worth copying: obfuscated email, reduced-motion gating in JS, and the client-side encrypted gate. Missing there: skip link, hreflang.
