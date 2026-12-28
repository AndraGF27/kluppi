# Kluppi — Change Logbook

A running record of every change made to this project, in order. Each entry notes the date, the files touched, what changed, and why.

**Ground rules for this logbook:**
- Only changes that were explicitly requested get made.
- Nothing is deleted, edited, or added beyond the requested scope without asking first.
- Every applied change is recorded here.

---

## Baseline

- **Date:** 2026-06-19
- **State:** Repository cloned from `git@github.com:SkylineStudio12/kluppi.git` into `/Users/andra/Documents/Kluppi_repo`. Working tree clean, matching `origin/main`.
- **Note:** Two earlier exploratory rebrand attempts were made and then fully reverted at the user's request. No code changes from those remain. This logbook starts from the clean baseline.

---

## Changes

### 2026-06-23 — Switch git remote to new repo (requested)

Changed `origin` from `git@github.com:SkylineStudio12/kluppi.git` to `https://github.com/AndraGF27/kluppi.git` (`git remote set-url`). The new repo already has `main` at the same commit `29fd0a0`, so `main` is in sync — no push needed.

Then deleted the local `kluppi-rebrand` branch (`git branch -d`, was `29fd0a0` — identical to `main`, so nothing lost). The project now lives on a single branch, `main`, on the new repo.

### 2026-06-23 — Meta title + description (requested; SEO piece of §12)

`src/app/layout.tsx` — replaced the template placeholder metadata with Kluppi copy (user-approved):
- **title:** "Kluppi — Coduri și avantaje exclusive de la branduri" (was "Kluppi — Branding expert and specialist")
- **description:** "Clubul de shopping unde primești coduri de reducere și beneficii reale, direct de la branduri. Rezervă-ți gratuit locul și află când lansăm."

Next maps these to `<title>`, meta description, and `og:`/`twitter:` title+description — verified all six emit correctly (diacritics intact). This completes the social-share setup (image was wired earlier).

### 2026-06-23 — §3 webflow.css prune (requested, deferred from the design-system pass)

Pruned the vendored Webflow template to only what this page uses, then prettified it. File: `src/app/webflow.css` (**94 KB → 47 KB, ~50% smaller; now 2062 readable lines** vs 1 minified line).

Method (postcss, scripted — git as safety net, output re-parse-validated before write):
- Built the used-class set by scanning the components' `className`/`classList` + `globals.css` selectors, plus an explicit whitelist (`is-revealed`, `is-open`, `w--open`, `w--current`).
- Dropped any rule whose selectors use *exclusively* unused classes. **Kept** all element/reset rules (no class selector), `@keyframes`/`@font-face`, every `.w-nav*` / `.w--*` (Webflow runtime, per spec), and anything matching a used class. Conservative — keeps a rule if *any* of its grouped selectors qualifies (e.g. `.portfolio-tag-item.w--current` survived via `.w--current`). Removed 702 rules, kept 415.
- Dead `:root` tokens: replaced surviving `var(--black)` → `var(--text)`, then removed the `--black`, `--dark-grey`, `--mid-grey` defs (0 refs remaining). Kept `--white` (used by the form-input rebrand), plus `--light-grey`/`--large`/`--vertical` (not in scope). No `--green`/mangled entries existed.

Verified (live DOM + visual, no layout shift): zero broken `var()` refs; hero collage intact (6 wrappers, column 323×1771, images sized/positioned); navbar fixed/flex 64px; `.form-input` 480×48 / 6px / white; body Lemon Sorbet + Switzer; `.container-large` 1200px; benefits grid 3×384px; H1 new accent. `styleguide-*` and template sections gone.

### 2026-06-23 — §12 brand assets: logo swap, favicon, social-share image (requested)

The asset portion of §12. Files: `public/logo.svg`, `src/app/layout.tsx`, + new `src/app/{icon.svg, apple-icon.png, opengraph-image.jpg, twitter-image.jpg}`.

- **Logo swap:** replaced `public/logo.svg` (navbar + footer wordmark) with the new Dare Devil `#f5531c` wordmark (`~/Downloads/Kluppi Logo Dare Devil.svg`). Identical viewBox aspect (2.604:1) → pure recolor, no layout shift. Verified it renders at 96×37 in the navbar.
- **Favicon:** added `src/app/icon.svg` (the square K mark, `~/Downloads/K logo mark.svg`, transparent `#f5531c`). Next emits `<link rel="icon" type="image/svg+xml">`.
- **Apple touch icon:** generated `src/app/apple-icon.png` (180×180) with `sharp` — the K mark trimmed and centred on a Lemon Sorbet `#fff0bc` square (iOS renders transparency as black, so it needs a solid bg). Next emits `<link rel="apple-touch-icon" sizes="180x180">`.
- **Social share:** added `src/app/opengraph-image.jpg` + `src/app/twitter-image.jpg` (the 1200×630 `~/Downloads/Social Share.jpg`). Next emits `og:image` (1200×630) and `twitter:image` + `twitter:card=summary_large_image`.
- **metadataBase:** set in `layout.tsx` so the OG/icon URLs resolve absolutely — uses `NEXT_PUBLIC_SITE_URL` if set, else Vercel's `VERCEL_PROJECT_PRODUCTION_URL` (auto-injected in prod), else `localhost:3000` in dev. No hardcoded domain.

Verified: all five asset routes 200 with correct content-types; head tags correct; logo renders. **Not yet done (flagged):** the metadata `title`/`description` are still the template placeholders ("Branding expert and specialist" / portfolio copy) and feed `og:title`/`og:description` in the share preview — left as the SEO/copy piece of §12 (copy change, awaiting the user). §3 webflow prune still pending (background-task chip).

### 2026-06-22 — Design-system cleanup §1–§11 (requested, from `kluppi-waitlist-design-system-fixes.md`)

Implemented the spec's code sections. **§3's webflow.css prune was deferred per the user** (the file is a single 94 KB minified line — risky to surgically prune); only §3's safe parts were done now. §12 (logo/favicon re-export, brand-book hex) is non-code and left for the user.

Files: `globals.css`, `page.tsx`, `SplitBanner.tsx`, `HowItWorks.tsx`.

- **§1 Tokens:** rewrote `:root` — `--accent` `#ff5b22`→`#f5531c` (brighter Dare Devil); removed `--fs-display` + `--fs-caption`; `--fs-h3/-lead/-body/-small` now fluid `clamp()`s; `--hairline`/`--shadow-card` as hex (`#351e2833`/`#351e281f`).
- **§2 Color via tokens:** every literal `#fff0bc`→`var(--bg)`, `#ff5b22`→`var(--accent)`, `#351e28`(text)→`var(--text)` in globals. `.kluppi-step-dot::after` default → `color-mix(in srgb, var(--accent) 25%, transparent)`. Left literal: CTA hover/active shadows, steps-line track (0.22), carousel-arrow whites, `#7c7c7c`. Also updated HowItWorks JS dot-ramp from old-orange `rgba(255,91,34,…)` → `color-mix` of `var(--accent)` so the dots track the line-fill (extends §2's accent-tracking intent).
- **§3 (safe parts only):** `.form-input` rebrand added as a globals override (white bg, Cassis text, hairline border, `--radius-card`, hover→Cassis border, focus→accent border + accent 30% ring). Webflow selector/dead-token prune **deferred**.
- **§4 Self-contained H1:** added `letter-spacing: 2px` + `line-height: 1` to `.kluppi-hero-h1`; removed `heading-style-h1` from the `<h1>` and `text-size-large` from the hero body in markup.
- **§5 Orphan form removed:** deleted `.waitlist-form-wrapper/-field-row(+children)/-message`.
- **§6 Type routing:** carousel→`--fs-body` (+lh 1.5), faq-question→`--fs-body`, faq-answer→`--fs-small`, footer-social→`--fs-body`, the three `*-desc`→`--fs-small`, eyebrow/step-label/footer-link/copy/signup-message→`--fs-small`; painpoints body lh 1.55→1.5; removed redundant `@767` carousel-text & faq-question overrides. (`.kluppi-signup-text` left at lh 1.55 — spec only named carousel + painpoints for the lh change.)
- **§7 Spacing:** added `.kluppi-section { padding: clamp(4rem,8vw,7rem) var(--gutter) }`, applied to painpoints/steps/faq + both banners (removed their now-duplicate direct padding). **benefits/reasons left as-is** — they already get the same 7rem cadence via the inner `.section-padding-large`, so adding `.kluppi-section` would have double-padded them. Band padding → `clamp(6rem,12vw,10.5rem) … clamp(4rem,8vw,7rem)` (dropped the `@767` band-padding override). Steps-inner `68rem`→`75rem`. Steps-heading margin `4rem`→`3rem`.
- **§8 Radii:** carousel-arrow `100px`→`var(--radius-pill)` (no other literal `6px`/`100px` outside token defs).
- **§9 Button rename:** `.kluppi-hero-cta`→`.kluppi-btn` across CSS (base/hover/active/reduced-motion) and all markup; base font-size `1.25rem`→`var(--fs-body)`.
- **§10 Stagger:** band cells `0.1s/0.2s`→`0.08s/0.16s`; HowItWorks steps `i*0.06`→`i*0.08`.
- **§11 Hairlines:** faq-list/faq-item/footer-divider `rgba(53,30,40,0.15)`→`var(--hairline)` (now 20%). Steps line left as its own literal.

Verified: §13 greps clean (zero `--fs-display`/`--fs-caption`; `#ff5b22` gone; `#351e28` only in `:root`). Dev server recompiles with no error overlay; live DOM confirms new accent `rgb(245,83,28)`, self-contained H1 (2px/lh 1), white Cassis form field, uniform 101px section paddings, fluid type. Hero renders correctly with the new orange.

### 2026-06-22 — Reasons section: swap 2nd & 4th photos (requested)

- Replaced the 2nd (`i2` → `public/Reasons2.jpg`) and 4th (`i4` → `public/Reasons4.jpg`) reasons-section images with new files from `~/Downloads/KP Reasons/` (already named `Reasons2.jpg` / `Reasons4.jpg`). Content overwrite at existing paths — no markup, `sizes`, or order changes. Slots 1 and 3 untouched. Old images recoverable from git.

### 2026-06-22 — New hero collage photos (requested)

- Replaced the six hero collage photos with new images from `~/Downloads/Hero/`. Done by **overwriting file contents** at the existing `public/` paths — no markup, `sizes`, or layout-comment changes, so each `is-image-N` slot keeps its tuned positioning and just renders the new photo.
- Slot → public file ← new download source:
  - `is-image-1` → `public/Hero3.jpg` ← Downloads `Hero5.jpg`
  - `is-image-2` → `public/Hero6.jpg` ← Downloads `Hero1.jpg`
  - `is-image-3` → `public/Hero4.jpg` ← Downloads `Hero2.jpg`
  - `is-image-4` → `public/Hero2.jpg` ← Downloads `Hero3.jpg`
  - `is-image-5` → `public/Hero5.jpg` ← Downloads `Hero6.jpg`
  - `is-image-6` → `public/Hero8.jpg` ← Downloads `Hero4.jpg`
- Note: the public filenames (Hero2/3/4/5/6/8) were already a non-semantic, scrambled set; kept them as-is to avoid markup churn. Old images remain recoverable from git (`b9b6435`). Downloads also had a `Hero6 (2).jpg` duplicate — used the canonical `Hero6.jpg`.

### 2026-06-22 — Band padding, banner CTA, reasons reveal (requested)

- **`globals.css`** `.kluppi-band` padding `11rem … 7.5rem` → `10.5rem var(--gutter) 7rem`.
- **`globals.css`** removed the `.kluppi-banner--converge { padding: 3.75rem }` override so the band banner inherits the standard section padding (`clamp(4rem,8vw,7rem)`, = 7rem at desktop), matching the other sections.
- **CTA under the band banner**: `SplitBanner` gained an optional `cta` slot (rendered centred under the lines, inside the banner padding, with `data-reveal`); new `.kluppi-banner-cta` (centred, `margin-top: clamp(2.5rem,5vw,4rem)`). The band banner now passes the standard CTA `Rezervă-ți locul în club` + microcopy "Îți scriem mereu cu rost." (button label assumed = the page's standard CTA; flag if different.)
- **`kluppi-reasons` reveal**: moved `data-reveal` off the `.kluppi-benefits-grid` container onto each of the 8 items (4 cards + 4 images), images with `--reveal-delay: 0.08s` so each row's text reveals then its image — so they animate element-by-element like the rest of the page (was fading as one block).

Verified in-browser: band 168/112px, converge banner 112px, CTA present (correct label + microcopy), 8 reasons items with `data-reveal`, grid no longer reveals. Typecheck passes; CSS comments balance (187/187).

**Reasons images replaced:** copied the 4 new photos from `~/Downloads/KP Reasons/` over `public/Reasons1–4.jpg` (same filenames → no code change). Order confirmed by viewing each: 1 redhead/hands-over-ears → i1, 2 popping-the-%-balloon → i2, 3 sunglasses/necklace → i3, 4 ball-chair/watch → i4. New files are light (290–360KB) so no optimisation needed. Verified in-browser: all 4 load (≈3060×1728).

### 2026-06-22 — Band/banner polish: tighter padding, full-width grid, converge banner (requested)

Follow-up tweaks to the redesigned band + its banner.

**`src/app/globals.css`**
- `.kluppi-band` padding `15rem … 7.5rem` → `7.5rem var(--gutter) 3.75rem` (dropped the old 15rem-top note).
- `.kluppi-band-inner` `max-width: 60rem` → `none` so the grid is full-width and labels stay on one line ("Doar pentru membri" no longer wraps — verified 1 line).
- Added a scoped `.kluppi-banner--converge` variant (bottom banner untouched): `padding: 3.75rem var(--gutter)`; line2 ("Te alături acum?") `text-align: left`; line1 ("Primești…") `text-align: right` + `font-size: 3.75rem` at ≥992px (mobile sizes fall through to the existing line1 queries).

**`src/app/SplitBanner.tsx`** — added a `converge` prop: applies the `kluppi-banner--converge` class and inverts the scroll motion — instead of starting centred and spreading to the edges, the lines start at the outer edges and drift toward the centre (`translateX(±progress·0.3vw)`). Default (bottom banner) unchanged.

**`src/app/page.tsx`** — band banner now `<SplitBanner … reversed converge />`.

Verified in-browser (Chrome MCP): band padding 120/60px, grid 1406px (full width), all 3 labels 1 line, banner `converge` class on, padding 60px, "Te alături acum?" 7rem/left, "Primești…" 3.75rem/right, both `translateX(0)` (at edges) while below the fold. Typecheck passes; CSS comments balance (186/186). Note: banner padding/sizes/motion scoped to the new banner only — bottom banner unchanged (flag if its padding should drop too).

**Follow-up (same day):** `.kluppi-band` padding `7.5rem … 3.75rem` → `11rem var(--gutter) 7.5rem` (a bit more breathing room). New banner's "Primești…" (converge `.kluppi-banner-line1` override) `3.75rem` → `4rem` (confirmed via question: just the new banner, not the bottom one — bottom stays 5rem).

**Follow-up 2 (same day):** converge banner — "Primești…" should stop where "Te alături acum?" starts (the inner-left), moving slower than before. In `SplitBanner.tsx` converge branch, line1's leftward drift is now `progress × (blockWidth − textWidth)` (measured live via a `Range`) instead of `progress × base`, so its text left edge lands exactly at the inner-left regardless of viewport. line2 unchanged (drifts right by `base`). Verified in-browser at progress 0.618: drift ratio 0.73 (slower), and Primești extrapolates to left edge = 32px = inner-left. Note: the two lines now cross (Te alături ends center-right, Primești far-left) — that's the literal "stop where it starts"; flag if a non-crossing target is wanted.

Reworked the `.kluppi-band` section.

**`src/app/page.tsx`** — replaced the single-line title + Arctic sub-card with a `.kluppi-band-grid` (3 cols × 1 row). Each cell = centered Cassis lucide icon + label, labels keep the existing `.kluppi-band-title` formatting (Bricolage 700, Cassis, 2rem): Tickets → "Coduri dedicate", LockKeyhole → "Doar pentru membri", Heart → "Exact pe gustul tău" (`data-reveal` with 0/0.1/0.2s stagger). The Arctic `.kluppi-band-sub` ("Te alături acum? Primești…") is deleted; that copy now lives in a reused `<SplitBanner>` placed as its own section right after the band.

**`src/app/SplitBanner.tsx`** — parameterized: `line1` (Switzer, spreads left), `line2` (Bricolage, spreads right), `reversed` (renders the Bricolage line above the Switzer line). Defaults keep the bottom banner identical. New band banner: `line1="Primești o surpriză specială la lansare." line2="Te alături acum?" reversed` — so "Te alături acum?" (Bricolage, like *Doar mai smart*) sits on top and "Primești…" (Switzer, like *Cumpără ce voiai oricum*) below, i.e. order flipped vs the bottom banner.

**`src/app/globals.css`** — added `.kluppi-band-grid` (3-col grid, 2.5rem gap), `.kluppi-band-cell` (centered flex column), `.kluppi-band-icon` (3rem, `color: var(--text)` = Cassis). Removed the now-unused `.kluppi-band-sub` rule. Mobile (≤767px): grid stacks to 1 column. Band keeps its existing padding/inner width.

Verified in-browser (Chrome MCP): icons 48px Cassis, labels correct, banner lines correctly formatted/ordered, long line doesn't overflow at wide widths. Typecheck passes; CSS comments balance (185/185). Note: "Doar pentru membri" (longest label) wraps to 2 lines in its column — looks fine, can tighten if wanted.

Goal: the two "front" header images (Hero3 = `is-image-1`, left col; Hero5 = `is-image-5`, right col) sat higher than Hero6/Hero8. Drop their starting point so their tops line up with Hero6/Hero8; additionally Hero5 should end *higher* after the parallax (user picked "lower start, end rises").

**`src/app/globals.css`** — desktop-only (`@media (min-width: 992px)`) `top` offsets that shift only those two images, leaving Hero6/Hero8/Hero4/Hero2 in place:
- `.header-image-wrapper.is-image-1 { top: 6.4vw; }` (Hero3 → aligns with Hero6)
- `.header-image-wrapper.is-image-5 { top: 6vw; }` (Hero5 → aligns with Hero8)
- `will-change: transform` added to `is-image-5` (now animated per-frame).

**`src/app/page.tsx`** — Hero5 gets its own drift on top of the right column's shared parallax: new `hero5Ref` on the `is-image-5` wrapper; in the parallax `render()` it applies `translate3d(0, -(progress·12vw), 0)` (0 at top of page → 12vw up by the end), desktop only (else transform cleared). Net: Hero5 starts 6vw lower but ends ~6vw higher than before. Left/right column transforms unchanged.

Offsets (6.4vw / 6vw / 12vw drift) are first estimates — tunable after eyeballing. Mobile/tablet left as-is. Typecheck (`tsc --noEmit`) passes; CSS comment markers balance (183/183).

**Follow-up (same day):** user confirmed Hero3/Hero6 are right (left untouched) but wanted Hero5 *and* Hero8 to *start* lower while keeping their (perfect) end positions. Added `.header-image-list.image-list-right { padding-top: 80vh; }` (was 70vh, desktop only). Because the JS ties each column's parallax distance to its own `offsetHeight`, the taller right column auto-compensates: both images start ~10vh lower but land at the same end point. Hero5's individual `top`/extra-drift kept as-is (preserves its end). `padding-top: 80vh` is a first estimate — tunable.

**Follow-up 2 (same day):** clarified goal — the right column should *mirror* the left, i.e. Hero8 aligned to Hero3 and Hero5 aligned to Hero6 at the start. Measured the live page (Chrome MCP against the dev server): left pair tops = 593.9px, right pair was at 662px (the 80vh drop). Tuned the right column's `padding-top` to `70.7vh`, which lands Hero5/Hero8 tops at 593.8px — flush with the left pair. (Left col is 70vh; right needs +0.7vh for its different image sizes.) End point preserved by the same column-height self-compensation; Hero5's extra drift left in place (its end was already approved). Verified in-browser: all four tops ≈ 594.

**Follow-up 3 (same day):** the all-flush result lost the template's staggered collage. User wanted the two CENTER images (Hero6, Hero8) dropped lower than the two OUTER images (Hero3, Hero5) — "like the original" — keeping the outer pair at their current (low) height. Added `top` offsets to the center images: `.is-image-2 { top: 6.4vw }` (Hero6) and `.is-image-6 { top: 6vw }` (Hero8) inside the desktop media query (relative offset → only those images move). Kept Hero3/Hero5 (`is-image-1`/`is-image-5`) and the 70.7vh right padding so the outer pair stays put. Verified in-browser (Chrome MCP) at 1470×746: outer pair tops = 616, center pair = 704/710 (~90px stagger), and screenshot confirms the staggered look. Note: center images peek a bit less now (expected — user chose "keep outer low, drop center").

### 2026-06-22 — Steps timeline: stop the track line showing through unfilled dots (requested)

**`src/app/globals.css` + `src/app/HowItWorks.tsx`** — the faded Cassis track between dots stays; the issue was that an *unfilled* dot's fill is translucent (`rgba(255,91,34,0.25)`), so the track line behind it showed THROUGH the dot. Fix layers the dot as `line → opaque Lemon → coloured face`:
- `.kluppi-step-dot` now has an opaque `background-color: var(--bg)` (Lemon), so the dot itself sits on the line and the track can't show through.
- The coloured face moved to a `.kluppi-step-dot::after` (inset 0, circle) whose `background-color` reads a new `--dot-fill` custom property.
- `HowItWorks.tsx` now ramps `--dot-fill` (via `setProperty`) instead of the dot's `backgroundColor`; the scale transform is unchanged.

Net: the dot keeps its faded look + orange ramp, but the translucent face composites over opaque Lemon (not over the line), so the line is masked exactly at each dot and stays visible between them. (Earlier iteration used a `box-shadow` backing — never committed — replaced by this layering, which matches "opaque Lemon between the line and the dot.")

Typecheck (`tsc --noEmit`) passes; comment markers balance (182/182).

### 2026-06-22 — CTA button hover: lift + soft Cassis shadow (requested)

**`src/app/globals.css`** — reworked the `.kluppi-hero-cta` hover so the orange (Dare Devil) fill no longer fades. Every CTA on the page shares this class — hero, pain-points, benefits (×2), steps, and the signup submit (`kluppi-hero-cta kluppi-signup-cta`) — so this single rule updates all six.
- transition: `opacity 0.15s, transform 0.15s` → `transform 0.2s, box-shadow 0.2s`.
- `:hover` was `opacity: 0.92; transform: translateY(-1px)` → now `transform: translateY(-2px); box-shadow: 0 10px 24px rgba(53,30,40,0.3)` (Cassis, kept fill solid).
- `:active` now settles: `translateY(0)` + smaller Cassis shadow `0 4px 12px rgba(53,30,40,0.22)`.
- Added a `prefers-reduced-motion: reduce` guard that drops the lift (keeps the shadow). I'd flagged this in the proposal; say the word if you'd rather not gate it.

Typecheck (`tsc --noEmit`) passes; comment markers balance (181/181).

### 2026-06-22 — "Kluppi este pentru tine dacă…" real photos (requested)

**`public/`** — added `Reasons1.jpg`–`Reasons4.jpg` (from `~/Downloads/KP Reasons/`).

**`src/app/page.tsx`** — the reasons grid's 4 image cells now point to the local photos (were Unsplash CDN placeholders + Hero8):
- i1 `lee-campbell` → `/Reasons1.jpg` (laptop / relaxed, pairs with "Îți place să cumperi, nu să fii influențat")
- i2 `mk-2` → `/Reasons2.jpg` (shrug, pairs with "Știi deja toate trucurile de marketing")
- i3 `ales-nesetril` → `/Reasons3.jpg` (necklace, pairs with "Nu vrei motive să cumperi mai mult")
- i4 `/Hero8.jpg` → `/Reasons4.jpg` (watch, pairs with "Preferi să alegi tu momentul potrivit")

`alt=""` kept (decorative — the adjacent cards carry the meaning). The hero's own `/Hero8.jpg` (is-image-6) is untouched. Typecheck (`tsc --noEmit`) passes.

**Flag:** the files are heavy (1.5M / 864K / 990K / 896K ≈ 4.2MB total) — worth resizing/compressing before launch (the hero images are ~300–420KB each for comparison). Say the word and I'll optimize them.

### 2026-06-22 — Steps line fill orange + benefit cards wrap responsively (requested)

**`src/app/globals.css`**
- **Steps line fill → Dare Devil.** `.kluppi-steps-line-fill` background `#351E28` (Cassis) → `var(--accent)`, so the line goes orange as it fills with scroll (matching the dots). The unfilled track stays faded Cassis.
- **Benefit cards responsive reflow.** Replaced the `≤991px → single column` rule with a flex-wrap reflow: `.kluppi-bcards { flex-wrap: wrap }` + `.kluppi-bcard { flex: 1 1 14rem; min-width: 14rem; min-height: 0 }`. As the screen narrows below the desktop 4-up scroll-spread, the cards now go **3-in-a-row + 1 full-width → 2×2 → single column** (the lone wrapped card grows to fill its row). Desktop (>991px) keeps the single-row scroll-spread unchanged; the JS still clears the transform ≤991px so the cards sit in their natural wrapped positions.

Typecheck (`tsc --noEmit`) passes; CSS balanced.

### 2026-06-22 — Steps dots: absolute positioning (real fix) + Arctic surprise card (requested)

**Steps dots (`src/app/globals.css`).** The grid `align-items: start` + dot `margin-top` was landing the dots at *inconsistent* offsets across the varied card heights (desktop screenshot: some dots aligned, some sat high). Replaced the grid-based dot positioning with **absolute positioning** so every dot is pinned to a fixed offset from its step's top — i.e. always level with the card's "Pasul 0X" row.
- `.kluppi-step`: `grid-template-columns: 1fr auto 1fr` → `1fr 1.125rem 1fr` (fixed centre col = dot width, so cards don't shift); added `position: relative`; dropped `align-items: start` and the `.kluppi-step-dot { grid-column: 2 }` rule.
- `.kluppi-step-dot`: now `position: absolute; top: 1.75rem; left: var(--line-x); margin-left: -0.5625rem` (centres on the line via margin, NOT a transform — the JS owns `transform: scale()`). `top` is the single tunable knob for both desktop and mobile.
- Mobile: card → `grid-column: 2` (col 1 reserves the line lane); the absolute dot rides `--line-x: 1.25rem`. The JS line still measures dot centres via `getBoundingClientRect`, so it follows.

**Arctic surprise card.** Added `--arctic: #AEE6ED` to `:root`; `.kluppi-band-sub` (the "Te alături acum? Primești o surpriză specială la lansare." card) background `var(--surprise)` (Royal) → `var(--arctic)`.

Typecheck (`tsc --noEmit`) passes; CSS balanced.

### 2026-06-22 — Steps dots (mobile) + pain-close heading size (requested)

**`src/app/globals.css`**
- **Steps dots on mobile.** The ≤767px rule still pinned `.kluppi-step-dot { margin-top: 0.5rem }`, sitting the dot ~1.25rem above the card's "Pasul 0X" row (the screenshot was the mobile layout — line left, cards right). Dropped that override so mobile uses the base `1.75rem` and the dot lines up with the card top, same as desktop.
- **Pain-close headings.** "Nu ți s-a întâmplat doar ție." / "Noi ne-am săturat de toate astea." (`.kluppi-painpoints-h2`) were rendering at the full `--fs-h2` clamp (up to 3.25rem). Set to **2rem desktop / 1.5rem ≤767px** to match the intro band title ("Coduri dedicate · …"). (Reverts the spec §7.1 full-H2 sizing for these two; colour stays Cassis.)

Typecheck (`tsc --noEmit`) passes.

### 2026-06-22 — Design-spec follow-up fixes (requested)

Five corrections after reviewing the spec pass:

**`src/app/globals.css`**
1. **H1 restored to pre-spec sizing.** `.kluppi-hero-h1` font-size back to `clamp(2rem, 7.52vw + 0.24rem, 4.9rem)`; removed the spec's `max-width: 18ch` + `line-height: 1.03`. Also removed the `.kluppi-hero .text-align-center { max-width: 50rem }` column cap. Those two caps together had wrapped the headline to ~4 lines on desktop.
2. **Steps dots top-aligned.** `.kluppi-step` `align-items: center` → `start`; `.kluppi-step-dot` gets `margin-top: 1.75rem` so it lines up with the card's top row ("Pasul 0X"). The JS line re-measures dot centres, so the track follows. (margin-top is tunable.)
3. **"Pasul 0X" → Dare Devil.** `.kluppi-step-label` color `var(--text)` → `var(--accent)` (reverted the spec's Cassis recolour). Weight stays 300/uppercase/.12em per spec — say the word if you want the old bold 600 back too.
4. **Signup heading on one line.** Removed the spec's `.kluppi-signup-section .container-large { max-width: 46rem }` cap (it had wrapped "Fii printre primii care află când lansăm."). Signup now uses the standard 75rem; form stays 30rem. (One line on standard desktop; may wrap on a <~1200px laptop — flag if so and I'll widen it or trim the size.)

**`src/app/BenefitsCards.tsx`**
5. First benefit card title "Mai multă încredere la checkout" → **"Încredere la checkout"**.

CSS integrity verified (braces 181/181, comments 174/174). Typecheck (`tsc --noEmit`) passes. Still not backed up — pending your review of this + the spec pass.

### 2026-06-21 — Apply the locked Kluppi design spec (tokens + type + color + spacing) (requested)

Applied the "Claude Design" locked spec to **production** (`globals.css` only — no markup change). Per the user's call: full token/type/color/spacing/card system, **but keep the signature interactions** (benefits scroll-spread, reasons photo-grid, hero parallax), and **flag** (don't auto-revert) the 15rem intro-band top.

**`src/app/globals.css`**
- **Tokens (§1):** added a `:root` block — colors (`--bg/--text/--accent/--link-hover/--surprise/--card/--hairline/--shadow-card`), fonts (`--font-display/--font-body`), sizes (`--fs-display/-h2/-h3/-lead/-body/-small/-caption`), radii (`--radius-card/-pill`), and the shared `--gutter`. Swept existing rules onto these tokens (font sizes, card shadow, 6px/100px radii, `#FFFFFF` card surfaces).
- **Global (§0):** `.body` now sets `color: var(--text)`; added `h1,h2,h3 { text-wrap: balance }`, `p { text-wrap: pretty }`, and `::selection` (accent bg / white).
- **Type scale (§3):** H1 → `--fs-display` (clamp 2.5–4.5), lh 1.03, `max-width:18ch`. All section H2 → `--fs-h2` (clamp 2–3.25). H3 card titles (bcard/benefit/step) → `--fs-h3` 1.5rem, lh 1.15. Hero subhead → 1.4rem/400, max-width 42rem. Intro/standalone body (pain-close, signup-text) → `--fs-body` 1.25rem, lh 1.55. Eyebrow + "Pasul" label → `--fs-caption` .85rem, ls .12em. FAQ question → 1.25rem/500. CTA microcopy → 1rem. Footer legal → .85rem.
- **Color (§6/§7):** hyperlink hover → Electric `--link-hover` (footer social + legal + nav menu items; were Dare Devil). Intro sub-line restyled as the **surprise card** (`--surprise` #DBB8FF bg, Cassis text, padding 1.5rem 2.25rem). pain-close H2s now H2-sized + Cassis (was fixed 2rem). Buttons: `--accent` fill, padding 1.05rem 2.2rem, hover opacity .92, flat 1.25rem (dropped the desktop bump).
- **Spacing (§4) / widths (§5):** standardized the horizontal gutter by overriding the template utilities globally — `.padding-global` → `var(--gutter)`, `.section-padding-large` → `clamp(4rem,8vw,7rem)`, `.container-large` → 75rem (signup → 46rem). Hand-built sections (painpoints/steps/faq/banner/footer) → `clamp(4rem,8vw,7rem) var(--gutter)` (+ footer `clamp(3,6vw,4.5)…2.5rem`); removed their now-redundant ≤767 padding overrides. Hero content padding → `clamp(2.5,5vw,4) / clamp(4,8vw,7)`, hero copy column capped 50rem.
- **Components (§6):** reasons cards min-height 14rem; benefit-row gap 1.25rem; carousel quote card max-width 42rem; signup inputs min-height 3rem / padding .6rem 1rem.

**Deliberate divergences (flagged):**
1. **Intro band top kept at 15rem** (spec says clamp 3–6rem) — per the user's earlier explicit request; sides now use the gutter.
2. **Benefit scroll-spread cards keep `flex:1 1 0` (equal-shrink), not the spec's `flex:1 1 14rem`** — the 14rem wrapping basis is for a wrapping layout; the single-row spread needs equal cards. Visual tokens (padding/gap/shadow/type) still applied.
3. Reasons keep the 3×4 photo-grid (not the spec's auto-fit cards); hero keeps the parallax columns.

**Notable visual shifts to eyeball:** pain-close headings now larger; "Pasul 0X" labels now Cassis Light (were Dare-Devil bold); intro sub is a lavender card; link hovers are Electric blue; benefits/reasons/signup are narrower (105rem→75rem/46rem) and side gutters are tighter on wide screens (5%→≤2rem).

CSS integrity verified (braces 183/183, comments 173/173, no stray `*/`, no leftover `5%`/literal clamps/shadows). Typecheck (`tsc --noEmit`) passes. Not backed up — pending your visual review.

### 2026-06-21 — Intro band: top padding 15rem (requested)

**`src/app/globals.css`**
- `.kluppi-band` `padding: 7.5rem 5%` → `padding: 15rem 5% 7.5rem` (top 15rem, sides 5%, bottom stays 7.5rem).
- Left the `≤767px` override (`padding: 5.25rem 5%`) untouched — mobile top/bottom stay 5.25rem as before. Flag if you also want the mobile top bumped.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-21 — Benefits cards: swap 3 icons (requested)

**`src/app/BenefitsCards.tsx`**
- "Beneficii noi, în fiecare lună" `Gift` → `Calendar`; "Oferte relevante pentru tine" `Target` → `UserStar`; "Acces gratuit în club" `Ticket` → `Gift`. "Mai multă încredere la checkout" keeps `ShieldCheck` (not in the request).
- Import line now `ShieldCheck, Calendar, UserStar, Gift`; dropped the now-unused `Target`/`Ticket`. Confirmed all four are exported by the installed `lucide-react` (1.21.0), incl. the newer `UserStar`. No new dep (lucide-react already installed); strokeWidth 1.5 unchanged.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-21 — Steps line 1px + navbar menu rebuilt (RO items, Cassis 3rem) (requested)

**1. Steps timeline line → 1px (`src/app/globals.css`)**
- `.kluppi-steps-line` `width: 3px` → `1px` (radius `3px` → `1px` to match). JS only sets the track's top/height + the fill height, so the CSS width change is all that's needed; dots/fill colour unchanged.

**2. Navbar full-screen menu rebuilt (`src/app/page.tsx` + `globals.css`)** — also clears the long-standing dead `#about`/`#work` links + English labels (Home/About/Projects/Contact).
- Replaced the 4 old links with 5 RO items: **Înscrie-te în club** → `#contact` (the form section), **Cum funcționează** → `#cum-functioneaza`, **Întrebări frecvente** → `#intrebari-frecvente`, **Devino partener** → JS-assembled `mailto:partners@kluppi.com`, **Contact** → JS-assembled `mailto:hello@kluppi.com`. Each still closes the menu (`setMenuOpen(false)`); all keep the `navbar-link w-nav-link` classes.
- Added section anchors so the in-page links resolve: `id="cum-functioneaza"` on `.kluppi-steps`, `id="intrebari-frecvente"` on `.kluppi-faq` (the form already had `id="contact"`).
- Mailto items reuse the footer's anti-scrape pattern: new `partnersHref` state alongside `contactHref`, both set in the mount effect from parts (`["partners","kluppi.com"].join("@")` / `["hello",…]`) — no contiguous address in HTML or JS; `onClick` fallback for the pre-effect window.
- `globals.css`: `.navbar-menu .navbar-link` gets `font-size: 3rem` (overrides the template's 5rem). Colour was already Cassis `#351E28`; weight left at the template's 600.

Typecheck (`tsc --noEmit`) passes. Verified all three in-page anchors exist, no `#about`/`#work`/EN labels remain, and `partners@kluppi.com` is not contiguous in `src/`.

### 2026-06-21 — Pain-points carousel slide text → Switzer 300 (requested)

**`src/app/globals.css`**
- `.kluppi-carousel-text` (the text on all 4 `.kluppi-carousel-slide` cards) `font-weight: 500` → `300` (Light). Size/colour/alignment unchanged.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-21 — Footer social links → Switzer 300 (requested)

**`src/app/globals.css`**
- `.kluppi-footer-social` (Facebook · Instagram · LinkedIn · Contact) `font-weight: 500` → `300` (Light). All four links share this class, so they change together. Size/colour/hover unchanged.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-21 — Footer: top divider + Contact (anti-scrape mailto) link (requested)

**`src/app/page.tsx`** (footer only)
- Added a second `<div className="kluppi-footer-divider" />` as the first child of `.kluppi-footer-inner` (above the logo) — reuses the existing divider style, so it matches the one between the socials and the legal row.
- Appended a `Contact` link to the socials line (now Facebook · Instagram · LinkedIn · Contact), as a **JS-assembled `mailto:`** (user chose this over a plain one to cut email scraping). A new `contactHref` state is set in a mount `useEffect` to ``mailto:${["hello","kluppi.com"].join("@")}``, so the literal address is in **neither the server-rendered HTML nor a single JS string** — defeats the naive HTML-harvesting bots that do most scraping. `href` is `undefined` on the server / first client render (so no hydration mismatch), then filled after mount; an `onClick` fallback assembles it for the tiny pre-effect window. Tradeoff: the link needs JS to work (consistent with the rest of the page, which already does).

Typecheck (`tsc --noEmit`) passes. Verified the contiguous string `hello@kluppi.com` appears nowhere in `src/`.

### 2026-06-21 — Fix black SplitBanner background (regression from the rename pass)

The tagline banner above the footer (`SplitBanner.tsx`) went black. Cause: the previous rename pass removed `.section-banner-cta` from the old recolour block believing it was a deleted section — but `SplitBanner` still wore that class, and the template defines `.section-banner-cta { background-color: var(--black) }`. With the Lemon override gone, the black showed through.

**`src/app/SplitBanner.tsx`**
- Section class `section-banner-cta kluppi-banner` → `kluppi-banner`. The only thing `.section-banner-cta` still provided was the black bg + `overflow:hidden`, and `.kluppi-banner` already sets `overflow:hidden` — so the template class was a pure artefact.

**`src/app/globals.css`**
- `.kluppi-banner` now sets `background-color: #FFF0BC` (Lemon Sorbet) explicitly, matching every other Kluppi section (instead of relying on a removed override / the body bg).

Typecheck (`tsc --noEmit`) passes. Confirmed no `section-*`/`background-black` template section classes remain in any tsx.

### 2026-06-21 — Rename template section classes → semantic Kluppi names (requested)

Cleaned up the misleading template class names on the 3 repurposed content sections (scope chosen by the user: **these 3 sections only, rename-only** — generic layout utilities `padding-global`/`container-large`/`section-padding-large` and the hero/navbar Webflow scaffolding left untouched). Layout kept pixel-identical.

**`src/app/page.tsx`**
- Benefits ("Ce te așteaptă în Kluppi?"): `section-stats background-black` → `kluppi-benefits` (kept `id="services"`).
- Reasons ("Kluppi este pentru tine dacă…"): `section-stats background-black` → `kluppi-reasons`.
- Signup ("Fii printre primii…"): `section-contact background-black` → `kluppi-signup-section` (kept `id="contact"`).
- The inner `stats-component` wrapper (×2, benefits + reasons) → `kluppi-section-content`.

**`src/app/globals.css`**
- Replaced the old "recolour" block (`.section-about, .section-stats, .section-portfolio, .section-banner-cta, .section-contact …`) with a `.kluppi-benefits, .kluppi-reasons, .kluppi-signup-section` block that sets Lemon Sorbet bg + Cassis text directly (no black to override now). **Dropped the dead sub-rules**: the heading→Dare-Devil rule targeted `.heading-style-*`/`.cta-heading-*`/`.mid-grey-span` and the `.text-colour-grey` rule — none of those classes exist in these sections (headings use `kluppi-*`), and `.section-about/-portfolio/-banner-cta` were deleted sections.
- Preserved the template's `.section-contact` spacing as `.kluppi-signup-section { margin-top: 4rem }` (+ `3rem` ≤479px).
- Added `.kluppi-section-content { display:flex; flex-direction:column; align-items:flex-start }` — the exact behaviour the old `.stats-component` provided (the benefits-row spread relies on it).
- Fixed two now-stale comments that referenced `.section-stats` / `section-about`.

Typecheck (`tsc --noEmit`) passes. Verified no `section-stats`/`background-black`/`stats-component`/`section-contact` class usages remain in tsx/globals (only explanatory comments). webflow.css untouched (its `.background-black`/`.stats-component` rules are now simply unused).

**Flag:** the navbar full-screen menu still has dead `#about`/`#work` anchors + EN labels (Home/About/Projects/Contact), and the hero/navbar still wear Webflow scaffolding classes — both deliberately out of this pass's scope.

### 2026-06-21 — Kill template fonts: default → Switzer 300, drop Manrope/Inter (requested)

Removed the template's default typography artefacts. The page's default body font was the template's **Manrope 400**; switched it to **Switzer 300 (Light)** and stopped loading the unused webfonts.

**`src/app/layout.tsx`**
- Removed the `<link>` that loaded `Inter` + `Manrope` from Google Fonts. **Inter** was never referenced by any selector (pure artefact); **Manrope** was only the template's default/`h1`–`h6`/`.stat-number`/`.navbar-link` font — all of which are either overridden on-page (every heading uses Bricolage; `.navbar-menu .navbar-link` uses Switzer) or unused (`.stat-number`). Bricolage + Switzer loads kept.

**`src/app/globals.css`**
- `.body` now sets `font-family: "Switzer", sans-serif; font-weight: 300` (was just the Lemon background). `.body` (class) outranks the template's `body { font-family: Manrope }` element rule, so this becomes the inherited default.

**Effect:** only text that inherited the default changes — in practice the signup `.form-input` (no font-family of its own) goes Manrope 400 → Switzer 300. All explicitly-styled Kluppi text (Bricolage headings, Switzer body at their set weights) is untouched, as requested. webflow.css left untouched (its dead Manrope refs now fall back to sans-serif but nothing renders bare).

Typecheck (`tsc --noEmit`) passes. (Restart not needed — CSS/markup only; but the removed font `<link>` means a hard refresh is worth it to drop the cached Manrope.)

### 2026-06-21 — Minimalist footer rebuild (requested)

Rebuilt the footer to match the user's reference: centered Kluppi logo, centered social links, a hairline divider, then legal links (left) + copyright (right). Replaced the whole template footer markup + the dead `Home/About/Projects/Contact` nav links (clears the footer's dead `#about`/`#work` anchors).

**`src/app/page.tsx`**
- `socials` array trimmed to the 3 brand channels with real `joinkluppi` URLs (Facebook/Instagram/LinkedIn); dropped X and the now-unused SVG `path`s (footer renders text labels).
- New `<footer className="kluppi-footer">`: centered `/logo.svg` + `.kluppi-footer-socials` (maps `socials`) + `.kluppi-footer-divider` + `.kluppi-footer-bottom` (legal links `Termeni și condiții` / `Politica de confidențialitate` / `Politica de utilizare cookie-uri`, all `href="#"` placeholders, + "© Copyright {year} · Toate drepturile rezervate").

**`src/app/globals.css`**
- Removed the old `.footer-component` recolour rules; added the `.kluppi-footer*` block (Lemon bg, centered logo/socials, Cassis text with Dare Devil hover, legal/copyright Switzer 300; stacks on ≤767px).

Typecheck (`tsc --noEmit`) passes.

**Flags:** legal links are placeholder `#` (no pages yet); copy doc's footer listed "Contact" rather than a cookie policy — went with the reference's set; the **navbar** full-screen menu still has the dead `#about`/`#work` ("About"/"Projects") links + EN labels — separate nav cleanup.

### 2026-06-20 — Benefits cards: title 1.3rem, top-left content; Switzer body → Light 300 (requested)

**`src/app/globals.css`**
- `.kluppi-bcard-title` (benefits card H3) font-size `1.375rem` → `1.3rem`.
- `.kluppi-bcard` `justify-content: space-between` → `flex-start`, so the icon + text sit **top-left** (cards stay equal-height; shorter cards just have space below).
- All Switzer **400 → 300 (Light)**, except the hero body (`.kluppi-hero-body`, kept 400): `.kluppi-benefit-desc`, `.kluppi-bcard-desc`, `.kluppi-step-desc`, `.kluppi-faq-answer`, `.kluppi-signup-text`. (Pain-points conclusion/outro body was already 300.)

Typecheck (`tsc --noEmit`) passes. (Left as-is: `.kluppi-signup-message` status text has no explicit weight — renders at the default 400; flag if it should be 300 too.)

### 2026-06-20 — Benefits section redesign: 1×4 cards that spread on scroll (requested)

Reworked the benefits section ("Ce te așteaptă în Kluppi?", `#services`) per the user's reference: 4 white cards in a single row that **start stacked/bunched on the left and slide into their row positions as you scroll** (and re-stack on the way back up). Icons top-left (replacing numbers), title + description bottom-left, kept verbatim. This **re-diverges** benefits from "Kluppi este pentru tine dacă…", which keeps the `.kluppi-benefit*` 3×4 grid.

**`src/app/BenefitsCards.tsx`** (new client component)
- 4 cards (ShieldCheck/Gift/Target/Ticket + the existing titles/descs). A rAF-throttled scroll handler measures the column step (`offsetLeft` diff, transform-independent) and sets each card `translateX = -(1−progress)·i·(step−PEEK)` so card `i` starts `i·PEEK` from the left and ends at its row slot. `progress` runs 0→1 as the row top scrolls from 0.9→0.35 of the viewport. `z-index = i+1` (later cards on top → each peeks from the left). Disabled (no transform) on ≤991px and for reduced-motion.

**`src/app/page.tsx`**
- Replaced the benefits grid markup (4 text cards + 4 icon cards) with `<BenefitsCards />`; kept the heading + CTA block. Removed the `ShieldCheck/Gift/Target/Ticket` imports (moved into the component; only `ChevronDown` remains for the FAQ).

**`src/app/globals.css`**
- Removed the now-unused `.kluppi-benefit-icon-card` / `.kluppi-benefit-card-icon` rules; added `.kluppi-bcards` (flex row, `flex:1` equal cards) + `.kluppi-bcard*` (white, min-height 22rem, icon top / text bottom via `space-between`, Cassis text). `≤991px` stacks them vertically.

Typecheck (`tsc --noEmit`) passes. (PEEK = 90px and the 0.9→0.35 scroll trigger are easy to tune.)

### 2026-06-20 — Signup: heading/text full width, form stays narrow (requested)

**`src/app/globals.css`**
- Removed `max-width: 30rem` from `.kluppi-signup` and `max-width: 26rem` from `.kluppi-signup-text`, so the heading + text now span the full container width.
- Moved the width constraint onto `.kluppi-signup-form` (`max-width: 30rem; margin-inline: auto`) so the input fields stay a tidy width.

Typecheck passes.

### 2026-06-20 — Signup heading/text sizes (requested)

**`src/app/globals.css`**
- `.kluppi-signup-heading` font-size `clamp(1.75rem, 4vw, 2.75rem)` → `clamp(2rem, 5vw, 3.5rem)` (same as the other section H2s; 3.5rem on desktop).
- `.kluppi-signup-text` font-size `1.125rem` → `1.3rem`.

Typecheck passes.

### 2026-06-20 — Signup form rebuild (centered) + footer trim (requested)

**1. Signup form (`section-contact`, #8).** Replaced the English "Join the waitlist" placeholder with the real RO form, all centered in a `.kluppi-signup` column:
- H2 "Fii printre primii care află când lansăm." (Dare Devil, centered) + text "Rezervă-ți gratuit locul în Kluppi, iar noi îți spunem când vine ziua cea mare." (Cassis, centered).
- **Two stacked fields**: Prenume (`type=text`, placeholder "Introdu prenumele") + Adresă de e-mail (placeholder "Introdu adresa de e-mail"), both `.form-input` with centered text; new `firstName` state.
- CTA = full-width `.kluppi-hero-cta` "Rezervă-ți locul în club" (submit). `handleSubmit` now sends `{ firstName, email }` and the status/loading messages are Romanian.
- Removed the old `.waitlist-*` row markup + the `ButtonArrow` SVG component (it was only used here — now deleted; `.waitlist-*` CSS left in place, now unused).
- **`globals.css`**: added `.kluppi-signup*` (centered column, heading/text, stacked inputs, full-width CTA, success/error message colors).

**2. CTAs → form.** Verified: the 5 section CTAs (hero, pain-points, benefits, steps, "pentru tine dacă") already use `href="#contact"` → the form section (`id="contact"`); the form's own submit is the excluded "very last" CTA. No change needed.

**3. Footer trim (`page.tsx`).** Removed the `footer-details-wrapper` (Address + Contact/email block) and the "Branding expert and specialist." credit line. Kept the logo, the menu links + socials, and the "© {year} Kluppi." line.

Typecheck (`tsc --noEmit`) passes. (Still pending: footer nav still has dead `#about`/`#work` links; the form remains a placeholder posting to `/api/subscribe` until the email-tool embed.)

### 2026-06-20 — Fix FAQ collapse + footer logo swap / remove footer image (requested)

**FAQ answers were staying open.** The `grid-template-rows: 0fr` collapse trick wasn't collapsing (matches the known Safari `0fr` quirk; couldn't browser-verify locally — the preview dev server wouldn't stay up). Replaced it with a **JS-measured pixel height** that animates reliably everywhere.
- **`src/app/page.tsx`**: added `answerRefs` (per-answer `<p>` refs) + a resize listener (`remeasureFaqs`) that re-renders so open answers re-measure on viewport change. The wrap now gets `style={{ height: open ? answerRefs.current[i]?.scrollHeight ?? 0 : 0 }}`.
- **`src/app/globals.css`**: `.kluppi-faq-answer-wrap` → `height: 0; overflow: hidden; transition: height 0.3s` (dropped the grid-rows rules); `.kluppi-faq-answer` keeps its padding/type.

**Footer logo + image (page.tsx):**
- Removed the large `footer-bottom-logo` `<img>` (the Profile X footer SVG).
- Footer brand logo `src={LOGO}` → `src="/logo.svg"` (the Kluppi Dare Devil logo, `alt="Kluppi"`).
- Removed the now-unused `LOGO` constant (the Profile X light SVG URL) — navbar already used `/logo.svg`.

Typecheck (`tsc --noEmit`) passes. (Footer still has the "Branding expert and specialist." credit line + greyed text from the template — pending the footer cleanup #9.)

### 2026-06-20 — Delete About, move/animate tagline banner, animate FAQ, page → Lemon (requested)

Four changes in one pass.

**1. Deleted the "A passionate designer…" section** (`section-about` / `id="about"`). `ButtonArrow` still used by the contact form, so kept. (Dead nav/footer `#about` links now join the `#work` ones — flagged.)

**2. Tagline banner moved below the form + restyled + animated.**
- New **`src/app/SplitBanner.tsx`** (client component): renders `<section className="section-banner-cta kluppi-banner">` with two lines and a scroll-driven transform — the lines start pulled toward the centre and spread to the edges (line 1 left, line 2 right) as the section scrolls up. rAF-throttled; respects reduced-motion.
- **`page.tsx`**: removed the old `section-banner-cta` (was between About and FAQ) and rendered `<SplitBanner />` **after the contact section**, before the footer. Imported it.
- **`globals.css`** `.kluppi-banner*`: line 1 "Cumpără ce voiai oricum." = Switzer 300, Cassis, 5rem, sentence case, left; line 2 "Doar mai smart." = Bricolage 800, Dare Devil, 7rem, sentence case, right. `overflow:hidden` on the section to clip during the spread; responsive sizes at ≤991/≤767.

**3. FAQ animation.** Converted the native `<details>/<summary>` to a JS-controlled accordion (state `openFaqs[]` + `toggleFaq`, `<button aria-expanded>` + answer wrapper). Smooth open/close via the **grid-template-rows 0fr→1fr** trick (`.kluppi-faq-answer-wrap`, 0.3s) — content stays rendered so both directions animate. Chevron now keys off `.is-open`. (Recommendation chosen for reliable cross-browser animation; native details can't transition its show/hide.)

**4. Page background → Lemon Sorbet, no black.**
- `.body { background-color: #FFF0BC }` — overrides the template's `.body { background: var(--black) }` (needed the **class** selector; a bare `body` rule is out-ranked by `.body`).
- Footer recoloured: `.footer-component` → Lemon bg + Cassis text + faint Cassis top border + divider; its greys/links/credit → Cassis. (All `.background-black` sections were already recoloured to Lemon.)

Typecheck (`tsc --noEmit`) passes.

**Flags:** (a) the contact section is still the English placeholder (#8), and its "Notify me" button is the template's dark-grey (`var(--dark-grey)`) — small element, left for the #8 form pass; (b) the footer's two logos are the white Profile X SVGs → invisible on Lemon, pending the footer cleanup (#9); (c) dead nav/footer links now include `#about` (+ existing `#work`).

### 2026-06-20 — FAQ section ("Întrebări frecvente") — new native accordion (requested)

Section #7 — a new, clean, centered FAQ accordion built on native `<details>/<summary>` (no JS). 8 Q&As, exact RO copy from `Teaser Landing Page Copy.docx`. H2 is "Întrebări frecvente" (not "FAQ"), per the copy. Inserted just before the contact/form section.

**`src/app/page.tsx`**
- Added a module-level `faqs` array (8 `{ q, a }`) and imported `ChevronDown`.
- New `<section className="kluppi-faq">`: centered H2 + a `.kluppi-faq-list` mapping `faqs` to `<details className="kluppi-faq-item">` → `<summary className="kluppi-faq-question">{q}<ChevronDown/></summary>` + `<p className="kluppi-faq-answer">{a}</p>`. All start collapsed.

**`src/app/globals.css`** (appended `.kluppi-faq*`)
- Lemon Sorbet section, centered Bricolage/Dare Devil heading (clamp size, matching the others), max-width 46rem column.
- Hairline Cassis dividers between items; question Switzer 600 Cassis with a Dare Devil chevron that rotates 180° on `[open]`; answer Switzer 400 Cassis. Native marker hidden (`list-style:none` + `::-webkit-details-marker`).

NOTE/flag: placed before `section-contact`, so it currently sits **after the two leftover template sections** still on the page — `.section-about` ("A passionate designer…") and `.section-banner-cta` ("Showcasing Creative Excellence…"). Those are slated for removal/repurposing and will move the FAQ into its final position.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — "Kluppi este pentru tine dacă…" adopts the benefits 3×4 structure (image cells) (requested)

Made the "pentru tine dacă" grid match the benefits grid ("Ce te așteaptă în Kluppi?") — same white cards, same 3×4 arrangement, same text styles — but with **image placeholders instead of icon cards**. Since both grids now share the same structure, the redesign was **promoted from the `#services` scope onto the base `.kluppi-benefits-*` classes** (no more divergence), and the benefits-only icon-card styling was un-scoped (it's keyed off markup classes that only the benefits grid uses).

**`src/app/globals.css`**
- Base `.kluppi-benefits-grid`: 3×3 → **3×4** (`i1 b1 b1 / b2 b2 i2 / i3 b3 b3 / b4 b4 i4`); added base `.kluppi-benefit-img--i4 { grid-area: i4 }`.
- Base `.kluppi-benefit` → white; `.kluppi-benefit-title/-desc` → Cassis. Removed the old `.kluppi-benefit--b1 { space-between }` + the now-dead `.kluppi-benefit-icon` rule (no inline icons anywhere now).
- Base `≤991px` collapse resets i4 too. Deleted the whole `#services` override block (everything is base now); kept `.kluppi-benefit-icon-card` / `.kluppi-benefit-card-icon` as plain (un-scoped) classes.

**`src/app/page.tsx`** ("pentru tine dacă" grid)
- Removed the b1 inline `ShieldCheck` icon; reordered children to `b1, i1, b2, i2, b3, i3, b4, i4`; **added a 4th image** `i4` = `/Hero8.jpg` (placeholder). Images now lee-campbell / mk-2 / ales-nesetril / Hero8 (all placeholders). `sizes` tuned to ~31vw.
- Benefits grid (#services) is visually unchanged — it just gets its layout/colours from the base classes now instead of the `#services` block; still uses icon cards.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — Steps timeline: line thinner + Cassis (dots stay Dare Devil) (requested)

**`src/app/globals.css`**
- `.kluppi-steps-line` (track): width `5px` → `3px` (radius to match); still a faded Cassis track.
- `.kluppi-steps-line-fill`: Dare Devil `#FF5B22` → Cassis `#351E28`, so the scroll-fill recolours the line in Cassis. Dots remain Dare Devil (now the only Dare Devil element in the timeline) — they still carry the progress read.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — Steps timeline: cards → white with Cassis text (requested)

**`src/app/globals.css`**
- `.kluppi-step-card` background Cassis `#351E28` → white `#FFFFFF`.
- `.kluppi-step-title` / `.kluppi-step-desc` color Lemon `#FFF0BC` → Cassis `#351E28`.
- `.kluppi-step-label` ("PASUL 0X") kept Dare Devil as the accent (matches the benefits cards' Dare Devil accent); line/dots unchanged.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — Removed the portfolio section ("Showcasing my Creative Design Work") (requested)

**`src/app/page.tsx`**
- Deleted the entire `<section className="section-portfolio" id="work">` (the heading "Showcasing my Creative Design Work", the 4 portfolio cards + "View all" button). It was leftover template, not part of the teaser plan.
- `ButtonArrow` is still used by the About and Contact sections, so the component is kept.
- NOTE/flag: two nav links still point to the now-removed `#work` anchor — the navbar "Projects" link and the footer "Projects" link. Left untouched pending the user's call (the nav/footer labels are still slated for a later cleanup pass).

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — Benefits section: photo cells → icon cards (requested)

Replaced the 4 image cells in the benefits grid (`#services`) with white **icon cards** — one centred representative icon each (4.5rem) — so the rows shrink to the text-card height instead of the old 14rem image floor.

**`src/app/page.tsx`**
- Imported `Gift, Target, Ticket` (alongside `ShieldCheck`) from lucide-react.
- Each `.kluppi-benefit-img--iN` cell is now `<div className="kluppi-benefit-img--iN kluppi-benefit-icon-card">` with a single `.kluppi-benefit-card-icon` (no `kluppi-benefit-img` class, so no image styling/min-height). Icons by paired benefit: i1 `ShieldCheck` (încredere), i2 `Gift` (beneficii noi), i3 `Target` (oferte relevante), i4 `Ticket` (acces gratuit).
- Removed the inline `ShieldCheck` from card **b1** (now redundant with the icon cards) — the shield concept moved to the i1 icon card. b1 is otherwise unchanged.

**`src/app/globals.css`** (`#services` block)
- Added `#services .kluppi-benefit-icon-card` (white, rounded, centred flex, shadow) + `#services .kluppi-benefit-card-icon { width/height: 4.5rem; color: Dare Devil }`.
- `#services .kluppi-benefit--b1 { justify-content: flex-end }` so b1 bottom-aligns like the others (the global `--b1 { space-between }` is kept for the duplicated "pentru tine dacă" b1, which still has its icon).

Icon choices are my picks (easy to swap). Old benefit images (lee-campbell/ales-nesetril/mk-2/Hero8) are no longer referenced here; the first three are still used by "pentru tine dacă". Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — Benefits section: grid redesign to 3×4 + white cards (requested)

Total redesign of the benefits grid only (`#services` / "Ce te așteaptă în Kluppi?"). New 3-col × 4-row layout where each card spans 2 cells with an image alongside, alternating sides:
`i1 b1 b1` / `b2 b2 i2` / `i3 b3 b3` / `b4 b4 i4`. **Scoped to `#services`** so the duplicated "Kluppi este pentru tine dacă…" grid (shares the classes, has no id) is untouched — confirmed with the user.

**`src/app/page.tsx`** (benefits grid markup)
- Reordered the grid children to `b1, i1, b2, i2, b3, i3, b4, i4` (card-then-image, gives a clean alternating stack on mobile) and **added a 4th image `i4`** = `/Hero8.jpg` (placeholder — flagged). Copy, the b1 ShieldCheck icon, and all classes unchanged. Tweaked image `sizes` to ~31vw (1 of 3 cols).

**`src/app/globals.css`** (new `#services`-scoped block; base `.kluppi-benefits-*` rules left intact for the duplicate)
- `#services .kluppi-benefits-grid`: 4 rows + the new `grid-template-areas`; `#services .kluppi-benefit-img--i4 { grid-area: i4 }`.
- `#services .kluppi-benefit` → white; `#services .kluppi-benefit-title/-desc` → Cassis (overrides the shared Cassis-card/Lemon-text).
- `≤991px`: `#services` areas → none + i4 reset (base media rule still gives the single column + b1–b4/i1–i3 resets).

Card text is still bottom-left (b1 icon top via `space-between`) — unchanged from before; flagged in case you want it re-centered now that the cards are uniform.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — Pain-points: conclusion/outro headings → H3 + Cassis (requested)

**`src/app/page.tsx`**
- "Nu ți s-a întâmplat doar ție." and "Noi ne-am săturat de toate astea." changed from `<h2>` to `<h3>` (class `kluppi-painpoints-h2` kept as the styling hook).

**`src/app/globals.css`**
- `.kluppi-painpoints-h2`: added `color: #351E28` (Cassis), overriding the shared Dare Devil. Size (2rem) / weight (700) unchanged; main "De câte ori ai…" heading stays Dare Devil.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — Pain-points carousel: 5s autoplay loop, pauses on arrow hover (requested)

**`src/app/PainPointsCarousel.tsx`**
- Added a `paused` state + a `useEffect` autoplay: a 5s `setTimeout` advances to the next slide, looping with `(i + 1) % count`. It re-arms on every `index`/`paused` change, so manual arrow clicks also reset the 5s timer.
- The `.kluppi-carousel-arrows` row gets `onMouseEnter`/`onMouseLeave` → sets `paused`, which clears the pending timer while the cursor is over the arrows, and resumes on leave.
- Manual arrows left as-is (still disabled at the first/last slide). NOTE/flag: the autoplay loops past the last slide while the next arrow shows disabled there — left the arrow behaviour unchanged pending the user's call on whether to make the arrows wrap too.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — Pain-points: new bg image + type tweaks (requested)

**`public/`**
- Added `PainPoints2.jpg` (from `~/Downloads/`) — the new carousel band background.

**`src/app/globals.css`**
1. `.kluppi-carousel` background `url("/PainPoints.jpg")` → `url("/PainPoints2.jpg")`. (Old `PainPoints.jpg` left in place, now unused.)
2. `.kluppi-painpoints-h2` (the two cell headings "Nu ți s-a…" / "Noi ne-am săturat…"): `font-size: 2rem` fixed, overriding the shared `clamp(2rem,5vw,3.5rem)` (weight 700 unchanged; the main "De câte ori ai…" heading keeps the clamp).
3. Conclusion/outro body paragraphs: `margin-top` 1.25rem → 1rem; `font-family: Switzer`; `font-size: 1.3rem`; `font-weight: 300` (Light).
4. `.kluppi-carousel-text`: `font-size` clamp → `1.3rem`; `.kluppi-carousel-card` now `display:flex; flex-direction:column; justify-content:center` so the card text is vertically centered (cards are already equal-height). Mobile `≤767px` keeps its `1.125rem` carousel-text override (flagged).

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — Pain-points: move closing copy + CTA into the grid as a 4th row (requested)

Restructured the bottom of the "De câte ori ai…" section: removed the separate centered `.kluppi-painpoints-cta-block` and folded its copy + CTA into the diagonal grid (now 2×**4**).

**`src/app/page.tsx`**
- `.kluppi-painpoints-conclusion` is now a div (was an `<h2>`): holds the H2 "Nu ți s-a întâmplat doar ție." **plus** the paragraph "A devenit din ce în ce mai rară…", left-aligned, in the same cell (col 2 / row 3).
- New `.kluppi-painpoints-outro` cell (col 1 / **row 4**): H2 "Noi ne-am săturat de toate astea." + the left-aligned remainder "Și am creat Kluppi: …" + a `.kluppi-painpoints-cta` group (CTA "Rezervă-ți locul în club" + microcopy "Rapid, doar cu nume și e-mail."). The right cell of row 4 is left empty.
- The old two-paragraph sentence was split: "Noi ne-am săturat de toate astea." → H2; the rest → body.

**`src/app/globals.css`**
- `.kluppi-painpoints-inner` grid rows `auto auto auto` → `auto auto auto auto`.
- Heading font rule now targets `.kluppi-painpoints-heading, .kluppi-painpoints-h2` (the inner H2s); added `.kluppi-painpoints-outro { grid-column: 1/2; grid-row: 4 }`.
- Removed `.kluppi-painpoints-cta-block` rules; added left-aligned body spacing for the conclusion/outro cells and `.kluppi-painpoints-cta { display: inline-block; text-align: center }` so the microcopy stays centered under the button while the group sits left in the cell.
- `≤991px` collapse now also spans `.kluppi-painpoints-outro` full-width.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — "Kluppi este pentru tine dacă…" — duplicated benefits grid (requested)

Section #6. Per the user's revised plan (no longer the `section-about` 2×2 idea): **duplicated the benefits `section-stats` block** and placed the copy under `.kluppi-steps`. Same 3×3 layout/classes; only the copy changed. Copy is the exact RO from `Teaser Landing Page Copy.docx` (incl. the curly quotes “de neratat”).

**`src/app/page.tsx`**
- Inserted a second `<section className="section-stats background-black">` between the steps section and `.section-about`. **No `id`** (the original keeps `id="services"`; avoided a duplicate id).
- Reuses every `.kluppi-benefits-*` / `.kluppi-benefit*` class (identical layout), so **no CSS change**. Mapped the 4 items b1–b4 in reading order: "Îți place să cumperi, nu să fii influențat" / "Știi deja toate trucurile de marketing" / "Nu vrei motive să cumperi mai mult" / "Preferi să alegi tu momentul potrivit". Heading "Kluppi este pentru tine dacă…", CTA microcopy "Surpriză specială la lansare.".
- Left as-is from the duplicate (flagged to user): the `ShieldCheck` icon still sits on card b1 (was specific to "încredere la checkout"), and the 3 images are the same Unsplash placeholders as the benefits section.

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — Steps timeline: fix invisible line + dead animation (bug fix, requested)

The line wasn't rendering and nothing animated. Root cause: positions were measured with `offsetTop`, but the step rows carry a CSS `transform` (from the `data-reveal` entrance), which makes `offsetTop` resolve against each step instead of the whole timeline — so every dot reported ~the same offset → a ~1px (invisible) track and all dots flipping together instead of in sequence. (Confirmed by the symptom: dots were getting coloured but uniformly, i.e. the scroll handler *was* running.)

**`src/app/HowItWorks.tsx`**
- `render()` now measures dot centres + track span with `getBoundingClientRect` relative to the timeline (transform-proof) instead of `offsetTop`. Fill % and each dot's ramp use the same coordinate space, so the line fills and dots brighten in order as you scroll.

**`src/app/globals.css`**
- `.kluppi-steps-line`: added `top: 0; bottom: 0;` as a visible fallback so the track shows even if the JS measurement ever bails (JS still overrides with the precise first→last-dot span).

Typecheck passes. (Verification note: tried to drive the running dev server via the preview tool but it couldn't attach cleanly — nvm's node wasn't on the spawned shell's PATH and port 3000 was taken; relied on the screenshot's diagnostic signature instead.)

### 2026-06-20 — Steps timeline: more visible line + scroll-progress recolour (requested)

**`src/app/globals.css`**
- `.kluppi-steps-line` (track): width `3px` → `5px`; colour faded Dare Devil `rgba(255,91,34,0.2)` → **Cassis-tint `rgba(53,30,40,0.22)`** so the unfilled line is clearly visible and the Dare Devil fill reads as progress. Fill radius bumped to match.
- `.kluppi-step-dot`: removed the binary `.is-active` rule + its CSS transition (the dot colour/scale is now driven per-frame by JS); base background set to `rgba(255,91,34,0.25)`.

**`src/app/HowItWorks.tsx`**
- Dots now ramp **smoothly** instead of snapping: each dot interpolates its background `rgba` alpha `0.25 → 1` and scales `1 → 1.15` over a 160px window as the scroll "scan line" approaches and reaches it (mirrors the fractional-opacity gradient in the user's reference snippet).

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — "Cum funcționează?" steps timeline (new section, requested)

Section #5 of the teaser build — a brand-new section (no template equivalent), inspired by a reference insurance "Secure Your Policy" stepper the user shared. Adapted from the reference's 3-card zig-zag to a **5-step alternating timeline** with a **scroll-filled** centre line + dots that brighten as you scroll (user chose animated; cards Cassis / copy Lemon). Inserted between the benefits section (`section-stats`) and `.section-about`, per the section plan order. Copy is the exact RO from `Teaser Landing Page Copy.docx`.

**`src/app/HowItWorks.tsx`** (new client component)
- Renders the 5 steps (Pasul 01–05) alternating left/right of a centre line. A scroll handler (rAF-throttled, like the hero parallax) sets the line track to span first→last dot centre, grows a Dare Devil fill as a "scan line" (60% down the viewport) descends, and toggles `.is-active` on each dot as the fill reaches it. Respects `prefers-reduced-motion` (fills fully, no motion). Steps use the existing `data-reveal` entrance with a per-step stagger.

**`src/app/page.tsx`**
- Imported `HowItWorks`; added `<section className="kluppi-steps">` (between benefits and About): centered H2 "Cum funcționează?", `<HowItWorks />`, and a CTA block ("Rezervă-ți locul în club" + microcopy "În mai puțin de un minut.", reusing `.kluppi-hero-cta` / `.kluppi-hero-trust`).

**`src/app/globals.css`** (appended a scoped `.kluppi-steps*` block)
- Section Lemon Sorbet, centered Bricolage/Dare Devil heading. Timeline = flex column of step rows; absolute line track (`--line-x: 50%`) with a Dare Devil fill. Each step a 3-col grid (`1fr auto 1fr`): card left (odd) / right (even), dot in the centre column. Dots: faded Dare Devil → solid + slight scale when `.is-active`, Lemon ring. Cards Cassis with Dare Devil "Pasul 0X" label + Lemon title/desc.
- `≤767px`: line moves to the left (`--line-x: 1.25rem`), grid → `2.5rem 1fr` so every card stacks to the right of the line.

Typecheck (`tsc --noEmit`) passes. (No new deps; the step cards have no icons, matching the reference.)

### 2026-06-20 — Benefits section: move + restyle pass (requested)

Five tweaks to the benefits section built earlier today.

**`src/app/page.tsx`**
1. **Moved** the whole `<section className="section-stats" id="services">` from between `.section-about` and `.section-portfolio` to immediately **after `.kluppi-painpoints`** (now: painpoints → benefits → about → …). Markup moved verbatim aside from the changes below.
2. **Icon on b1:** imported `ShieldCheck` from `lucide-react`; added `<ShieldCheck className="kluppi-benefit-icon" …>` as the first child of card b1 (top-left).
3. Wrapped each card's `h3 + p` in a `.kluppi-benefit-text` div (lets the icon sit top while text sits bottom).
4. **Swapped b2 ↔ b3 copy:** b2 now "Beneficii noi, în fiecare lună"; b3 now "Oferte relevante pentru tine" (grid positions unchanged).

**`src/app/globals.css`** (`.kluppi-benefit*` rules)
- Cards: background `#FFFFFF` → **Cassis `#351E28`**; title + description color Cassis → **Lemon Sorbet `#FFF0BC`**.
- `justify-content: flex-end` so card text sits **bottom-left**; b1 uses `space-between` (icon top, text bottom). Added `.kluppi-benefit-icon` (2.5rem, Dare Devil) and `.kluppi-benefit-text` (flex column). Shadow nudged 0.08 → 0.12.

Typecheck (`tsc --noEmit`) passes. (`lucide-react` already a dependency from the carousel — no new install.)

### 2026-06-20 — Benefits section ("Ce te așteaptă în Kluppi?") — repurposed stats grid (requested)

Section #4 of the teaser build. The `section-stats` block was repurposed per the user's layout sketch: drop the big-number stat cards; turn the grid into a 3×3 arrangement of 4 benefit cards + 3 images, with two tall cells (benefit 1 spans col 1 / rows 1–2; image 3 spans col 3 / rows 2–3 — the user's "merge cells 6 and 9"). Copy is the exact RO from `Teaser Landing Page Copy.docx`.

**`src/app/page.tsx`** (inside the existing `<section className="section-stats" id="services">`, `.stats-component` only — wrapper/section/id untouched)
- Replaced the `stats-content` intro grid + `stats-list` (stat-numbers + 2 images, all Webflow node-ID placements) with:
  - H2 `.kluppi-benefits-heading` "Ce te așteaptă în Kluppi?".
  - `.kluppi-benefits-grid` with 4 `<article className="kluppi-benefit">` cards (title + description) and 3 `.kluppi-benefit-img` cells. Source order = desktop reading order (b1, i1, b2, b3, i3, i2, b4).
  - `.kluppi-benefits-cta-block`: CTA "Rezervă-ți locul în club" (reuses `.kluppi-hero-cta`) + microcopy "Pleci oricând, fără explicații." (reuses `.kluppi-hero-trust`).
- **Images are placeholders** (user still sourcing): reused the two existing stats Unsplash photos (lee-campbell → i1, ales-nesetril → i3) + the About photo (mk-2 → i2). `.stat-image` class kept on the `<img>`s for object-fit.
- No icons on the benefit cards (matches the spec; can add Lucide ones if wanted).

**`src/app/globals.css`** (appended a scoped `.kluppi-benefits-*` block)
- Heading typography matches `.kluppi-painpoints-heading` (Bricolage 700, Dare Devil, clamp size).
- `.kluppi-benefits-grid`: `grid-template-areas` `"b1 i1 b2" / "b1 b3 i3" / "i2 b4 i3"`, 3 equal cols, 1.5rem gap.
- `.kluppi-benefit` cards: white, 6px radius, soft shadow; title Cassis (Bricolage 700), description Cassis (Switzer 400).
- `.kluppi-benefit-img`: fills its (sometimes tall) cell — overrides `.stat-image`'s `aspect-ratio:3/2` to `auto` + `object-fit:cover`, `min-height:14rem`.
- `≤991px`: grid collapses to a single stacked column (areas cleared, items `grid-area:auto`).

Typecheck (`tsc --noEmit`) passes.

### 2026-06-20 — Pain-points carousel section ("De câte ori ai…") (requested)

New section inserted under `.kluppi-band`, built in the style of the Webflow `w-slider` the user referenced (centered slide, side arrows, dots) but as a working React carousel (Webflow's slider JS isn't in this project). Background adapted to Cassis for contrast (user granted latitude on bg/fonts/colors).

**`src/app/PainPointsCarousel.tsx`** (new file, client component)
- React carousel: 4 slides (the teaser pain points), `translateX` track with 0.5s transition, prev/next arrows (disabled at ends, non-infinite like the reference), dot nav. Each slide has a Lucide icon (`Tag`, `BadgePercent`, `Truck`, `Timer`) + the question text. Arrows use Lucide `ArrowLeft`/`ArrowRight`. Inactive slides `aria-hidden`.

**`src/app/page.tsx`**
- Imported `PainPointsCarousel`; added `<section className="kluppi-painpoints">` between `.kluppi-band` and `.section-about`: H2 "De câte ori ai…", the carousel, the two closing paragraphs, and a CTA ("Rezervă-ți locul în club" reusing `.kluppi-hero-cta`) + note "Rapid, doar cu nume și e-mail.".

**`src/app/globals.css`**
- `.kluppi-painpoints` (Cassis bg, 6rem padding / 4rem mobile) + heading (Bricolage 700, Dare Devil), carousel (viewport/track/slide, Dare Devil arrows & active dot, Lemon Sorbet text & muted dots), and outro/CTA/note styling.

Typecheck (`tsc --noEmit`) passes. Note: lucide-react is a new import — dev server may need a restart to resolve it.

### 2026-06-20 — Pain-points: conclusion H2 + hero-style CTA block + 6px radius (requested)

**`src/app/page.tsx`**
- Bottom-right grid cell is now an H2 "Nu ți s-a întâmplat doar ție." (`.kluppi-painpoints-conclusion`); removed the old outro paragraphs/CTA from the grid.
- Added a centered block below the grid (`.kluppi-painpoints-cta-block`) holding the remaining two paragraphs ("A devenit din ce în ce mai rară…" / "Noi ne-am săturat…") + CTA + note, reusing the hero classes `text-size-large kluppi-hero-body`, `kluppi-hero-cta`, `kluppi-hero-trust`.

**`src/app/globals.css`**
- Shared the H2 typography across `.kluppi-painpoints-heading` + `.kluppi-painpoints-conclusion`; conclusion placed bottom-right (`grid-column 2/3`, row 3).
- Added `.kluppi-painpoints-cta-block` (max-width 44rem, centered, margin-top 3.5rem) with paragraph/CTA spacing.
- Removed the now-unused `.kluppi-painpoints-outro/-lead/-note` rules; updated the ≤991 collapse and ≤767 query accordingly.
- Added `border-radius: 6px` to `.kluppi-carousel` (band) and `.kluppi-carousel-card`.

### 2026-06-20 — Pain-points section as a diagonal 2×3 grid (requested)

**`src/app/globals.css`** (CSS only; markup unchanged)
- Made `.kluppi-painpoints-inner` a 2-col × 3-row grid (`1fr 1fr`, column-gap 5rem, row-gap 2.5rem, align-items start), echoing the stats-content diagonal:
  - `.kluppi-painpoints-heading` → top-left cell (`grid-column 1/2`, row 1); removed its `margin-bottom` (row-gap handles spacing).
  - `.kluppi-carousel` → full middle row (`grid-column 1/-1`, row 2).
  - `.kluppi-painpoints-outro` → bottom-right cell (`grid-column 2/3`, row 3); removed its `margin-top`.
- Added a `≤991px` collapse: grid → single column, all three children full-width (stacks heading → carousel → outro on tablet/mobile).

### 2026-06-20 — Redesign pain-points carousel to match reference (requested)

Reworked the carousel aesthetic to match the Webflow testimonial example the user shared.

**`public/`**
- Added `PainPoints.jpg` (shopping-bags lifestyle photo) from `~/Downloads/`.

**`src/app/PainPointsCarousel.tsx`**
- Removed per-slide Lucide icons and the dot nav. Slides are now plain text in white cards. Kept one-card-at-a-time `translateX` track + prev/next arrows; arrows moved into a bottom-left row (`.kluppi-carousel-arrows`).

**`src/app/globals.css`** (replaced the whole pain-points block)
- Section background Cassis → Lemon Sorbet; everything left-aligned. Heading left-aligned, Dare Devil, sized to match `heading-style-h2` (clamp → 3.5rem).
- Carousel band now uses `/PainPoints.jpg` as `background-size: cover` background; white left-aligned cards (`max-width: 40rem`, shadow) slide over it. Arrows are circular, light, bottom-left.
- Outro/lead/CTA/note left-aligned, Cassis on Lemon, `text-size-medium` sizing (like the stats intro paragraph).

Typecheck passes. (Page markup in `page.tsx` unchanged — only styling + component internals.)

### 2026-06-20 — Intro band tweaks + lighten 200 weights (requested)

**`src/app/globals.css`**
1. All extra-light `font-weight: 200` → `300` (light) for readability: `.kluppi-hero-eyebrow` and `.kluppi-hero-trust`. (Switzer 300 already loaded.)
2. `.kluppi-band-title` font-size → `2rem` desktop/tablet, `1.5rem` ≤767px (keeps ~0.75 proportion; overrides the inherited `.text-size-large` size).
3. `.kluppi-band-sub` font-size `1rem` → `1.3rem`.
4. `.kluppi-band` padding `5rem` → `7.5rem` (≤767px `3.5rem` → `5.25rem`, scaled ×1.5 to match).

### 2026-06-20 — New minimal intro band above About (requested)

First section of the teaser rebuild (see the section plan). New section inserted between the hero and `section-about`.

**`src/app/page.tsx`**
- Added `<section className="kluppi-band">` above `.section-about`, with two centered lines: title "Coduri dedicate · Doar pentru membri · Exact pe gustul tău" (`.text-size-large kluppi-band-title`) and sub "Te alături acum? Primești o surpriză specială la lansare." (`.kluppi-band-sub`). Both use the existing `data-reveal` entrance.

**`src/app/layout.tsx`**
- Added weight `300` to the Switzer font load (`switzer@200,400,500,600` → `…200,300,400,500,600`) for the Light sub-line.

**`src/app/globals.css`**
- `.kluppi-band`: Lemon Sorbet background, centered, `5rem` vertical padding (`3.5rem` ≤767px). `.kluppi-band-inner` max-width 60rem, centered.
- `.kluppi-band-title`: Bricolage Grotesque bold (700), Cassis; size inherited from `.text-size-large` (matches the hero body under the H1).
- `.kluppi-band-sub`: Switzer Light (300), Dare Devil, `1rem` (matches the hero eyebrow).

### 2026-06-19 — Hero section rebrand (requested)

Scope: hero `<header id="top">` only. Background, copy, H1/body typography, and CTA changed per request. Nothing outside the hero was altered. The template's parallax image columns inside the hero were left untouched (pending decision).

**`src/app/page.tsx`**
- Hero `<header>` class `section-header background-black` → `section-header kluppi-hero` (removed the black background from this one element; added a hook class for the new background). The `.background-black` rule itself was not touched, so other sections still using it are unaffected.
- Replaced the hero `.header-content` inner copy:
  - Added eyebrow "Lansăm în curând".
  - H1 → "Coduri și avantaje exclusive, direct de la branduri, în fiecare lună" (removed `text-allcaps` and the `mid-grey-span`; added `kluppi-hero-h1`).
  - Body → "Lucrăm direct cu brandurile și îți aducem, lună de lună, coduri de reducere și beneficii reale, create special pentru membrii Kluppi." (added `kluppi-hero-body`).
  - Replaced the two-button group (Discover / Learn more, each with `<ButtonArrow />`) with a single icon-free CTA "Rezervă-ți locul în club" (`kluppi-hero-cta`, href `#contact`) plus a trust line "Înscriere gratuită · Fără obligații" (`kluppi-hero-trust`).
  - Kept `z-index-2` on the text wrappers so copy stays above the retained parallax images.
- The `ButtonArrow` component is still used by other sections, so it remains in the file.

**`src/app/layout.tsx`**
- Added two `<link>` tags loading Bricolage Grotesque (Google Fonts) and Switzer (Fontshare). The existing Inter/Manrope link and both CSS imports were left in place.

**`src/app/globals.css`**
- Appended a "Kluppi hero" block (scoped to `.kluppi-hero` / `.kluppi-hero-*`): Lemon Sorbet `#FFF0BC` background; H1 = Bricolage Grotesque 700, Dare Devil `#FF5B22`, sentence case; body = Switzer 400, Cassis `#351E28`; solid Dare Devil pill CTA; eyebrow + trust line styling; and a `z-index` rule keeping hero text above the parallax images. No existing rules were modified or removed.

**Files created earlier (project setup, not template code):** `public/logo.svg` (copied from the supplied Kluppi Dare Devil logo).

### 2026-06-19 — Navbar logo swap (requested)

Scope: navbar logo only. Parallax photo columns left exactly as in the original Profile X code (confirmed by user — placeholders for now).

**`public/logo.svg`**
- (Re-)copied the supplied `Kluppi Logo Dare Devil.svg` to `public/logo.svg`.

**`src/app/page.tsx`**
- Navbar logo `<img>` `src={LOGO}` → `src="/logo.svg"`, and `alt=""` → `alt="Kluppi"`. Edited the navbar `<img>` directly (not the shared `LOGO` constant), so the footer logo, which also uses `LOGO`, is unchanged.

### 2026-06-19 — Navbar restyle + eyebrow weight + desktop H1 size (requested)

**`src/app/page.tsx`**
- Removed the navbar "Get in touch" button (the `<a class="button is-alternate is-navbar">` with its `<ButtonArrow />`) from `.navbar-wrapper`. `ButtonArrow` is still used elsewhere, so the component remains.

**`src/app/layout.tsx`**
- Added weight `200` to the Switzer font load (`switzer@400,500,600` → `switzer@200,400,500,600`) so the eyebrow can use extra light.

**`src/app/globals.css`**
- `.kluppi-hero-eyebrow` font-weight `500` → `200` (extra light). Font (Switzer), color (Cassis), and uppercase were already in place, so only the weight changed.
- Added `.navbar-component { background-color: #FFF0BC }` (Lemon Sorbet) — overrides the template's dark background by source order. The template's `border-bottom` and backdrop blur were left as-is.
- Added Dare Devil (`#FF5B22`) `background-color` to the hamburger lines (`.navbar-menu-button .menu-icon-line-top/-middle/-middle-base/-bottom`); 2-class selectors override the template's `var(--white)`.
- Added `@media (min-width: 992px) { .kluppi-hero-h1 { font-size: 3.5rem } }` — half of the template's desktop `.heading-style-h1` size (`7rem`). Smaller breakpoints are unchanged.

### 2026-06-19 — H1 sizes per breakpoint (requested)

**`src/app/globals.css`**
- Replaced the single desktop-only H1 override with four mutually-exclusive breakpoint ranges on `.kluppi-hero-h1`:
  - `≥992px` (desktop): `4.9rem`
  - `768–991px` (tablet): `3.9rem`
  - `480–767px` (mobile landscape): `2.9rem`
  - `≤479px` (mobile portrait): `2.3rem`
- Breakpoints match Webflow's; ranges are mutually exclusive so each band resolves to one value (no cascade-order/`vw` ambiguity). Nothing else changed.

### 2026-06-19 — H1 switched to fluid clamp() (requested)

**`src/app/globals.css`**
- Replaced the four H1 breakpoint media queries with a single fluid declaration on the base `.kluppi-hero-h1` rule: `font-size: clamp(2.3rem, 6.75vw + 0.72rem, 4.9rem)`. Anchored to ≈2.3rem at 375px and ≈4.9rem at 992px, matching the previously dialed-in endpoints while scaling smoothly between. Removed the four `@media` blocks. No other rules touched.

### 2026-06-19 — H1 re-anchored to cap ~4 lines on small phones (requested)

**`src/app/globals.css`**
- Re-anchored the H1 `clamp()` so the small-screen value drops from `2.3rem` to ~`2rem` at 375px, letting the headline wrap to ~4 lines on iPhone SE instead of 5: `clamp(2.3rem, 6.75vw + 0.72rem, 4.9rem)` → `clamp(2rem, 7.52vw + 0.24rem, 4.9rem)`. Desktop ceiling unchanged (4.9rem); mid-range values barely shift.

### 2026-06-19 — Removed navbar bottom border (requested)

**`src/app/globals.css`**
- Added `border-bottom: none` to the `.navbar-component` rule to remove the template's `1px solid #363636` divider under the navbar.

### 2026-06-19 — Replaced hero images with Kluppi photos (requested)

**`public/`**
- Added `Hero1.jpg`–`Hero6.jpg` (copied from the user's `~/Downloads/Hero Images/`, ~290–420KB each).

**`src/app/page.tsx`** (hero `<img>` tags only)
- Repointed all six hero images from the Webflow CDN Unsplash URLs to the local files, arranged to alternate tone (light/dark) per column and spread the two orange-heavy shots diagonally:
  - Left column: `is-image-1`→Hero1 (light), `is-image-2`→Hero5 (dark), `is-image-3`→Hero2 (light), `is-image-4`→Hero6 (vibrant orange)
  - Right column: `is-image-5`→Hero3 (light/orange), `is-image-6`→Hero4 (dark)
- _Superseded by the swap below._

### 2026-06-19 — Swapped two hero image pairs (requested)

**`src/app/page.tsx`** (hero `<img>` srcs only)
- Swapped Hero4 ↔ Hero5 and Hero3 ↔ Hero1 at their slots. Resulting arrangement:
  - Left column: `is-image-1`→Hero3, `is-image-2`→Hero4, `is-image-3`→Hero2, `is-image-4`→Hero6
  - Right column: `is-image-5`→Hero1, `is-image-6`→Hero5

### 2026-06-19 — Hero image reshuffle + added Hero8 (requested)

**`public/`**
- Added `Hero8.jpg` (the "%" voucher gift-bag flat lay) from `~/Downloads/Hero Images/`. `Hero7.png` exists in that folder but is not used in the layout yet.

**`src/app/page.tsx`** (hero `<img>` srcs only)
- Applied: swap Hero5 ↔ Hero1, replace Hero1 with Hero8, swap Hero4 ↔ Hero6 (the last per the user's clarification that step 3 was a Hero4/Hero6 position swap). Resulting arrangement:
  - Left column: `is-image-1`→Hero3, `is-image-2`→Hero6, `is-image-3`→Hero2, `is-image-4`→Hero4
  - Right column: `is-image-5`→Hero5, `is-image-6`→Hero8

### 2026-06-19 — Recolour below-hero sections to Kluppi (requested)

**`src/app/globals.css`**
- For the five non-footer sections below the hero (`.section-about`, `.section-stats`, `.section-portfolio`, `.section-banner-cta`, `.section-contact`): background → Lemon Sorbet `#FFF0BC`, default text → Cassis `#351E28` (overrides the template's `.background-black` black/white and `.section-banner-cta` black).
- Headings → Dare Devil `#FF5B22`: `.heading-style-h2/-h3/-h5/-h6`, `.cta-heading-top`, `.cta-heading-bottom`, and `.mid-grey-span` (the grey heading accent), scoped within those sections.
- Grey body copy (`.text-colour-grey`) within those sections → Cassis.
- Footer (`.footer-component`) and the hero left untouched. Left as-is (not "text", own backgrounds): `.portfolio-tag-item` grey pills (white text), the `.form-input` field (white/black), and `.error-text` (red error state) — flagged to the user.

### 2026-06-19 — Nav menu: remove socials + restyle (requested)

**`src/app/page.tsx`**
- Removed the socials block (`.navbar-bottom` → `.navbar-social-list` with the `socials.map(...)`) from the full-screen nav menu. The `socials` const is kept — the footer still renders it.

**`src/app/globals.css`**
- `.navbar-menu`: background → Lemon Sorbet `#FFF0BC` (was black), color → Cassis `#351E28` (was white).
- `.navbar-menu .navbar-link`: color → Cassis, font-family → Switzer, `text-transform: none` (sentence case). Overrides the template's white/uppercase/Manrope and the `.w--current` color by source order. Link labels (Home/About/Projects/Contact) left unchanged per request — to be revisited.

### 2026-06-19 — Animated hamburger → X on click (requested)

**`src/app/globals.css`**
- Added a CSS hamburger→X animation on `.navbar-menu-button`, driven by the `w--open` class that `page.tsx` already toggles via the `menuOpen` state — no JS change needed. Mirrors the original Webflow motion: top/bottom bars collapse onto the middle (forming a single line), then `.menu-icon-line-middle` rotates 45° and `.menu-icon-line-middle-base` rotates 90° (→135°) to form the X; reverses on close. Two-stage sequencing via transition delays (0.2s) on transform/opacity, set per direction. Additive; nothing existing removed.

### 2026-06-19 — Hero trust line tweaks (requested)

**`src/app/globals.css`**
- `.kluppi-hero-trust`: `margin-top` `1.25rem` → `1rem` (−20%); `font-weight` `400` → `200` (Switzer 200 already loaded).

### 2026-06-19 — Hero CTA size 1.25rem on desktop (requested)

**`src/app/globals.css`**
- Added `@media (min-width: 992px) { .kluppi-hero-cta { font-size: 1.25rem } }`. The base CTA font-size (`1.0625rem`) is kept for tablet/mobile; desktop bumps to `1.25rem`. Padding unchanged.

### 2026-06-19 — Reduced hero content padding 25% (requested)

**`src/app/globals.css`**
- Added a scoped `.kluppi-hero .header-content` override reducing the template's vertical padding by 25% at each breakpoint: desktop `7rem`→`5.25rem`, `≤991px` `6rem`→`4.5rem`, `≤767px` `4rem`→`3rem` (top only; bottom stays `4.5rem`, mirroring the template). 2-class selector wins over the template's 1-class rule; `webflow.css` untouched, nothing removed.

### 2026-06-19 — Swapped Hero2 ↔ Hero4 (requested)

**`src/app/page.tsx`** (hero `<img>` srcs only)
- Swapped Hero2 and Hero4 positions: `is-image-3` Hero2→Hero4, `is-image-4` Hero4→Hero2. Current arrangement:
  - Left column: `is-image-1`→Hero3, `is-image-2`→Hero6, `is-image-3`→Hero4, `is-image-4`→Hero2
  - Right column: `is-image-5`→Hero5, `is-image-6`→Hero8
- Removed the stale `srcSet` on `is-image-1` (it still pointed at CDN variants). `alt`/`sizes` left as-is.
- Scoped edits with the `header-image` class so the reused `ales-nesetril` photo in the stats section was left untouched.

### 2026-06-19 — Fixed hero parallax image animation (requested)

**`src/app/page.tsx`** (parallax `useEffect` only)
- Reworked the scroll handler so each image column drifts by exactly its own overflow past the viewport (`offsetHeight − innerHeight`), recomputed each frame, instead of fixed viewport multiples (`vh × 1.7` / `vh × 2.05`). The old multiples shifted the shorter 2-image right column by ~1.4× its own height, so it scrolled fully off and left an empty gap — the "not seamless" behaviour. The new approach matches the original Webflow model (movement proportional to each column's height) and keeps both columns drifting smoothly through the sticky viewport.
- Throttled scroll updates with `requestAnimationFrame` for smoother motion; recomputing heights each frame keeps it correct as the lazy-loaded images finish loading. No markup, CSS, or other logic changed.

### 2026-06-24 — Responsive fixes for tablet/phone (requested)

Five independent fixes from `kluppi-responsive-fixes.md`. **Desktop ≥992px is untouched** — every change is scoped to `≤991px` (or below). All in **`src/app/globals.css`**.

1. **Hero image start point.** Below 992 the image columns kept the desktop `padding-top: 70vh` start, landing the topmost images on the CTA/microcopy (taller stacked content there). Added overrides pushing the start to `80vh` at `≤991px` and `85vh` at `≤479px`. Both columns get it — the right column's `70.7vh` rule is `min-width:992` only. Sticky structure / JS parallax untouched; only the start offset moved.
2. **Banners.** Added `text-wrap: balance` to the shared `.kluppi-banner-line1/2` rule. Lowered the `≤767px` sizes (line1 `2.25rem`→`2rem`, line2 `3rem`→`2.5rem`) and added a `≤479px` step (`1.75rem` / `2rem`). Added a `≤991px` rule centering all banner lines (converge selectors included so they win the cascade) — the desktop left/right split reads ragged once a line wraps. The long converge sentence still wraps to two lines on phones, now centered + balanced.
3. **Footer.** Replaced the `≤767px` `.kluppi-footer-bottom { flex-direction: column; align-items: flex-start }` (kept the socials gap tweak) with a `≤991px` block centering the legal/copyright row (`align-items: center; text-align: center` + `.kluppi-footer-legal { justify-content: center }`) so it matches the already-centered logo/socials. Desktop keeps space-between.
4. **Carousel.** Added `margin-inline: auto` to the base `.kluppi-carousel-card`. Extended the existing `≤991px` painpoints block with `.kluppi-carousel { padding: 2rem }` and `.kluppi-carousel-card { max-width: none }` — 768 was falling through to the 3rem desktop padding and the card wasn't centered. The `≤767px` step (padding 1.5rem / card 1.75rem) stays as the phone step.
5. **Horizontal-overflow guard (defensive).** Added `@media (max-width: 991px) { body { overflow-x: clip } }` at the file end. Uses `clip`, not `hidden` — `hidden` on `<body>` makes it a scroll container and would break the sticky hero parallax that runs at these widths.

### 2026-06-24 — Responsive fixes round 2 (banner JS + hero) (requested)

Round 1 (above) didn't fully land on a live recheck: the banners were still mis-aligned on mobile and the hero still overlapped at 390px. Root causes were beyond CSS, so this round touches a component too. Verified live at 390 / 768 / 1280 via the preview tool (no horizontal overflow at any width; desktop ≥992 confirmed identical).

**`src/app/SplitBanner.tsx`** (the cause of the banner issue — it positions both lines with inline `transform: translateX(...)` every scroll frame, up to ±30% of viewport width, which overrode the round-1 `text-align` CSS and shoved text sideways on mobile)
- Clamped the drift on `< 992px`: `const maxDrift = window.innerWidth < 992 ? 12 : Infinity`; `base = Math.min(window.innerWidth * 0.3, maxDrift)`; and the converge `l1Drift` is now `Math.min(…, maxDrift)`. Mobile/tablet lines now barely move (~12px) and stay centred; desktop keeps the full ±30% motion (verified ~186px drift at 1280). The `resize` listener already re-runs the math, so rotating re-evaluates the cap. This supersedes round-1 §2's CSS-only banner-centering intent.

**`src/app/globals.css`**
- **Converge banner cascade fix.** Round 1's `≤991` centering was overridden by the `.kluppi-banner--converge .kluppi-banner-line1/2 { text-align: right/left }` rules (later in source order, equal specificity), so the converge banner never centered. Added a second `@media (max-width: 991px)` block centering the two converge lines, placed *after* those right/left rules so it wins by source order. Desktop (`min-width:992`) right/left split unchanged.
- **Hero phone start.** Bumped the `≤479px` `.header-image-list` / `.image-list-right` `padding-top` from `85vh` → `100vh`. At 85vh the collage still overlapped the tall phone hero content on short viewports; 100vh clears it and the images drift up into view on scroll. `≤991px` (`80vh`) left as-is (already correct at 768). Desktop untouched. *(Superseded in round 3 — 100vh pushed the images entirely off-screen, leaving an empty hero.)*

### 2026-06-24 — Responsive fixes round 3 (hero structure + carousel overflow) (requested)

Round 2's `100vh` phone hero left an empty gap (images pushed off-screen), and the 390px carousel was badly blown out. Diagnosed the real root causes via live measurement and fixed them structurally. Verified live at 390×658, 390×844, 768×658, 768×1024, 1280×900 (no horizontal overflow anywhere; desktop ≥992 confirmed identical).

**`src/app/globals.css`**
- **Carousel overflow blowout (the "390 nightmare").** `.kluppi-carousel` is a grid item, so it defaulted to `min-width: auto` and refused to shrink below the flex `carousel-track`'s intrinsic width — blowing the painpoints grid column (and the whole page) out to ~588px on a 390px viewport. That forced horizontal overflow (masked by the `overflow-x: clip` guard) and made the carousel band far wider than every other section, squeezing the rest of the content narrow. Fix: added `min-width: 0` to the base `.kluppi-carousel` rule. Live test: this single change dropped page `scrollWidth` from 608 → 390 and restored the card to a sensible 302×184 (1.64:1). Harmless on desktop (column is already wide).
- **Hero on mobile — top-align instead of vh guesswork.** The real problem: `.header-content` is a flex row that *vertically centres* the hero text in the 100vh sticky box, leaving ~150px of dead space above the eyebrow while the 4-line headline still runs long — so no `vh` start could both clear the text and keep images on-screen. Fix: at `≤991px`, `.kluppi-hero .header-content { align-items: flex-start; padding-top: 1.5rem }` (top-align + tighter top pad) reclaims that dead space; the headline keeps its full size (no shrink). Paired image start: `≤991px` → `88vh` (tablet), `≤767px` → `80vh` (phones — shorter ink once top-aligned). Result across 390/768 at both short (658) and tall (844/1024) heights: text sits at the top, the collage peeks just below the microcopy with no overlap, and drifts up on scroll. Desktop (`min-width:992`) stays vertically-centred at `70vh`/`70.7vh` — unchanged.

### 2026-06-24 — Mobile polish: banner emphasis, hero lead, CTA centring (requested)

Small tuning pass after round 3 was approved at 768/390. Verified live at 390 and 768 (orange lines stay one line; no overflow; desktop ≥992 untouched).

**`src/app/SplitBanner.tsx`**
- Bumped the mobile/tablet parallax cap `maxDrift` `12` → `24` (`< 992px`) so the horizontal banner drift reads more on phone/tablet. Desktop still uncapped (full ±30%vw).

**`src/app/globals.css`**
- **Banner orange line (`.kluppi-banner-line2`) a touch larger** at each mobile step: `≤991px` `4rem`→`4.5rem`, `≤767px` `2.5rem`→`2.75rem`, `≤479px` `2rem`→`2.25rem`. The dark `line1` and the desktop sizes are unchanged. Confirmed "Te alături acum?" / "Doar mai smart." stay on one line at 768 (72px) and 390 (36px).
- **Hero lead smaller on phones.** `@media (max-width:479px) { .kluppi-hero-body { font-size: var(--fs-body) } }` (was `--fs-lead`) — tighter "Lucrăm direct…" paragraph, also frees a little room above the collage.
- **Centre the painpoints CTA at ≤991.** `.kluppi-painpoints-cta` is `inline-block` inside the left-aligned painpoints column, so it sat left while every other section's CTA was centred. Added `@media (max-width:991px) { .kluppi-painpoints-cta { display:block; width:fit-content; margin-inline:auto } }`.

### 2026-06-24 — Mobile: show eyebrow + split banner lines to the edges (requested)

The hero eyebrow was hidden behind the fixed navbar at 390/768, and the user wanted the banners un-centred (orange line left, dark line right). Verified live at 390 (×658) and 768 (×658 and ×1024); desktop ≥992 confirmed untouched (centred hero, 70vh images, converge keeps its right/left split).

**`src/app/globals.css`**
- **Eyebrow clears the navbar.** The round-3 top-align used `padding-top: 1.5rem`, which put the eyebrow (top ~24px) behind the `position:fixed` navbar (48px phone / 64px tablet). Raised the `≤991` `.kluppi-hero .header-content` top pad to `4.5rem` so the eyebrow sits clear (gap ~40–56px).
- **Image start compensated.** Lowering the content pushed the ink down, so bumped the `≤991` image start `88vh` → `94vh` to keep the collage clear of the microcopy on short tablet viewports (768×658: ink 92vh, images 94vh — 12px gap). Phones stay at `80vh` (`≤767`). On a tall tablet (768×1024) the images peek ~60px and drift up.
- **Banner lines split to the edges (≤991), both left-aligned.** Replaced the round-1/2 centring with: orange `line2` hugging the left, dark `line1` hugging the right — both `text-align:left`. Uses `width:fit-content; max-width:100%` + `margin-*:auto`; the dark line gets `max-width:85%` so a wrapping line still hugs the right (margin-left:auto) instead of falling back to full-width/flush-left. Applies to both banners, placed after the converge `text-align` defs so it wins there too. Desktop (`min-width:992`) split unchanged.

**`src/app/SplitBanner.tsx`**
- **Flipped the default-banner drift on mobile.** With the new edge layout (orange→left, dark→right — the opposite of the default banner's desktop sides), the spread-banner parallax pushed the lines *past* the screen edges (clipped). Added `const dir = window.innerWidth < 992 ? -1 : 1` and applied it to the default branch's `translateX`, so on mobile the lines ease *inward* from the edges instead of overflowing. Desktop direction unchanged; the converge branch already eased inward.

### 2026-06-24 — Mobile: dark banner line flush-right + one-line converge subtitle (requested)

Follow-up to the edge-split round. At 390/768 the dark line still didn't reach the right-most side, and the converge subtitle wrapped to two lines on the phone. Verified live at 390 (×844) and 768 (×1024); no horizontal overflow (scrollWidth==clientWidth at both); desktop ≥992 motion left byte-identical.

**`src/app/globals.css`**
- **Dropped the dark-line width cap.** The `≤991` dark `line1` had `max-width:85%`; at 390 that 85% box (298px) was narrower than the one-line "Cumpără ce voiai oricum." (316px), forcing a 2-line wrap that read as floating mid-block. Removed the cap (back to `max-width:100%`) so `fit-content` shrinks to the text and `margin-left:auto` pins it flush to the inner-right edge. Spread dark now one line, right edge == inner right (736 @768, 370 @390).
- **One-line converge subtitle on phones.** "Primești o surpriză specială la lansare." is 474px @28px — too wide for the 350px phone content box, so it wrapped. Added `@media (max-width:479px){ .kluppi-banner--converge .kluppi-banner-line1 { font-size:1.2rem; white-space:nowrap } }` (≈325px) so it's a single line hugging the right. ≥480 (incl. 768) keeps the larger size / 2-line wrap, which the user confirmed is fine there.

**`src/app/SplitBanner.tsx`**
- **Re-phased the mobile spread drift so the lines rest AT their edges in view.** The previous `pull=(1-progress)*base` only reached the edges at `progress==1` (banner scrolled fully past), so while the banner was centred the dark line sat ~24px inset — never quite at the right-most side. `progress` is exactly `0.5` when the banner is viewport-centred, so switched the mobile branch to `phase = |progress-0.5|*2; off = phase*base` and `line1 → -off`, `line2 → +off`: the lines are flush to their edges when you're reading the banner and drift inward (≤24px) only as it enters/exits. Split the desktop branch back out unchanged (`pull=(1-progress)*base`, dir +1) — desktop behaviour is identical to before.

### 2026-06-24 — Tablet: one-line converge subtitle hugging right (requested)

At 768 the converge subtitle still rendered at its full 48px (`≤991` size), so it filled the width as two lines and read as left-aligned. The one-line shrink from the prior round only applied at `≤479`. Extended it across the whole tablet/phone range, scoped to the converge banner so the spread banner is untouched.

**`src/app/globals.css`**
- Replaced the `≤479`-only converge-subtitle rule with a `≤991` one: `.kluppi-banner--converge .kluppi-banner-line1 { white-space:nowrap; font-size:min(2.5rem, 5vw) }`, then a `≤479` override keeping `1.2rem` for phones. `5vw` scales the single line to fit each viewport (38.4px @768 → 610px line in the 704px box), and `fit-content`+`margin-left:auto` pin it flush right (right edge 736 == inner right @768). Verified one line / right-hugging at 768; spread banner unchanged (dark still 48px flush-right); no horizontal overflow.

### 2026-06-25 — theMarketer tracking snippet (requested; step 1 of theMarketer setup)

Added theMarketer's on-site tracking loader, per their Technical Integration instructions ("insert right before the closing `</head>` tag"). Tracking Key: `ZZRAFU8W` (account 6a132e3577b3812a800ea87e). User chose to load it immediately on every page view (NOT consent-gated like GA4) to match theMarketer's stock snippet.

**`src/app/layout.tsx`**
- Added a `next/script` tag (`id="themarketer"`, `strategy="afterInteractive"`) as the last child of `<head>`, containing theMarketer's verbatim IIFE loader with `mktr_key = "ZZRAFU8W"`. The IIFE creates an async `<script>` pointing at `https://t.themarketer.com/t/j/ZZRAFU8W` and injects it before the first existing script. Sits alongside the GA4 tags; `Script` was already imported.

**Verification (dev, localhost:3000):** inline tag present, `window.mktr_key === "ZZRAFU8W"`, loader script injected with the correct src. No console errors. **Caveat:** the actual fetch of `t.themarketer.com/t/j/ZZRAFU8W` was blocked by Chrome ORB (`ERR_BLOCKED_BY_ORB`) in the preview — most likely because theMarketer serves a non-JS response (e.g. an error page) for the unrecognized `localhost` origin rather than the registered `kluppi.com` domain. Needs re-verification on the real domain once deployed. Integration code itself is correct.

**Not done in this step:** REST key + customer ID (for server-side API calls) were provided but are for a later step; not used here and not committed anywhere.

**Tooling note:** created `.claude/launch.json` (kluppi-dev → `npm run dev`, port 3000) to enable browser preview verification. Not site code.

### 2026-06-25 — theMarketer Add Subscriber API (requested; step 2 of theMarketer setup)

Server-side endpoint that wraps theMarketer's double-opt-in "Add Subscriber" API. The existing landing-page signup form is being replaced by an embedded theMarketer form (user's call), so this endpoint is the server-side piece for opted-in subscribers — it is NOT wired to the current form. The existing `/api/subscribe` (KV) route was left untouched.

**New file `src/app/api/add-subscriber/route.ts`** (`POST`):
- Reads secret `THEMARKETER_REST_KEY` + `THEMARKETER_CUSTOMER_ID` from env (server-only — REST key never reaches the browser). Returns a generic 500 if unconfigured.
- Validates `email`; builds the `https://t.themarketer.com/api/v1/add_subscriber` query (`k`, `u`, `email`, plus optional `firstname`, `lastname`, `phone`, `city`, `country`, `channels`, `add_tags`, `birthday`, and `attributes[...]`) via `URLSearchParams`; POSTs server-side.
- Maps non-200 upstream → generic client error (logs theMarketer's real status/message server-side so REST-key/config details never leak). Network failure → 502.
- Intended to be called ONLY when a user explicitly opts in to promotional emails (a successful call makes theMarketer send the double-opt-in confirmation email). Non-opted-in visitors are still captured client-side via the `__sm_set_email` tracking event and must not be sent here.

**`.env.example`** — documented `THEMARKETER_REST_KEY` (secret) + `THEMARKETER_CUSTOMER_ID`.
**`.env.local`** (gitignored, created) — holds the real values for local dev (`THEMARKETER_REST_KEY` + `THEMARKETER_CUSTOMER_ID`). Secrets are NOT recorded in this logbook; see `.env.local` (untracked) / Vercel env vars.

**Verification (dev, localhost:3000):** invalid email → 400, malformed body → 400, GET → 405; route compiled with no errors. The 400 (not 500) on invalid email confirms `.env.local` loaded. **Did NOT make a real successful call** — that would create a live subscriber and send a real double-opt-in email (outward-facing side effect); left for the user to trigger when ready.

**TODO before this works in production:** set `THEMARKETER_REST_KEY` + `THEMARKETER_CUSTOMER_ID` in Vercel project env vars.

### 2026-06-25 — theMarketer Remove Subscriber API (requested; step 3 of theMarketer setup)

Mirror of the Add Subscriber endpoint, for the reverse flow: when a user unsubscribes on our side, also unsubscribe them in theMarketer.

**New file `src/app/api/remove-subscriber/route.ts`** (`POST`):
- Same secret-safe pattern as `/api/add-subscriber`: reads server-only `THEMARKETER_REST_KEY` + `THEMARKETER_CUSTOMER_ID`; validates `email`; POSTs to `https://t.themarketer.com/api/v1/remove_subscriber` with `k`, `u`, `email`, plus optional `channels` (e.g. "email,sms" — omit to remove entirely).
- Non-200 upstream → generic client error (real status/message logged server-side); network failure → 502.

Reuses the env vars already added in step 2 — no `.env` changes.

**Verification:** `npx tsc --noEmit` clean (exit 0); route is a near-identical mirror of the curl-verified add-subscriber route, so validation paths (invalid email → 400, bad body → 400, GET → 405) behave the same. Per the user's standing rule, did NOT start the site preview for this backend change; also did NOT make a real unsubscribe call (outward-facing side effect on a live subscriber).

**TODO (same as step 2):** the `THEMARKETER_*` env vars must be set in Vercel before prod.

### 2026-06-25 — theMarketer Update Tags API (requested; step 4 of theMarketer setup)

Contact-level tag management.

**New file `src/app/api/update-tags/route.ts`** (`POST`):
- Same secret-safe pattern as the other theMarketer routes (server-only `THEMARKETER_REST_KEY` + `THEMARKETER_CUSTOMER_ID`, reused — no `.env` changes).
- POSTs to `https://t.themarketer.com/api/v1/update-tags` (note: **hyphen** in this path, vs the underscore of add_subscriber / remove_subscriber).
- Body: `email` (required) + `addTags` / `removeTags` (each accepts string[], single string, or comma-separated → normalized to clean lists; sent as repeated `add_tags[]` / `remove_tags[]` array params) + optional `overwriteExisting` (truthy → `overwrite_existing=1`, replaces tags instead of merging).
- Validates email; requires at least one add/remove tag (else 400). Non-200 upstream → generic client error (real status logged server-side); network failure → 502.

**Verification:** `npx tsc --noEmit` clean (exit 0). Preview skipped (backend change, per user rule); no real tag-update call made.

**TODO (same as steps 2–3):** `THEMARKETER_*` env vars must be set in Vercel before prod.

### 2026-06-25 — theMarketer Subscriber Status API (requested; step 5 of theMarketer setup)

Read endpoint: returns which channels an email is subscribed/unsubscribed to.

**New file `src/app/api/subscriber-status/route.ts`** (`POST`):
- Same secret-safe pattern + reused env vars (no `.env` changes).
- Exposed as **POST with email in the JSON body** (consistent with the other routes; keeps the email out of our access-log query strings), even though theMarketer's upstream call is a **GET** to `https://t.themarketer.com/api/v1/status_subscriber`.
- Validates email; forwards the status back to the caller as `{ subscribed: string[], unsubscribed: string[] }` (normalized to arrays). Non-200 upstream (incl. 404 "customer not found" = bad CUSTOMER_ID) → generic client error + server-side log; network failure → 502.

**Verification:** `npx tsc --noEmit` clean (exit 0). Preview skipped (backend, per user rule); no real upstream call made (read-only, but still hits theMarketer + needs a real email — left for the user).

**TODO (same as steps 2–4):** `THEMARKETER_*` env vars must be set in Vercel before prod.

### 2026-06-25 — Google Tag Manager (requested; step 6 of theMarketer setup)

Installed GTM container `GTM-5673VBFG` in `src/app/layout.tsx`, both required parts:
- **Head script** — added as the FIRST child of `<head>` ("as high as possible", per GTM's instructions), as a `next/script` (`id="gtm"`, `strategy="afterInteractive"`) wrapping GTM's verbatim IIFE.
- **noscript iframe** — added as the FIRST child of `<body>` (immediately after the opening tag), as JSX `<noscript><iframe .../></noscript>` with `style={{display:"none",visibility:"hidden"}}`.

Coexists with the existing GA4 (gtag) tags and the theMarketer head loader; none removed.

**Verification:** `npx tsc --noEmit` clean (exit 0). This change IS browser-observable (gtm.js network request + `window.dataLayer`), but per the user's standing "tell me when to visualize" rule I did NOT start the site preview — offered to verify the GTM load in-browser on request.

**Note (GDPR / GA):** GTM loads immediately (not consent-gated). Like GA4's pre-Consent-Mode gap, this should be reconciled with the pending cookie-consent work; and since GTM can itself load tags (incl. GA), watch for double-counting if GA4 ends up fired both directly and via GTM. Flagged, not changed.

### 2026-06-25 — Shipped theMarketer + GTM to main (requested: "ship it")

Committed steps 1–6 on `kluppi-rebrand`, fast-forwarded `main` (`47ab933` → `2db1d1f`), pushed `main` + `kluppi-rebrand` to origin. Vercel auto-deploys `main` → `www.kluppi.com`. The gitignored `.env.local` is NOT deployed — **theMarketer/GTM API routes need `THEMARKETER_REST_KEY` + `THEMARKETER_CUSTOMER_ID` set in Vercel env vars** (the tracking snippet + GTM container work without them; only the server API routes require them).

**Incident (fixed before any push):** the first commit accidentally included the real REST key in this logbook (step-2 entry). Caught by the safety check before pushing; redacted the value (logbook now references env-var names only) and amended the commit, so no secret ever entered pushed history. The REST key lives only in untracked `.env.local`.

### 2026-06-25 — theMarketer on-site events: set_email + view_homepage (requested; step 7)

On-site events are tracked by pushing into the GTM dataLayer (container GTM-5673VBFG, already installed).

**New file `src/app/themarketer-events.ts`** — single place the dataLayer pushes are defined:
- `trackSetEmail({ email, phone?, firstname?, lastname? })` → pushes `{ event: "__sm__set_email", email_address, phone?, firstname?, lastname? }` (event name + `email_address` key exactly per theMarketer's snippet; SSR-guarded; no-ops on empty email).
- `trackViewHomepage()` → pushes `{ event: "__sm__view_homepage" }`.
- Both guard `window.dataLayer = window.dataLayer || []` before pushing.

**`src/app/page.tsx`** — imported `trackViewHomepage` and added a mount `useEffect(() => { trackViewHomepage(); }, [])` so `__sm__view_homepage` fires once on landing (page.tsx is the homepage / route `/`).

**set_email NOT wired** — user's decision: theMarketer's embedded form (replacing the current signup form) fires `__sm__set_email` itself, so the existing form was left untouched. The helper stays available for any other future capture point (contact form, login, etc.).

**Verification:** `npx tsc --noEmit` clean (exit 0). Browser-observable (dataLayer push), but preview not started per the user's standing rule; can verify the dataLayer entry in-browser on request. Uncommitted on `kluppi-rebrand`, awaiting "ship it".

### 2026-06-25 — Vercel Analytics (requested)

Installed Vercel Web Analytics.
- `npm i @vercel/analytics` → `@vercel/analytics@^2.0.1` (package.json + package-lock.json).
- `src/app/layout.tsx` — imported `{ Analytics } from "@vercel/analytics/next"` and rendered `<Analytics />` in `<body>` (after `{children}`, before the GA/GTM scripts).

**Notes:** Vercel Web Analytics is cookieless by default (no consent banner needed — the privacy-friendly one of the analytics stack here). Collects data only on the deployed Vercel site (no-op/debug locally), and **Web Analytics must also be enabled in the Vercel dashboard** (Project → Analytics → enable) for data to flow.

**Verification:** `npx tsc --noEmit` clean (exit 0). Preview not started (per user rule; also wouldn't show data locally anyway). Uncommitted on `kluppi-rebrand`, awaiting "ship it".

### 2026-06-25 — Wire on-page signup form to theMarketer double opt-in (requested; plan-approved)

User chose to keep the existing custom form (not theMarketer's embed) and have every submission subscribe via theMarketer. (No contacts to backfill — the old KV route was never connected, nothing stored.)

**`src/app/page.tsx`** — `handleSubmit`:
- Now fires `trackSetEmail({ email, firstname: firstName })` on submit (`__sm__set_email` — captures the contact regardless of opt-in), then `POST`s to **`/api/add-subscriber`** (was the dead `/api/subscribe` KV route) with `{ email, firstName }` → theMarketer `add_subscriber` → double opt-in confirmation email.
- Success copy (user-approved RO): "Super! Ți-am trimis un e-mail pentru a-ți confirma înscrierea în Kluppi."
- Error copy: "Ceva nu a funcționat. Mai încearcă o dată." (RO fallback instead of the route's English `data.error`; dropped the now-unused `const data`).
- Import merged: `{ trackSetEmail, trackViewHomepage }`. Form JSX, state, inputs, button, styling all unchanged.

**Verification:** `npx tsc --noEmit` clean. Browser/E2E not auto-run (per user rule + a real submit sends a live double opt-in email — to be tested deliberately with a controlled address after Vercel env vars are set).

**Still pending for prod:** set `THEMARKETER_REST_KEY` + `THEMARKETER_CUSTOMER_ID` in Vercel, else the form shows the error fallback.
**Now dead (cleanup pending consent):** `src/app/api/subscribe/route.ts` + `@vercel/kv` dep — nothing calls them anymore.

### 2026-06-25 — Remove dead Vercel KV waitlist code (requested)

Now that the form posts to `/api/add-subscriber`, the old KV path is fully unused — removed it:
- Deleted `src/app/api/subscribe/route.ts` (+ empty `api/subscribe/` dir).
- `npm uninstall @vercel/kv` (package.json + package-lock.json).
- Removed the orphaned `KV_REST_API_*` vars from `.env.example`.

Confirmed no other references to `@vercel/kv` / `kv.` / `waitlist:` remain. **Verified with a full `npx next build` (exit 0)** — `/api/subscribe` gone, the 4 theMarketer routes present, app type-checks and builds clean. (Initial `tsc` error was just a stale `.next` validator cache referencing the deleted route; cleared by removing `.next`.)

### 2026-06-25 — Signup form polish: placeholders, AA message colors, Waitlist tag (requested)

**`src/app/page.tsx`**
- Input placeholders shortened: "Introdu prenumele" → **"Prenume"**, "Introdu adresa de e-mail" → **"Adresă de e-mail"** (aria-labels already matched).
- Form submit now sends `tags: "Waitlist"` → the add-subscriber route forwards it as `add_tags`, so **every contact added via this form gets the "Waitlist" tag** in theMarketer.

**`src/app/globals.css`**
- Added color tokens to `:root`: `--success: #166534` (green) and `--error: #b91c1c` (red), both verified **AA-pass on the Lemon-Sorbet `--bg` (#fff0bc)** — green 6.26:1, red 5.68:1 (≥4.5:1 for normal text).
- `.kluppi-signup-message.is-success` now uses `var(--success)` (was `--text`/Cassis); `.is-error` uses `var(--error)` (was `--accent`/orange).

**Verification:** `npx tsc --noEmit` clean; contrast ratios computed against `--bg`. Visual (message colors), not auto-previewed per user rule.

### 2026-06-26 — Hard-gate analytics behind cookie consent + self-host fonts + form consent checkbox (requested)

Cookie/consent audit found GA, GTM and theMarketer all loading *before* a cookie choice (only GA Consent Mode was soft-blocking — scripts still loaded, `collect` still fired after "Refuz"). Reworked so nothing non-essential loads until "Accept". Two scoped decisions confirmed by user: **(a) gate theMarketer too** (not strictly necessary — signup/double-opt-in is server-side via `/api/add-subscriber`); **(b) self-host both fonts** (removes the `__fontshare_key` cookie and all third-party font requests).

**`src/app/CookieBanner.tsx`** — now the single owner of consent + all tracking scripts.
- Consent values changed to **`"accepted"` / `"denied"`** (was `granted`/`denied`), key unchanged: `kluppi-cookie-consent`.
- GA4 (`G-LNKD7TBG3N`), GTM (`GTM-5673VBFG`) and theMarketer (`ZZRAFU8W`) moved here into a `<ConsentedScripts>` subtree that renders **only when consent === "accepted"** — so they're injected on Accept, or immediately on a later visit if already accepted; never before a choice and never after "Refuz". GA `consent default` now sets `analytics_storage: 'granted'` (only loads post-consent), `ad_*` denied.
- Banner copy updated to requested RO text: "Folosim cookies și tehnologii similare pentru a analiza traficul și a-ți îmbunătăți experiența. Află mai multe." Buttons unchanged ("Refuz" / "Accept").

**`src/app/layout.tsx`** — removed the unconditional `<Script>` blocks for GTM, GA and theMarketer, the `<noscript>` GTM iframe, and the external font `<link>`s (Google Fonts + Fontshare) + their preconnects. Dropped now-unused `next/script` import; added `import "./fonts.css"`. `<head>` is now empty (metadata only); all tracking lives in `CookieBanner`.

**`src/app/fonts.css`** (new) + **`public/fonts/`** (new) — self-hosted woff2: Switzer 200/300/400/500/600 (Fontshare static) and Bricolage Grotesque (Google Fonts variable, `font-weight: 400 800`, latin + latin-ext subsets for Romanian). `@font-face` family names match existing CSS (`"Switzer"`, `"Bricolage Grotesque"`), `font-display: swap`.

**`src/app/themarketer-events.ts`** — `pushDataLayer` now no-ops unless `kluppi-cookie-consent === "accepted"`, so no on-site event (incl. the visitor's email) enters the dataLayer before consent.

**`src/app/page.tsx`** — added a required, **unticked** consent checkbox before the submit button: "Sunt de acord să primesc e-mailuri despre serviciul Kluppi, am citit [Politica de confidențialitate] și accept [Termenii și condițiile]." (the two phrases link to `/confidentialitate` and `/termeni-si-conditii`). New `consent` state; submit button `disabled` until checked; `handleSubmit` also guards (form is `noValidate`) with RO error "Te rugăm să bifezi acordul pentru a continua."; `consent` resets on success.

**`src/app/globals.css`** — added `.kluppi-signup-consent` (flex, **text-align: left**, checkbox beside text) + `.kluppi-signup-consent-box` (accent checkmark) + link styling. Reuses `.kluppi-hero-trust` for the text per request.

**Verification (preview, localhost:3000):**
- *Before any choice:* only self-hosted `/fonts/*.woff2` load; **zero** requests to googletagmanager.com / t.themarketer.com / fontshare / fonts.gstatic. Banner shows; form checkbox unchecked + required, CTA disabled, label left-aligned.
- *After "Accept":* `gtag/js`, `gtm.js` and theMarketer all fire; GA `collect` → 204 with `gcs=G101` (analytics granted, ads denied). localStorage = `accepted`.
- *"Refuz" + reload:* localStorage = `denied`, banner stays hidden, no tracking scripts in DOM, dataLayer empty.
- Ticking the checkbox enables the CTA. `npx tsc --noEmit` clean.

**Not changed (flagged for user):** `src/app/(legal)/politica-cookies/page.tsx` is still placeholder lorem-ipsum — left as-is (out of scope). When the final cookie policy is written it should document: `__sm__c` (theMarketer, now consent-gated, analytics/marketing) and the GA cookies; `__fontshare_key` is gone (fonts self-hosted). Vercel Web Analytics remains cookieless.
**Pre-existing, unrelated:** `@vercel/speed-insights` wasn't installed (in package.json since the SpeedInsights commit); ran `npm install` to restore node_modules so tsc/build pass.

### 2026-06-26 — Footer link text: "Politica de utilizare cookie-uri" → "Politica de cookies" (requested)

**`src/app/page.tsx`** — footer legal link text only; `href="/politica-cookies"` and everything else unchanged. No preview (per user). Shipped directly to main.

### 2026-06-26 — Cookie Policy: final content + layout polish (requested)

Replaced the placeholder cookie policy with the final copy from `Waitlist Cookie Policy.docx`, plus the requested layout changes. (First of the three legal pages — confidențialitate + termeni still placeholder.)

**`src/app/(legal)/politica-cookies/page.tsx`** — full rewrite with the document content:
- H1 → "Politica de cookies" (doc title is all-caps "POLITICA DE COOKIES"; user chose sentence case to match the footer link). Updated line → "Data ultimei actualizări: 26 iunie 2026". Placeholder note removed.
- 11 numbered sections as `<h2>`; subsections 6.1–6.4 as `<h3>`. Lettered enumerations (a., b., …) rendered as `<p>` with `<br/>` (matches the doc's single-paragraph line-break lists). 3 tables (6.1, 6.2, 6.3) each wrapped in `div.tableWrap`. `hello@kluppi.com` is a mailto link.
- `<title>` metadata → "Politica de cookies — Kluppi". **Left `robots: { index:false }`** (still pre-launch — out of the requested scope; flag if indexing should now be enabled).

**`src/app/(legal)/legal.module.css`**
- `.body p` and `.body li` font-size `--fs-body` → **`--fs-small`** (item 5).
- Added `.body h3` for subsections: `font-display`, `color: var(--text)`, `font-weight: 600`, `line-height: 1.2`, `font-size: clamp(1.2rem, 1.05rem + 0.55vw, 1.4rem)` (user's example used `clamp(1.4rem)` which is invalid; made it a proper clamp capped at 1.4rem).
- Added table styles: borders `1px solid var(--hairline)`, `.tableWrap { overflow-x:auto }` + `table { min-width: 40rem }` so wide tables scroll horizontally on mobile instead of overflowing the page (item 7). Header row bold on a faint white fill.

**`src/app/(legal)/layout.tsx`** (shared legal chrome — affects all 3 legal pages)
- Removed the "← Înapoi la site" navbar button (item 1).
- Footer legal nav label "Politica de utilizare cookie-uri" → "Politica de cookies" (consistency with the homepage-footer rename from earlier today).

**Verification (preview, localhost:3000, /politica-cookies):** back button gone; H1/updated/title correct; no placeholder; paragraphs computed at `--fs-small` (~15.3px vs `--fs-body`); h2 = Bricolage/accent, h3 = Bricolage/Cassis/600; table borders = `rgba(53,30,40,0.2)` (`--hairline`). Mobile (375px): tables scroll horizontally (scrollWidth 699 > clientWidth 333) with **no page-level horizontal overflow**. `npx tsc --noEmit` clean. Not committed — awaiting review.

### 2026-06-26 — Cookie Policy heading wrap + wider table columns (requested tweaks)

Previewed on `kluppi-rebrand`; user flagged two things. **`src/app/(legal)/legal.module.css`** only:
- Headings of §4, 5, 6, 9 and subsections 6.1/6.2 were splitting early (e.g. "acordul" / "dumneavoastră" on separate lines) — caused by the global `h1,h2,h3 { text-wrap: balance }` in globals.css. Added **`text-wrap: wrap`** to `.body h2` and `.body h3` so headings fill the full width. (First tried `text-wrap: normal` — *not a valid value* for the shorthand, so it was ignored and `balance` stayed; `wrap` is the greedy default and is correct.)
- Table columns too narrow → bumped `.body table` `min-width` 40rem → **56rem** so cells fit more text per line (still scrolls horizontally when it exceeds the container, on desktop and mobile).

**Verification:** computed `text-wrap: wrap` on all affected headings; §4/§5 now wrap "…dumneavoastră" onto line 1; table scrollWidth 896px. Nothing else touched (rest confirmed impeccable by user). Pushed to `kluppi-rebrand` for re-preview; `main` untouched.

### 2026-06-29 — Terms page subtitle spacing (requested fix)

The subtitle under the "Termeni și condiții" H1 ("privind înscrierea pe lista de așteptare Kluppi") was an `<h2>` inside `.body`, inheriting `.body h2`'s `margin: 2.5rem 0 0.75rem` — the 2.5rem top margin created a weird gap below the title.

**`src/app/(legal)/legal.module.css`** — added a `.subtitle` class: keeps the H2 look (display font, accent color, same clamp size, `text-wrap: wrap`) but with `margin: 0.75rem 0`.
**`src/app/(legal)/termeni-si-conditii/page.tsx`** — subtitle markup `<div className={styles.body}><h2>…</h2></div>` → `<p className={styles.subtitle}>…</p>`.

Scope: only the terms page. Confirmed with the user the other two legal pages have no subtitle, so they were left untouched.

### 2026-06-29 — Confidentialitate H1 fills full width (requested fix)

The "Politica de confidențialitate" H1 was splitting into two even-length lines because `.h1` inherited the global `h1 { text-wrap: balance }`. Added **`text-wrap: wrap`** to `.h1` in `src/app/(legal)/legal.module.css` so the title fills the full width (greedy wrap) before breaking — same fix already applied to `.body h2`/`h3`. `.h1` is shared by all 3 legal pages; the other two titles are short and don't wrap, so only this page is affected in practice. Shipped directly to `main` at user's request.

### 2026-06-29 — Cookie Policy: explicit column widths on all 3 tables (requested)

`src/app/(legal)/politica-cookies/page.tsx`. Set user-specified fixed column widths via `tableLayout: fixed` + `<colgroup>` on all three tables (table 1 already had it; tables 2 & 3 were previously auto-sized):
- **Table 1** (6 cols): 14 / 14 / 20 / 12 / 14 / 14 rem → total 88rem (was 14/16/26/9/10/12 @ 87rem).
- **Table 2** (6 cols): 14 / 12 / 20 / 12 / 14 / 12 rem → total 84rem (was auto, ~76rem).
- **Table 3** (4 cols): 14 / 20 / 12 / 30 rem → total 76rem (was auto, ~76rem).

Shipped directly to `main` at user's request.

### 2026-06-29 — Cookie Policy table 3 column-width tweak (requested)

`src/app/(legal)/politica-cookies/page.tsx` — Table 3 columns 14/20/12/30 → **14 / 22 / 14 / 30 rem** (total 76 → 80rem). Shipped directly to `main`.

## 2026-06-29 — Hero images: monotonic shrink (no size jump below 992px)
Reverted the earlier padding-top lift (commit e873424) — it made things worse.
Real cause (user's diagnosis, confirmed): `webflow.css` bumps each collage image's
width UP at every breakpoint going down — is-image-1 goes 22vw (≥992) → 28vw (≤991)
→ 30vw (≤767/≤479) — so the images jump LARGER just below 992px (≈218px → ≈277px)
instead of continuing to shrink.

**`src/app/globals.css`** — added an override block (template left untouched):
- `@media (max-width: 991px)`: hold each image at its desktop vw (is-image-1/2 22vw,
  is-image-3 20vw, is-image-4 18vw, is-image-5 20vw, is-image-6 18vw). One ≤991 block
  wins over the template's ≤767/≤479 width rules by source order, so it covers all
  smaller widths → rendered px only ever decreases as the viewport narrows.
- `@media (max-width: 479px)`: `.header-image-wrapper { height: auto; }` to drop the
  template's `height:35vw` (it fought the base `padding-top:120%` aspect once widths
  are held smaller); keeps the portrait aspect consistent with every breakpoint.

Scope: only image widths (+ the ≤479 height reset). Positions/padding-top/parallax
left as-is. Desktop (≥992px) untouched.

## 2026-06-29 — Lower hero collage start on the 768–991px band only
**`src/app/globals.css`** — `@media (max-width: 991px)` `.header-image-list` padding-top
`94vh` → `86vh`. Only the 768–991px band is affected: the `@media (max-width: 767px)`
rule (80vh) already overrides this for phones, so they're unchanged. Comment above
updated to match. Scope: this one value only.

## 2026-06-29 — Hero collage 768–991px band: 86vh → 80vh
**`src/app/globals.css`** — `@media (max-width: 991px)` `.header-image-list` padding-top
`86vh` → `80vh` (now matches the ≤767 phone value). Phones/desktop unchanged. Comment updated.

## 2026-06-29 — Hero collage 768–991px band: 80vh → 76vh (shipped to main)
**`src/app/globals.css`** — `@media (max-width: 991px)` `.header-image-list` padding-top
`80vh` → `76vh`. Phones (≤767, 80vh) and desktop unchanged. Comment updated.
Shipped to `main` per user (via merge of main into kluppi-rebrand then fast-forward —
main had diverged with 3 legal/cookie commits not on rebrand; merge realigned both branches).

## 2026-06-29 — Fix: 76vh was applied to the wrong band (correction)
The previous commit accidentally put `76vh` on the `@media (max-width: 767px)` (phone)
block and left `@media (max-width: 991px)` at `80vh` — backwards. Corrected so the
768–991px tablet band is `76vh` and phones stay at `80vh`, as intended. `src/app/globals.css`.

## 2026-06-29 — Hero collage phones (≤767px): 80vh → 74vh (shipped to both)
**`src/app/globals.css`** — `@media (max-width: 767px)` `.header-image-list` padding-top
`80vh` → `74vh`. Tablet band (768–991, 76vh) and desktop unchanged. Comment updated.

## 2026-06-29 — Enlarge hero images on phones (≤479px) — shipped to both
User: images too small on mobile (iPhone 13 Pro ≈390px); desktop 1470→517px is fine
and must stay unchanged. **`src/app/globals.css`** — added per-image width bumps to the
`@media (max-width: 479px)` block (~+6vw): is-image-1/2 22→28vw, is-image-3/5 20→26vw,
is-image-4/6 18→24vw. Scoped to ≤479 so 480px+ (incl. the desktop layout down to ~517px)
keeps the ≤991-block values untouched. height:auto reset retained.

## 2026-06-29 — Reduce hero collage start on phones (≤479px): →60vh — shipped to both
User: reduce mobile padding ~14vh. **`src/app/globals.css`** — added a `@media (max-width: 479px)`
`.header-image-list` padding-top of `60vh` (was inheriting 74vh from the ≤767 block, −14vh).
Scoped to ≤479 so the 480–767 band (incl. desktop down to ~517px, confirmed fine) stays at
74vh. Comment updated.

## 2026-06-29 — Hero phones (≤479): 64vh start + Hero1-reaches-navbar parallax — shipped to both
User: on phones the collage sat a touch high (60vh) and the parallax felt weird/short.
Two changes, both scoped to ≤479 so the 480px+ layout (incl. desktop down to ~517px) is untouched:

1. **`src/app/globals.css`** — `@media (max-width: 479px)` `.header-image-list` padding-top
   `60vh` → `64vh` (collage starts a touch lower). Comment updated.

2. Parallax "mirror desktop" fix. Measured at 390×844: Hero1 starts 540px (64vh) down, but the
   left column only overflowed the viewport by ~150px and the right column by 0, so the
   overflow-based drift barely moved the images and the right column didn't move at all.
   - **`src/app/page.tsx`** (scroll parallax `render`): added a `matchMedia("(max-width: 479px)")`
     branch that, instead of drifting by column overflow, lifts BOTH lists by `padding-top − navbar`
     (= topImg.offsetTop − navbar height) so Hero1 (and Hero5, same padding-top) land exactly at the
     navbar when the pin releases. Desktop/tablet keep the original overflow-based drift untouched.
   - **`src/app/globals.css`** — `@media (max-width: 479px) .header-component { height: 205vh }`
     (template default 150vh) so the larger travel plays out at desktop's gentle ~0.55× scroll ratio
     instead of racing. Comment added.
   Verified via preview DOM at 390×844: at progress=1 the computed shift is 492px and both Hero1 and
   Hero5 tops land at y=48px = navbar bottom (img1AtNavbar=true). tsc --noEmit clean.
   (Couldn't watch the live scroll animation — the preview throttles rAF — but geometry + formula verified.)

## 2026-06-29 — Hero phones (≤479): two list speeds + Hero5 extra drift (fix lockstep) — shipped to both
User: after the prior change all phone images moved in lockstep; wanted the desktop feel
(different speeds) back. Chosen model: mirror desktop (two list speeds + Hero5 extra). Keep
Hero1→navbar anchor + 205vh pin. **`src/app/page.tsx`** only (no CSS change):
- Phone branch: `leftShift = topImg.offsetTop − navbar` (Hero1 reaches navbar, unchanged
  anchor); `rightShift = leftShift × 0.5` (RIGHT_RATIO) so the right list is a distinct,
  slower speed instead of equal to the left (was the lockstep cause).
- Hero5 block: extra drift now also runs on phones at 10vw (PHONE_EXTRA_VW), composing on the
  right-list transform so Hero5 ≠ Hero8; desktop stays 12vw; 480–991 band still no extra.
Verified via preview DOM at 390×844 (rAF throttled in preview, so computed from the exact
formula): at progress=1 travels are left 492 / Hero5 285 / Hero8 246 px (three distinct
speeds), Hero1 lands at y=48=navbar, all images stay on-screen. tsc --noEmit clean.
RIGHT_RATIO (0.5) and PHONE_EXTRA_VW (10) are tuning knobs.

## 2026-06-29 — Phones (≤479): trim band top padding below the hero — shipped to both
User: reduce the empty space between the hero and the next section ("just reduce the
padding"). The next section (.kluppi-band) starts exactly where the 205vh hero track ends
(no margin between); the only literal padding there is the band's own top padding, which the
fluid `clamp(6rem,12vw,10.5rem)` floors at 6rem (96px) on a phone. **`src/app/globals.css`** —
added `@media (max-width: 479px) .kluppi-band { padding-top: 2rem; }` (96px → 32px). Scoped to
≤479; 480px+ keeps the clamp. NOTE for future: the bulk of the felt gap (~342px) is structural
— the collage clearing the lower viewport as it rises to the navbar — not padding; only the
per-image travel change (declined for now) would close that.

## 2026-06-29 — Phones (≤479): pull the next section up to close the hero tail — shipped to both
User: padding trim wasn't enough — "the gap is still huge" (animation is approved, must NOT
change image motion). Measured the end-state at 390×844 (progress=1): Hero1 lands at navbar
(y=48), the lowest image bottom is ~502px, leaving ~342px of empty cream in the lower frame;
the band always lands at the viewport bottom (y=844) at progress=1 regardless of track height,
so shortening the 205vh track only speeds the scrub — it cannot fill the tail. The only fixes
are (a) change image end-positions (= changes the approved motion) or (b) pull the next section
up into the tail. Chose (b). **`src/app/globals.css`** — `@media (max-width: 479px)
.kluppi-band { margin-top: -38vh; }` (kept padding-top: 2rem). The hero (.kluppi-hero) and band
share the same cream bg (rgb 255,240,188) and the collage images paint above (z-index:1), so the
band's content slides up beneath the photos with no seam; at progress=1 the band content now
rests ~53–70px below the lowest image (band box top 844→523). Verified via preview DOM. Scoped
to ≤479; 480px+ unchanged. Image motion (page.tsx) untouched.

## 2026-06-29 — Phones (≤479): loosen the hero-tail margin (-38vh → -32vh) — shipped to both
User: -38vh left too little breathing room (~53px, cramped). Eased the negative margin on
**`src/app/globals.css`** `.kluppi-band` to `margin-top: -32vh`, giving ~104px between the
lowest image and the band content at progress=1 — in line with the band's normal ~96px padding
floor. Verified via preview DOM at 390×844. Magnitude is the tuning knob (larger = tighter).

## 2026-06-29 — Phones (≤479): more breathing room below hero (-32vh → -26vh) — shipped to both
User wanted more breathing room. Eased `.kluppi-band` margin-top to `-26vh` in
**`src/app/globals.css`** → ~155px between the lowest image and the band content at progress=1
(was ~104px). Verified via preview DOM at 390×844.

## 2026-06-29 — Desktop (≥992px): left-align painpoints carousel card to the arrows — shipped to both
User wanted the carousel quote card in `.kluppi-painpoints` left-aligned on desktop so its
left edge lines up with the arrows below it (desktop only, nothing else changed). Added a
`@media (min-width: 992px)` rule in **`src/app/globals.css`** setting
`.kluppi-carousel-card { margin-inline: 0; }` — overrides the default centering margin that
indented the narrower max-width:42rem card from the carousel's left padding edge (where the
arrows sit). No preview per user request.

## 2026-06-29 — Mobile (<560px): center GDPR cookie banner text & buttons — shipped to both
User wanted the cookie-consent banner's text and action buttons centered below 560px browser
width. Added a `@media (max-width: 559.98px)` rule in **`src/app/cookie.module.css`** setting
`.text { text-align: center; }` and `.actions { justify-content: center; }`. Mirrors the
existing 560px breakpoint (above which the card switches to the row layout). No preview per
user request.

## 2026-06-29 — Banners: fluid type + unified spread motion across all widths — shipped
User: the `SplitBanner`s only looked/animated well at ≥1350px — below that the type was too
small (esp. orange `line2`) with abrupt cliffs at 991/767/479, and the sub-992 phase-based
motion felt chaotic vs the desktop spread. Two files:
- **`src/app/SplitBanner.tsx`** (`render()`): deleted the `<992` phase branch and the flat
  24px `maxDrift` cap. All widths now use the desktop *spread* gesture, with per-line travel =
  `min(max(containerWidth − textWidth, 0), innerWidth*0.3)` (new `freeTravel()` helper, reusing
  the `Range` text-measure). So the same spread scales to every width (small travel when text
  fills the row, full when wide). Converge keeps its inward direction, now also `freeTravel`-
  capped on both lines (line1 moves on small screens again — was frozen by the old fit-content).
- **`src/app/globals.css`**: added `white-space: nowrap` to the shared line rule; replaced the
  fixed sizes + ≤991/≤767/≤479 step-downs with one `clamp()` per line — line1
  `clamp(1.6rem, 7vw, 5rem)`, line2 `clamp(2.25rem, 10vw, 7rem)`, converge line1
  `clamp(0.95rem, 4.3vw, 4rem)` — floors sized so the longest fixed string fits one row, caps =
  the old desktop sizes (so ≥~1350px is unchanged). Removed the `max-width:991` edge-flip +
  `fit-content` block and the converge nowrap/≤479 blocks, so both banners rest in the desktop
  layout at every width (spread: dark left / orange right; converge: orange left / dark right).
`npm run build` clean (TS + static gen). No preview per user request.

## 2026-06-29 — Spread banner: settle lines to the navbar logo/menu-icon (more travel) — shipped
User wanted the spread banner's lines to travel further horizontally and, when the banner
reaches the fixed navbar, settle so the dark `line1` left edge aligns to the navbar logo's
left and the orange `line2` right edge aligns to the menu icon's right. In
**`src/app/SplitBanner.tsx`** (spread branch only — converge untouched) the rest position
(progress→1) is no longer the inner-container edge (transform 0); it's now
`settled1 = navbarLogo.left − inner.left` (negative → further left) and
`settled2 = menuIcon.right − inner.right` (positive → further right), measured each frame
from `.navbar-logo` and `.menu-icon` (both visible at all widths: navbar is `data-collapse="all"`,
`position: fixed`, padding `.5rem 5%`). The entrance (progress 0) keeps the existing inward
`freeTravel` pull, interpolating out to the navbar alignment. Falls back to the old inner-edge
rest if the navbar elements aren't found. `npm run build` clean. No preview per user request.

## 2026-06-29 — Mobile nav menu links: smaller + centered
The full-screen nav overlay links were too large on mobile. The Kluppi override
`.navbar-menu .navbar-link` (globals.css) pins font-size to 3rem for *all* widths —
its specificity beats webflow's `@media .navbar-link` step-downs, so mobile never
shrank. In **`src/app/globals.css`** added a `@media (max-width: 767px)` block right
after the nav-menu override: `.navbar-menu .navbar-link` → `font-size: 1.75rem` +
`text-align: center`, and `.navbar-menu .navbar-links-wrapper` → `align-items: center`
(links were inline-block, left-aligned in the column). Desktop unchanged. No preview
per user request.

## 2026-06-29 — Mobile nav links: bump to 2.25rem
1.75rem felt a touch small; raised `.navbar-menu .navbar-link` mobile font-size
to 2.25rem (globals.css `@media max-width:767px`). Centering unchanged. No preview
per user request.

## 2026-06-29 — Nav: "Înscrie-te în club" → pill CTA at end of menu
Moved the "Înscrie-te în club" link to the bottom of the nav overlay list (after
Contact) in **page.tsx** and gave it a `navbar-cta` modifier. New CSS in
**globals.css** `.navbar-menu .navbar-cta`: white text on `var(--accent)` (Dare
Devil), `var(--radius-pill)` radius, `0.5rem 1.5rem` padding so the fill reads as a
button; inherits the existing link font-size. `:hover` pinned white to override the
nav hover recolor. Build clean. No preview per user request.

## 2026-06-29 — Nav CTA: smaller text, proportional padding, hover lift
Tuned the "Înscrie-te în club" pill (globals.css `.navbar-menu .navbar-cta`):
font-size 1.75rem desktop / 1.5rem mobile (down from the 3rem/2.25rem links);
padding switched to em-based `0.9em 1.9em` so the pill keeps the same proportions
as the global `.kluppi-btn` (1.05rem/2.2rem) at any size. Added the `.kluppi-btn`
hover/active animation — `translateY(-2px)` + `0 10px 24px rgba(53,30,40,.3)` shadow
on hover, settle on active, with `prefers-reduced-motion` disabling the lift.
Overrides webflow's `.navbar-link:hover` scale. Build clean. No preview per user request.

## 2026-06-29 — Nav CTA: bump size + add top margin
`.navbar-menu .navbar-cta` font-size 1.75→2rem desktop, 1.5→1.75rem mobile; padding
stays `0.9em 1.9em` so it scales proportionally. Added `margin-top: 1.75rem` to set
the pill apart from the menu links. Build clean. No preview per user request.

## 2026-07-06 — CLAUDE.md rewritten in English (merged, not replaced)
Rewrote **CLAUDE.md** per Andra's request: all content of the old Romanian file
carried over (Node 20+ / `nvm use 22`, section-component map, design tokens with
the deliberate `#f5531c` accent, webflow.css hands-off rule, don't-read-LOGBOOK
rule, token-economy tip) and translated to English. Added: strict branch workflow
(`kluppi-rebrand` → preview; `main` fast-forward only on explicit "ship it"),
legal pages `(legal)` + `CookieBanner.tsx`, theMarketer API route map, analytics
IDs in `layout.tsx`. Updated one stale fact: signup form now posts to
`/api/add-subscriber` (the old `/api/subscribe` Vercel KV route was removed
2026-06-25). Universal working rules (scope, logbook, recap, no previews, plain
language) moved to the global `~/.claude/CLAUDE.md` so they aren't duplicated here.

## 2026-07-09 — Cody onboarding: AGENTS.md + first task brief
- **Files:** `AGENTS.md` (new), `tasks/01-about-page.md` (new). Not committed yet — will be committed together with reviewed task work.
- **What:** Rulebook for Codex ("Cody") mirroring CLAUDE.md rules (scope discipline, branch workflow, legal-copy freeze, report format), plus the brief for the /despre About page (SiteChrome extraction + story page, RO copy included).
- **Why:** New workflow — Claude plans/reviews, Cody executes; About page is the first end-to-end test.

## 2026-07-09 — Task 01 About page

- Files touched: src/app/SiteChrome.tsx; src/app/(legal)/layout.tsx; src/app/despre/page.tsx; src/app/despre/despre.module.css; LOGBOOK.md
- What: Added the /despre About page and extracted the static header/footer chrome into shared SiteChrome.
- Why: Reuse identical site chrome for legal and About pages while adding the pre-launch brand story page.

## 2026-07-09 — Task 01 review fixes

- Files touched: src/app/despre/page.tsx; LOGBOOK.md
- What: Corrected About page CTA text, Romanian closing quote, and robots metadata comment.
- Why: Addressed review feedback for Task 01.

## 2026-07-10 — Task 02: About page content
- Files: `src/app/despre/page.tsx`, `src/app/despre/_components/about-content.tsx`, `src/app/despre/despre.module.css`
- What: Rebuilt `/despre` with the approved Romanian copy, homepage-style sections, card grid, and client-side scroll reveal effect.
- Why: Replace the Task 01 placeholder with the final pre-launch About page.

2026-07-10 — Files: src/app/parteneri/page.tsx, src/app/parteneri/_components/partners-content.tsx, src/app/parteneri/parteneri.module.css, src/app/api/partner-inquiry/route.ts, src/app/despre/_components/about-content.tsx. What: Added the noindex partners page, inquiry form, FAQ accordion, and email API route; updated the About partner link. Why: Give brands a secure way to apply to join Kluppi.

2026-07-10 — src/app/SavingsSimulator.tsx, src/app/savings-simulator.module.css, src/app/page.tsx, LOGBOOK.md — Added the interactive savings simulator and homepage placement so visitors can estimate annual Kluppi savings before joining.

## 2026-07-14 — Hero collage min-height floor for Instagram in-app browser
- File: src/app/globals.css
- What: Added `@media (max-width: 390px)` rule setting `.header-image-list` padding-top to `max(64vh, 35rem)` (floors the collage start so it can't ride up into the signup line when Instagram's short in-app browser collapses 64vh).
- Why: Reported overlap when opening kluppi.com via Instagram. Scoped to ≤390px per instruction (no change above 390px). JS parallax (page.tsx) reads real rendered padding-top, so Hero1 still anchors to the navbar; only rise rate shifts slightly.
- Shipped to main (a700ab1). Note: 391–479px phones intentionally left unchanged.

## 2026-07-15 — Double opt-in confirmation page
- Files: src/app/confirmare-abonare/page.tsx, src/app/confirmare-abonare/confirmare-abonare.module.css, LOGBOOK.md
- What: Added a static `/confirmare-abonare` page with the approved Romanian confirmation copy, Instagram and Facebook links, and the existing Kluppi header and footer.
- Why: Give confirmed waitlist subscribers a clear destination after completing double opt-in instead of returning them to the homepage.

## 2026-07-15 — Confirmation-page copy refinement
- Files: src/app/confirmare-abonare/page.tsx, LOGBOOK.md
- What: Changed “Până lansăm” to “Până atunci” and moved the social profile links into their own paragraph.
- Why: Improve the rhythm and readability of the post-confirmation message.

## 2026-07-15 — Final banner fit on narrow phones
- Files: src/app/globals.css, LOGBOOK.md
- What: Reduced only the final split banner's minimum type sizes below 480px so both animated phrases remain fully visible; the converge banner and wider layouts are unchanged.
- Why: The final banner was clipped horizontally on a Galaxy Z Flip5 inside Instagram's browser.

## 2026-07-15 — Hide savings simulator from the waitlist page
- Files: src/app/page.tsx, LOGBOOK.md
- What: Removed the savings simulator import and rendered section from the current waitlist homepage while retaining its standalone component and styles for future use.
- Why: The simulator belongs to the future full marketing site, not the current pre-launch waitlist page.

## 2026-07-15 — First-banner phone fit and production page gating
- Files: src/app/globals.css, src/app/despre/page.tsx, src/app/parteneri/page.tsx, LOGBOOK.md
- What: Added narrow-phone type sizes for the first animated banner and made the About and Partners pages return 404 on Vercel production while remaining available on the protected preview for post-launch work.
- Why: Prevent first-banner clipping on a narrow Samsung/Instagram viewport and keep post-launch pages off the current public waitlist site.

## 2026-07-16 — AGENTS.md: direct tasks from Andra
- **Files:** AGENTS.md
- **What:** Added a "Direct tasks from Andra" bullet to the task system section: chat requests from Andra count as briefs, all other rules unchanged, Claude review still gates shipping.
- **Why:** Andra will now work with Cody directly on website/UX tasks, and the old wording ("execute written briefs — nothing else") forbade that.

## 2026-07-16 — AGENTS.md: gate-by-default rule for post-launch pages
- **Files:** AGENTS.md
- **What:** New hard rule: every page not meant for the live waitlist site ships with the production notFound() gate + noindex from its first commit (pattern from src/app/despre/page.tsx). Gates come off only on explicit brief instruction.
- **Why:** The -rebrand branch reached main on 2026-07-14 and exposed post-launch pages; Andra chose gate-by-default (over disabling auto-deploy) to keep the branch always safe to ship.

## 2026-07-16 — Referral redirect route
- **Files:** src/app/r/[code]/route.ts
- **What:** Added a dynamic referral route that validates eight-character codes and redirects to the app signup page.
- **Why:** Shared member referral links must safely carry valid codes to signup while keeping the pre-launch route unavailable in production.

## 2026-08-03 — DOI confirmation page: expanded copy
- **Files:** src/app/confirmare-abonare/page.tsx, src/app/confirmare-abonare/confirmare-abonare.module.css
- **What:** Replaced the short confirmation message with the full welcome copy (what Kluppi is, "Dar, de ce?", "Bine...", "Și până atunci?" sections), added bold emphasis, an `.subtitle` H2 style and a `strong` weight rule; switched `.main` to top alignment because the page is now longer than a viewport. Instagram/Facebook links unchanged.
- **Why:** Andra wanted the post-confirmation page to explain the club and set expectations, not just confirm the address.

## 2026-08-03 — CLAUDE.md refresh
- **Files:** CLAUDE.md
- **What:** Committed the pending rewrite (Romanian → English, stale `/api/subscribe` KV route replaced with the theMarketer `add-subscriber` flow, Bricolage Grotesque added, branch workflow + accent-colour rules documented) and corrected the analytics line: GA4/GTM/theMarketer are consent-gated in CookieBanner.tsx, not loaded from layout.tsx.
- **Why:** The committed instructions pointed at an API route that no longer exists, and the draft misplaced the analytics scripts in a way that would have invited breaking cookie consent.

### 2026-09-17 — Stage versioned subscription Terms archive
- Files: `src/app/(legal)/termeni-si-conditii/2026-09-17/page.tsx`, `src/app/(legal)/termeni-si-conditii/2026-09-17/terms.md`, `LOGBOOK.md`.
- Added a production-gated, noindex page for the approved 17 September subscription Terms at a separate URL, preserving the live waitlist Terms. The Markdown source is byte-identical to Andra's lawyer-approved file; the page renders it without adding a dependency. This gives the app a version-specific target before publication.

### 2026-09-18 — Make the approved September Terms route public on release
- Files: `src/app/(legal)/termeni-si-conditii/2026-09-17/page.tsx`, `LOGBOOK.md`.
- Removed the preview-only production 404 gate after Andra clarified that this approved versioned Terms page is meant to be publicly reachable. The original waitlist Terms route remains unchanged. A local production build serves both routes with HTTP 200; publication still depends on deployment.

## 2026-09-18 — Temporary marketing preview gate
- Files: `src/proxy.ts`, `src/app/despre/page.tsx`, `src/app/parteneri/page.tsx`, `LOGBOOK.md`.
- Replaced production-only 404s for About and Partners with route-scoped HTTP Basic authentication. The gate also covers the partner inquiry endpoint and reserves `/2` for the requested homepage preview. It requires `SITE_GATE_PASSWORD` in the deployment environment and fails closed when unset; the public waitlist remains open.
- Why: Andra requested live, password-protected previews before launch without publishing the pages openly. The `/2` page itself awaits the source of the updated homepage.

## 2026-09-18 — Protected homepage preview at /2
- Files: `src/app/2/page.tsx`, `src/app/2/HomePreview.tsx`, `src/app/SavingsSimulator.tsx`, `LOGBOOK.md`.
- Added a noindex `/2` preview copied from the current homepage, with the existing savings calculator, signup CTAs pointing to the member app, and no waitlist form. The public `/` source remains unchanged.
- Why: Andra requested a live, password-protected homepage preview alongside protected About and Partners pages before launch; the route is covered by the existing preview proxy.

## 2026-09-20 — New permanent subscription Terms archive
- Files: `src/app/(legal)/termeni-si-conditii/2026-09-20/page.tsx`, `src/app/(legal)/termeni-si-conditii/2026-09-20/terms.md`, `LOGBOOK.md`.
- Added a public, noindex versioned page containing Andra's corrected September 20 Terms byte-for-byte. It preserves the September 17 archive for historical acceptances and leaves the waitlist Terms at the original URL.
- Why: unused referral credit now survives a return to Free while the account remains open.

## 2026-09-22 — Terms links point at the 2026-09-20 archive

**Files:** `src/app/SiteChrome.tsx`, `src/app/page.tsx`, `src/app/2/HomePreview.tsx`.

Andra, 2026-09-22: "update the T&Cs link with the Sept 20th version, for now."

`/termeni-si-conditii` still serves the WAITLIST terms — verified by fetching it:
"Data ultimei actualizări: 26 iunie 2026", no Kluppi+, no pricing, no referral
chapter, and §4 states that joining the list is not a subscription. So every
general "Termeni și condiții" link was handing visitors the wrong document.
Those three now point at `/termeni-si-conditii/2026-09-20`, the membership
contract — the same URL the app's compliance footer uses. This matters for the
Netopia compliance pack, which gates live payment activation.

⚠️ **The waitlist consent checkbox (`page.tsx:605`) was deliberately NOT
changed.** It reads "…am citit Politica de confidențialitate și accept Termenii
și condițiile" inside the form that posts to `add-subscriber` (theMarketer,
`Waitlist` tag). That consent is for joining the waiting list, and the waitlist
terms are the correct document for it — pointing it at the membership contract
would have people accept a paid subscription agreement they are not entering.
Andra's own 2026-09-19 ruling says the June text is the waitlist document.

⚠️ **"For now" is literal.** Revert all three to the bare `/termeni-si-conditii`
once that page is replaced with the final membership terms (LAUNCH_PLAN A4),
or the site will be pinned to a dated archive forever.

`npx tsc --noEmit` EXIT=0 (after clearing the iCloud " 2" artifacts under
`.next/`, which otherwise report four phantom errors).

**NOT DEPLOYED.** This is on `kluppi-rebrand`. www.kluppi.com serves `main`, and
per this repo's rules `main` is fast-forwarded only on Andra's explicit "ship
it". Nothing changes for a visitor until that happens.

## 2026-09-23 — kluppi-rebrand ↔ main divergence ended (merge 3ebda47)
- **Files:** none beyond the merge (LOGBOOK: one blank-line conflict, kept the separator).
- **What:** Merged `origin/main` into `kluppi-rebrand`. `main` had five commits that exist on this branch only as cherry-picked copies under different SHAs, so a fast-forward of `main` was impossible and the 2026-09-22 Terms-link ship had to be a cherry-pick. `main` is now an ancestor of this branch again: the next "ship it" is a plain `git merge --ff-only`.
- **How to read what is unshipped — use CONTENT, not the commit list.** `git log main..kluppi-rebrand` still lists ten commits, and `git cherry` marks all ten `+`, because the cherry-picks were not byte-identical patches (their LOGBOOK context differs). Both are misleading. The truthful measure is `git diff --stat main kluppi-rebrand`, which on 2026-09-23 is five files: `src/app/r/[code]/route.ts` (gated to `notFound()` in production), `tasks/05-referral-redirect.md`, `CLAUDE.md`, `AGENTS.md`, `LOGBOOK.md`. The DOI confirmation copy (`d450c44`) is already live — it shipped through `2091fc3`.
- **Why:** Andra, 2026-09-23: "tidy up the divergence on kluppi-rebrand". The phantom list survives until the next fast-forward, when `main` absorbs both SHAs of each pair; ending it sooner would mean rewriting published history (force-push), which was not done.
- **Rule going forward:** ship by fast-forwarding `main` to this branch, never by cherry-picking onto `main` — cherry-picks are what created the divergence.

## 2026-09-30 — Vercel Web Analytics + Speed Insights behind "Accept" (post-launch site, kluppi-rebrand)
- `src/app/layout.tsx`: `<Analytics />` and `<SpeedInsights />` removed from the always-on layout; comment
  lists them with GA/GTM/theMarketer as consent-gated, with the lawyer's reason.
- `src/app/CookieBanner.tsx`: both rendered inside `ConsentedScripts` (only when consent === "accepted").
- Why: the lawyer (2026-09-29/30) — a cookieless script that sends browser information still needs consent
  under Legea 506/2004 art. 4(5)–(6); Andra agreed for both tools (2026-09-30). Done by Claude (not Cody),
  on the post-launch branch only: `main` (waitlist, its own older policy) is unchanged.
- Consequence for the app: the admin dashboard's "Visited the site" (Vercel Web Analytics on kluppi.com)
  will count only visitors who accepted, once this site is live.
- `npm run build`: compiled, 21/21 pages.

## 2026-09-30 — Date fix
Files: `src/app/CookieBanner.tsx`, `tasks/06-vercel-analytics-behind-consent.md`, `LOGBOOK.md`. The Speed Insights/Web Analytics consent change was dated 2026-10-01; it was made 2026-09-30. Comment/record dates corrected, no behaviour change.

## 2026-09-30 — Next.js 16.2.9 → 16.3.8 (kluppi-rebrand only)
Files: `package-lock.json`, `CLAUDE.md`. Critical advisory GHSA-vcvr-r3jv-pc5j (RCE in `next/og` ImageResponse, 16.2.0–16.3.5); the site does not use `next/og`, so exposure was low. `npm update next` (package.json keeps `"latest"`): audit 8 → 4, the remaining 4 are build-tool packages (brace-expansion, browserslist, js-yaml, baseline-browser-mapping), unchanged. The live waitlist (`main`) is NOT upgraded, by Andra's choice. tsc + `npm run build` green. CLAUDE.md: corrected the stale line saying Vercel Analytics loads from layout.tsx (it is consent-gated since task 06).

## 2026-09-30 — Dated policy archives (post-launch): /confidentialitate/2026-09-30, /politica-cookies/2026-09-30
Files: `src/app/(legal)/LegalDocument.tsx` (new), `src/app/(legal)/confidentialitate/2026-09-30/{page.tsx,policy.md}`, `src/app/(legal)/politica-cookies/2026-09-30/{page.tsx,policy.md}`.
- Andra: dated URLs like the T&Cs archive, linked from the app footer. Same pattern: the lawyer's Markdown file is published byte-for-byte (cmp-identical to ~/Downloads/Kluppi App * Policy.md), noindex, one folder per approved version.
- `LegalDocument` renders headings, paragraphs, lists, pipe tables (existing `.tableWrap` styles), bold/italic, https links, escapes and entities; drops HTML comments (the lawyer's "de eliminat înainte de publicare" notes). Terms archives untouched. Each page reads its file with a literal path (a prop-built path made Turbopack trace the whole project).
- ⚠️ **policy.md is TONIGHT'S DRAFT** ("proiect pentru revizuire", 9 bracketed gaps). Andra chose to wait for the lawyer's final: replace both policy.md files (and the folder date if the final is dated differently) BEFORE anything goes to `main`. Andra has approved shipping the final to live `main` ("Yes, ship to live"), then the app footer links switch to these URLs.
- Verified: build clean (no warnings); rendered HTML: privacy 10 sections/2 tables/28 rows, cookies 11 sections/4 subsections/3 tables/13 rows, zero leaked `**`, `|---`, comments, escapes or entities.
- Also: `.next` held 375 iCloud "… 2" duplicate files that broke `tsc`; cleared (gitignored cache).

## 2026-09-30 — Final policies published to the dated archives
Files: `src/app/(legal)/confidentialitate/2026-09-30/policy.md`, `src/app/(legal)/politica-cookies/2026-09-30/policy.md`.
- Replaced tonight's drafts with the lawyer's finals (~/Downloads/Kluppi * Policy — Publish.md, byte-identical): no "proiect", no brackets, no internal notes; still dated 30 septembrie 2026, so the URLs stay /2026-09-30.
- Andra: "The final versions are in Downloads, publish them" → also copied onto `main` (live, auto-deploys), as approved ("Yes, ship to live"). Only the two dated folders + `LegalDocument.tsx` go to main; the waitlist's own /confidentialitate and /politica-cookies pages and links are untouched.
- Verified: build clean; rendered pages 10/11 sections, 2/3 tables, zero leaked markup or brackets.

## 2026-10-01 — Privacy archive replaced: /confidentialitate/2026-09-30 → /2026-10-01
Files: `src/app/(legal)/confidentialitate/2026-10-01/{page.tsx,policy.md}` (moved from 2026-09-30), `src/app/(legal)/LegalDocument.tsx` (comment example).
- Andra: "we have an updated Privacy Policy, please implement that one (you can delete yesterday's URL) and use it in the footer". New text = ~/Downloads/Kluppi Privacy Policy — Publish.md (1 octombrie 2026), byte-identical. Adds Partner representatives + online-approval records (legal basis row, recipients, retention: contract + 3 years, rights). The app has NO online partner-approval feature yet; the policy only covers it conditionally — when built, it must record exactly what §2(i) lists (no more, e.g. no IP) on the providers §5 names.
- Yesterday's /confidentialitate/2026-09-30 is deleted, as asked. The cookie archive (/politica-cookies/2026-09-30) is unchanged.
- Removed 8 untracked iCloud "… 2" duplicates from the source tree (each cmp-identical to a committed file, none ever committed).
- Verified: build clean; rendered page 10 sections, 2 tables, 30 rows, no leaked markup, "1 octombrie 2026" present.

## 2026-10-01 — Partnership Terms archive: /termeni-parteneri/2026-10-01 + PDF
Files: `src/app/(legal)/termeni-parteneri/2026-10-01/{page.tsx,terms.md}` (new), `public/legal/kluppi-termeni-parteneriat-2026-10-01.pdf` (new), `scripts/build-legal-pdf.mjs` (new), `src/app/(legal)/LegalDocument.tsx` (optional download link), `src/app/(legal)/legal.module.css` (`.download`).
- Andra: partners accept "the partnership T&Cs … we will need to host them on a dedicated URL too … The Terms URL should have a download button". T&Cs art. 4.2/4.7 require a stable link from which they can be read and downloaded.
- terms.md = ~/Downloads/Termeni și Condiții de Parteneriat Kluppi.md byte-for-byte (sha256 277c2c30…). PDF built from the same file with `node scripts/build-legal-pdf.mjs <md> <pdf>` (Chrome headless, site fonts, A4, 18 pages); checked page 1 visually (diacritics OK). Regenerate only for a NEW dated version.
- Verified: build clean; page 6 chapters / 26 articles, no leaked markup, noindex, "Descarcă PDF" link with `download`.
- ⚠️ iCloud again created "… 2" duplicates (tasks/*, .next/cache) — the cache copies broke `next build` ("Failed to open database"). Removed (cmp-identical / cache).

## 2026-10-01 — Partnership Terms page in the partner palette (Arctic 50 + Electric)
Files: `src/app/globals.css` (tokens `--arctic-50`, `--electric`; `body:has(.theme-partner)` theme), `src/app/SiteChrome.tsx` (`theme="partner"` → class + Electric logo), `src/app/(partner-legal)/layout.tsx` (new), `src/app/(partner-legal)/termeni-parteneri/2026-10-01/*` (moved from `(legal)`; URL unchanged), `public/logo-electric.svg` (new), `public/brand/kluppi-logo-electric.png` (new, 520×200 transparent — for partner e-mails), `scripts/build-legal-pdf.mjs` (optional accent arg), `public/legal/kluppi-termeni-parteneriat-2026-10-01.pdf` (rebuilt with Electric headings; same text).
- Andra: "Only here, the background should be Arctic 50 … and Dare Devil should be Electric (both texts, buttons, and Kluppi logo)" — Electric is the palette for partners.
- Scoped: only pages whose chrome carries `.theme-partner`. Verified in the build: that page has the class and 0 orange logos; /confidentialitate has neither the class nor the Electric logo; compiled CSS contains the theme rule.

## 2026-10-01 — Local: .next → .next.nosync (iCloud), duplicates removed again
No tracked file changed. `.next` is now a symlink to `.next.nosync` (ignored via `.git/info/exclude`) so iCloud Drive stops syncing the build cache (meta-review #19 proposal I, Andra approved). Three iCloud " 2" copies had reappeared (`src/app/r/[code]/route 2.ts`, two `tasks/* 2.md`) — each cmp-identical to HEAD, removed. They will keep coming back while the repo lives in iCloud-synced Documents.

## 2026-10-01 — App legal pages on Lemon Sorbet 50; partner Terms: "Descarcă PDF" in the header
Files: `src/app/(app-legal)/layout.tsx` (new) + the four dated archives moved under it from `(legal)` (`confidentialitate/2026-10-01`, `politica-cookies/2026-09-30`, `termeni-si-conditii/2026-09-17`, `…/2026-09-20`; URLs unchanged, import paths updated), `src/app/SiteChrome.tsx` (`theme` "partner" | "app-legal", optional `headerAction`), `src/app/globals.css` (`--lemon-50`, `body:has(.theme-app-legal)`, `.navbar-action`), `src/app/(partner-legal)/termeni-parteneri/2026-10-01/page.tsx` (renders its own chrome with the header button; the button under the date is gone), `src/app/(partner-legal)/layout.tsx` (removed).
- Andra: "Only on the Partner terms page, I'd like the \"Descarcă PDF\" button to appear in the header, on the right side, symmetrical to the logo" and "The Kluppi app Privacy Policy, Cookie Policy, and T&Cs (NOT the Waitlist ones) can have a Lemon Sorbet 50 background".
- Verified in the build: partner Terms → theme-partner + header button; the four app archives → theme-app-legal; the undated waitlist pages → no theme, no button.

## 2026-10-05 — Repo moved out of iCloud: `~/Documents/Kluppi_repo` → `~/Developer/Kluppi_repo`
- Copied with `rsync -a` (without `node_modules`, `.next*`), verified identical (`diff -rq` 0 differences, `git fsck` clean, same HEAD 7621c51), `npm ci`, `tsc` 0, build OK. `CLAUDE.md`: the path mention updated. The leftover `data/email-landing-page` folder held only `node_modules`, a `.next` build and two generated files, so only those two files came along. Old folder renamed `~/Documents/Kluppi_repo.OLD-moved-2026-10-05` for Andra to delete. Full account: kluppi-app LOGBOOK, same date.
## 2026-09-30 — Dated privacy + cookie policy archives published (live)
Files: `src/app/(legal)/LegalDocument.tsx`, `src/app/(legal)/confidentialitate/2026-09-30/{page.tsx,policy.md}`, `src/app/(legal)/politica-cookies/2026-09-30/{page.tsx,policy.md}` — copied from `kluppi-rebrand` (e546855).
- Andra: "The final versions are in Downloads, publish them" (live approved: "Yes, ship to live"). New dated, noindex pages for the post-launch policies, linked from the Kluppi app footer. The waitlist's own /confidentialitate and /politica-cookies pages and every waitlist link are unchanged.

## 2026-10-01 — Privacy archive replaced: /confidentialitate/2026-09-30 → /2026-10-01 (live)
Files: `src/app/(legal)/confidentialitate/2026-10-01/{page.tsx,policy.md}` (yesterday's 2026-09-30 folder removed), `src/app/(legal)/LegalDocument.tsx` — from kluppi-rebrand c34429f. Andra: "please implement that one (you can delete yesterday's URL)". Waitlist pages and links unchanged.

## 2026-10-01 — Partnership Terms archive live: /termeni-parteneri/2026-10-01 + PDF
Files: `src/app/(legal)/termeni-parteneri/2026-10-01/*`, `public/legal/kluppi-termeni-parteneriat-2026-10-01.pdf`, `scripts/build-legal-pdf.mjs`, `src/app/(legal)/LegalDocument.tsx`, `src/app/(legal)/legal.module.css` — from kluppi-rebrand fcf10b5. For the app's partner offer-approval flow (Andra, 2026-10-01). Nothing else on the waitlist site changes.

## 2026-10-01 — Waitlist footer Terms link back to the waitlist Terms (live)
Files: `src/app/SiteChrome.tsx`, `src/app/page.tsx`.
- Andra: "the current Waitlist website has the app T&Cs linked in the footer, which is wrong. Please fix this". Reverts the 2026-09-22 "for now" change (4138fc4): the legal-page footer (SiteChrome) and the homepage footer now link `/termeni-si-conditii` (waitlist terms, 26 iunie 2026) again, matching the privacy/cookie links beside them. The /2 post-launch homepage preview keeps the app archive link (right document for that design). kluppi-rebrand is untouched (at launch it links the app documents).

## 2026-10-01 — Partnership Terms page in the partner palette (live)
From kluppi-rebrand 140231a: `/termeni-parteneri/2026-10-01` now uses Arctic 50 + Electric (texts, download button, logo), only that page (`body:has(.theme-partner)`, `(partner-legal)` layout); PDF rebuilt with Electric headings (same text); `public/brand/kluppi-logo-electric.png` added for partner e-mails. Andra: "Only here, the background should be Arctic 50 … and Dare Devil should be Electric". The waitlist pages are unchanged.

## 2026-10-01 — App legal pages on Lemon Sorbet 50; partner Terms PDF button in the header (live)
From kluppi-rebrand 7621c51. The four dated archives of the APP's documents (`/confidentialitate/2026-10-01`, `/politica-cookies/2026-09-30`, `/termeni-si-conditii/2026-09-17` and `/2026-09-20`) moved to a `(app-legal)` route group with a Lemon Sorbet 50 ground (URLs unchanged); `/termeni-parteneri/2026-10-01` shows "Descarcă PDF" in the header, opposite the logo. Andra, 2026-10-01. The waitlist's own pages are unchanged.

## 2026-10-06 — Waitlist page moved from `/` to `/waitlist` (Andra)
- **Files:** `src/app/page.tsx` → `src/app/waitlist/page.tsx` (moved; section imports now `../`); header logo on that page is no longer a link; its footer "Termeni și condiții" link points to the waitlist Terms `/termeni-si-conditii` again (the branch had the app archive there; `main` already had the waitlist link). `next.config.ts`: TEMPORARY redirect `/` → `/waitlist` (307, keeps the query string) until the new home page exists — delete it in the change that adds `src/app/page.tsx`. `src/app/despre/_components/about-content.tsx`: two buttons `/#contact` → `/waitlist#contact`. `CLAUDE.md`: the page's location.
- **Why:** Andra, 2026-10-06 — for Netopia's POS check the home page of kluppi.com becomes the post-launch page (plans, prices, app Terms, ANPC/Netopia footer; her design is coming), the app stays gated, and the waitlist lives at `/waitlist` with its own header and footer and the only signup form.
- **Checked:** tsc 0; build OK (`/waitlist` listed); on the built site `/?utm_source=x` → 307 `/waitlist?utm_source=x`, `/waitlist` 200, logo not a link, both Terms links `/termeni-si-conditii`.
- **Not shipped:** on `kluppi-rebrand` only. ⚠️ `main` and `kluppi-rebrand` have DIVERGED (6 commits only on main, 25 only here), so going live is not a fast-forward — decide how with Andra when she says "ship it".
- **Shipped to `main` 2026-10-06** on Andra's "ship the /waitlist": this one commit was cherry-picked onto `main` (9dcb2b5); the other preview-only commits stay here.
- **Shipped to `main` 2026-10-06** on Andra's "ship the /waitlist": this one commit cherry-picked onto `main` (the other preview-only commits stay on `kluppi-rebrand`).

## 2026-10-06 — New home page from Andra's design ("Kluppi website redesign.zip", Home.html)
- **Files (new):** `src/app/page.tsx` (assembled from `src/app/2/HomePreview.tsx`'s behaviour code + the design's content), `src/app/HomeSimulator.tsx` (yearly amounts per category, result card), `src/app/HomePlans.tsx` (Gratuit / Kluppi+ 220 lei an / Kluppi+ 22 lei lună), `src/app/HomeFooter.tsx` (Netopia + ANPC SAL badges, trader identification, the APP's dated legal links), `src/app/home.css`, `public/netopia-payments.svg`, `public/anpc-sal.png` (copied from kluppi-app).
- **Files (changed):** `HowItWorks.tsx` and `BenefitsCards.tsx` take optional content (default = the waitlist wording, so `/waitlist` is unchanged); `globals.css` two tokens (`--lemon`, `--tone-alt`); `next.config.ts` — the temporary `/` → `/waitlist` redirect removed; `CLAUDE.md`.
- **Why:** Andra, 2026-10-06 — kluppi.com becomes the page Netopia checks (prices, plans, company details, ANPC, app Terms); the app stays gated; every button leads to `app.kluppi.com/signup`.
- **Checked:** tsc 0; build OK; on the built site `/` carries the design's headings, prices, footer links (all three dated legal pages answer 200) and no waitlist wording, `/waitlist` keeps its own steps and form; off-screen renders at 1440 and 390 px of the simulator, plans and footer match the design, no horizontal overflow.
- **Open for Andra:** the design links "Parteneri" and "Despre noi" (and the FAQ's "aici") to `/parteneri` and `/despre`, which are password-gated on the live site; the root page title/description still carries the waitlist description; the simulator's 10% and default amounts are the design's; LinkedIn is not in the design's footer. On `kluppi-rebrand` only — not shipped.

## 2026-10-06 — Home page: Andra's four answers
- `src/app/page.tsx`: "Parteneri" and "Despre noi" removed from the menu for now ("Hide the links for now" — both pages are still password-gated on the live site); the FAQ answer "Am un brand…" gives partners@kluppi.com instead of linking `/parteneri` (wording proposed, awaiting her confirmation).
- `src/app/HomeSimulator.tsx`: every slider 0–10.000 lei a year, starting at 500 (result with the defaults: 80 lei).
- `src/app/HomeFooter.tsx`: LinkedIn kept ("No, keep LinkedIn as well").
- `src/app/layout.tsx`: new default description for search engines and link previews (proposed, awaiting her confirmation); new `src/app/waitlist/layout.tsx` keeps the waitlist page's previous title and description.
- tsc 0, build OK; checked on the built site. On `kluppi-rebrand` only.
- **Shipped to `main` 2026-10-06** on Andra's "ship it" (she confirmed the description, the FAQ answer and the plan perks against the Terms): the home page commits were cherry-picked onto `main`; the other preview-only commits stay here.

## 2026-10-19 — Home page reordered to Andra's design (Home.html, 2026-10-19)
**Files:** `src/app/page.tsx`, `src/app/AdvCarousel.tsx` (new), `src/app/adv-carousel.css` (new), `src/app/HomePlans.tsx`, `CLAUDE.md`.
**What:** the "De câte ori ai…" pain-points section became the banner "Înainte să cumperi, / verifică Kluppi." with its button (SplitBanner); the savings simulator became the receipts carousel "Cât poți economisi cu Kluppi?" (4 illustrative receipts, swipe/arrows/segments, count-up, reduced-motion aware); order now hero → band → banner → benefits → carousel → how it works → "pentru tine dacă" → plans → FAQ → closing banner → footer; no section alternates its background (the design dropped every `tone-alt`); „de neratat” quotes. Kept on purpose: footer untouched (Netopia-approved; file md5 e4d6a5797e55b4f1097b62387eb2c674 before and after), the two hidden menu links, the FAQ brand answer with partners@kluppi.com (the /parteneri page is still hidden). Text compared with the design's line by line. `HomeSimulator.tsx` kept but unused.
**Why:** Andra's 2026-10-19 design update. tsc + `npm run build` pass.
- 2026-10-19 — Home carousel now moves on by itself every 5 s (Andra), paused on hover/touch/keyboard focus, restarted after any manual move, off with reduced motion and in a hidden tab; plans price written "18.33" to match the app (Andra). Files: `src/app/AdvCarousel.tsx`, `src/app/HomePlans.tsx`. Footer md5 unchanged. tsc + build pass.
- 2026-10-19 — Carousel arrows/segments were invisible for Andra: her ad blocker hid them — EasyList line 9246 is `##.adv-bar`, and the design named the carousel's parts `adv-…`. Renamed every class to `rcpt-…` (receipt) in `AdvCarousel.tsx` + `adv-carousel.css` (comment says why). Checked: all 215 classes and 8 ids on the built home page against EasyList's 13,196 generic hide rules — no hits. Locally at 1000 px: bar 880×48, 2 arrows, 4 segments, autoplay 1 → 2 after 5 s. tsc + build pass; footer md5 unchanged.
- 2026-10-19 — Removed the "De câte ori ai…" section from the waitlist page too (Andra). `src/app/waitlist/page.tsx`. Shipped to production with the home page as main c4b463c (four home files + this one copied onto main; the branches have diverged).

## 2026-10-22 — one number format: commas for thousands, dots for bani (Andra)
**Andra:** "stop trying to format things the Romanian way … I want everything, like in terms of punctuation, to be the same everywhere" (app, SuperAdmin, website, e-mails); "Use commas to separate thousands and dots to separate subunits" — as Oblio prints (1,234.50 lei).
**Files:** `src/app/SavingsSimulator.tsx`, `src/app/HomeSimulator.tsx` (formatter `ro-RO` → `en-US`, so 1.200 → 1,200), `src/app/AdvCarousel.tsx` ("1.200 lei" → "1,200 lei", twice), `src/app/despre/_components/about-content.tsx` ("Fără 21,99" → "Fără 21.99"). Legal pages not touched. `npm run build` exit 0; `npm run lint` is broken independently (`next lint` no longer exists in this Next version — exits 1 before this change too). Branch kluppi-rebrand; main only when Andra says ship.

## 2026-11-17 — theMarketer on-site tracking removed from the website (Andra, via the second-opinion lawyer Q05)
**Andra:** asked which tools the launched site keeps: "Vercel two + Google Analytics and Tag Manager" (theMarketer's on-site script out); then "Do all of them, in order, please".
**Files:** `src/app/CookieBanner.tsx` (the "themarketer" loader script and `THEMARKETER_KEY` removed; two comments reworded), `src/app/themarketer-events.ts` (deleted), `src/app/page.tsx`, `src/app/waitlist/page.tsx`, `src/app/2/HomePreview.tsx` (the `trackViewHomepage` / `trackSetEmail` calls and imports removed), `src/app/layout.tsx` (comment only).
**What / why:** the on-site script `t.themarketer.com/t/j/…` and the dataLayer pushes of `__sm__view_homepage` and `__sm__set_email` (which put the waitlist visitor's e-mail into the dataLayer before the form was sent) are gone. Kept on purpose: the server-side signup and tag routes (`src/app/api/add-subscriber`, `remove-subscriber`, `update-tags`, `subscriber-status`), which are the waitlist's double opt-in, not tracking. The Cookie and Privacy pages in `src/app/(legal)/` and the dated drafts still describe the on-site script: lawyer-approved text, NOT edited; the lawyer rewords them. `npx tsc --noEmit` rc 0; `npm run build` passes. Not committed, not pushed, not deployed. eslint is not configured in this repo (no eslint.config), so it was not run.

## 2026-11-19 — theMarketer on-site tracking script removal committed (branch kluppi-rebrand, local)
- Files: src/app/CookieBanner.tsx, src/app/layout.tsx (comments), src/app/page.tsx, src/app/waitlist/page.tsx, src/app/2/HomePreview.tsx, src/app/themarketer-events.ts (deleted). What: the consent-gated theMarketer loader (t.themarketer.com/t/j/) and the dataLayer events (__sm__view_homepage, __sm__set_email) are out; the signup form still posts to /api/add-subscriber (theMarketer double opt-in, unchanged). Why: Andra's decision 2026-11-17 that the launched site keeps only Vercel's two tools plus Google Analytics and Tag Manager; she asked for this on 2026-11-19. Checks: npx tsc --noEmit 0, npm run build 0, grep of src finds no remaining themarketer-events / t.themarketer.com / mktr_key / trackViewHomepage / trackSetEmail outside src/app/api. Left alone on purpose: the lawyer-approved Cookie Policy pages still name theMarketer and __sm__c until the launch edition drops them. Not pushed, not shipped to main.

## 2026-11-25 — Privacy Policy 2026-11-27 page; footer link
- Files: `src/app/(app-legal)/confidentialitate/2026-11-27/{page.tsx,policy.md}` (new; policy.md produced by `scripts/legal-from-lawyer.mjs`, which proved the visible text equals the lawyer's file), `src/app/HomeFooter.tsx` (link 2026-10-01 → 2026-11-27, Andra: "Yes, point it at 2026-11-27").
- Why: the lawyer's final Privacy Policy. `tsc` clean, `npm run build` lists the new route. Not on main (waits for "ship it"). Not changed: the bare `/confidentialitate` page (26 June 2026 waitlist text) still linked from SiteChrome, waitlist and HomePreview.

## 2026-11-25 — Decision: bare `/confidentialitate` links left as they are
- Files: none changed. Andra: "Leave it until the post-launch site is ready." The links in `src/app/SiteChrome.tsx`, `src/app/waitlist/page.tsx` and `src/app/2/HomePreview.tsx` keep pointing at the 26 June 2026 waitlist policy until the post-launch site replaces them; revisit then.

## 2026-11-25 — Privacy Policy 2026-11-27: the lawyer's backup retention row added
- Files: `src/app/(app-legal)/confidentialitate/2026-11-27/policy.md` (one row added after "Evidența tehnică de restaurare, dacă este utilizată"; the diff against the previous version is that row only).
- Why: the lawyer's reply of 2026-11-25 ("Add a short retention row to section 6 before publication"; the row text pasted by Andra), seven days confirmed by Andra ("They confirmed 7 days"). Andra: the lawyer sent only the message, not a file: "Yes, add it there". The position (after the restore-record row) is mine, not the lawyer's. Made through `scripts/legal-from-lawyer.mjs` from a copy of the lawyer's file with the row inserted (178 visible lines equal). `tsc` clean. Not on main.

## 2026-11-25 — Footer badges 50 px tall (SAL pictogram 201 × 50, Netopia to match)
- Files: `src/app/home.css` (`.kluppi-footer-badge img` height 40px → 50px), `src/app/HomeFooter.tsx` (the two `<img>` width/height hints: Netopia 279 × 50, SAL 202 × 50).
- Why: Andra, "Yes, make the change ... increase the height of the Netopia logo, too, so they match (50 px)". ANPC's own online file is 201 × 50 (anpc.ro/sal, checked 2026-11-25). `public/anpc-sal.png` is unchanged: it is byte-identical (SHA-256 d37d7678...) to the `SAL.png` Andra gave, and the same file is in kluppi-app. `tsc` clean, `npm run build` clean, the compiled stylesheet holds `height:50px` for the rule. Not looked at in a browser (no previews unless asked). Not on main.

## 2026-11-25 — SAL link area 250 × 50 with the artwork centered
- Files: `src/app/HomeFooter.tsx` (class `kluppi-footer-badge-sal` on the SAL link), `src/app/home.css` (`.kluppi-footer-badge-sal` 250 × 50, content centered).
- Why: the lawyer's reply of 2026-11-25 (Andra's paste) to the question put to her: "Keep the ANPC artwork you downloaded. If that's the 517 × 128 file, use it at 50 px tall." and "I'd preserve the proportions and center the artwork in a 250 × 50 px linked area. That's a practical compromise." Andra, "A, keep it as is" (the 517 × 128 file at 50 px). `tsc` and `npm run build` clean; the compiled stylesheet holds the rule. Not looked at in a browser. Not on main.

## 2026-11-25 — Launch edition links everywhere; undated legal addresses redirect; waitlist documents at dated addresses
- Files: `src/app/HomeFooter.tsx` (Terms and Cookies → 2026-11-27), `src/app/SiteChrome.tsx` (all three legal links → 2026-11-27, comment), `src/app/CookieBanner.tsx` (→ /politica-cookies/2026-11-27), `next.config.ts` (the three undated addresses redirect, 307, to the launch editions), `src/app/(legal)/{termeni-si-conditii,confidentialitate,politica-cookies}/2026-06-26/page.tsx` (the waitlist documents, moved with `git mv`, one import path deepened; text untouched), `src/app/waitlist/page.tsx` (its links point at the 2026-06-26 documents).
- Why: Andra, "Q1 Yes and yes" to: every Terms, Privacy and Cookie link at the 2026-11-27 editions, and the undated addresses leading to the launch editions with the waitlist's own documents at dated historical addresses (the lawyer's rule, kluppi-app PLAN.md RG-LR-UNDATED). EXECUTED: `npx tsc --noEmit` 0; `npm run build` lists the six routes; a local `next start` answered 307 with the launch edition as target for the three undated paths, 200 for the three 2026-06-26 pages and for /confidentialitate/2026-11-27, and 503 for /despre and /parteneri (no gate password locally; with the password set on the live site they answer 401 without it). Not on main. `/2` (the gated preview page) still carries bare links; they redirect too.

## 2026-11-25 — Legal pages: tables render as tables, no bold except headings
- Files: `src/app/(legal)/LegalDocument.tsx` (tables written as one paragraph per row, `a | b` with a `--- | ---` separator paragraph, are grouped into a real `<table>`; `**bold**` markers no longer render as bold, their words stay), nothing else. The policy files are untouched (the lawyer's text, byte for byte).
- Why: Andra, "The cookie tables are fucked up. And the Privacy Policy ones as well. And don't make any text bold except for the headings." EXECUTED on a local `next start`: the Cookie Policy 2026-11-27 renders 3 tables (13 rows including headers), the Privacy Policy 2026-11-27 renders 2 tables (headers "Scop / Date folosite / Temei conform art. 6 alin. (1) GDPR", 20 rows; "Categorie / Termen după închidere sau alt punct de pornire", 23 rows); no `<strong>` on any of five pages checked, "Vă puteți opune acestor statistici…" is plain. The older archives (2026-09-30 cookies, 2026-10-01 privacy) use the same renderer and lose their bold too. Not changed: the lawyer's 4.3 has the labels "Solicitarea paginilor Ofertelor." and "Parcursul de abonare." inline, without the letters "a." and "b." and without a line break; Andra's example has them: adding letters would change approved text, so it is put to her. `tsc` and `npm run build` clean. Not on main.

## 2026-11-25 — Bold only off on the launch editions; section 4.3 letters
- Files: `src/app/(legal)/LegalDocument.tsx` (new prop `plainEmphasis`, default off: `**bold**` renders as bold again, as in the older archives), `src/app/(app-legal)/politica-cookies/2026-11-27/page.tsx` and `src/app/(app-legal)/confidentialitate/2026-11-27/page.tsx` (pass `plainEmphasis`), `src/app/(app-legal)/confidentialitate/2026-11-27/policy.md` (section 4.3: the two lead-ins are now their own lines "a. Solicitarea paginilor Ofertelor." and "b. Parcursul de abonare.", each followed by its paragraph; no other line changed).
- Why: Andra: "No, the table headings can be bolded; that's fine. The formatting of https://www.kluppi.com/confidentialitate/2026-10-01 is correct." (so the older archives keep their bold) and "Add the letters, they said it's ok, I texted her." (the lawyer's OK is Andra's report; the lawyer's message itself NOT seen by me). EXECUTED on a local `next start`: no `<strong>` on the 2026-11-27 Privacy and Cookie pages; 11 and 16 on the 2026-10-01 privacy and 2026-09-30 cookie archives (unchanged behaviour); tables 2 and 3 as before. The converter proved the visible text of the modified source equals the output (180 lines); the only text change is the two letters and the split of two lines, stated above. `tsc` and `npm run build` clean. Not on main. Open question to Andra: the same style for the two lead-ins in 4.2 ("a. Măsurarea utilizării aplicației.", "b. Diagnosticul tehnic opțional.", now plain inline text).

## 2026-11-25 — Section 4.2 lead-ins on their own lines
- Files: `src/app/(app-legal)/confidentialitate/2026-11-27/policy.md` (the two lead-ins "a. Măsurarea utilizării aplicației." and "b. Diagnosticul tehnic opțional." are now their own lines, each followed by its paragraph; no word changed).
- Why: Andra, "Yes, they should be on their own lines" (answer to: the same style for the two lead-ins in 4.2?). A line break only; the lawyer's OK was given for the 4.3 letters, not asked for this line break (said to Andra). The converter proved the visible text equals the modified source (182 lines). `tsc` clean. Not on main.

## 2026-11-25 — Section 4.2: "c. Cum exprimați și modificați alegerile." on its own line
- Files: `src/app/(app-legal)/confidentialitate/2026-11-27/policy.md` (the lead-in becomes its own line with the letter "c." and is followed by its paragraph; no other word changed).
- Why: Andra, "Ok, "c. Cum exprimați și modificați alegerile." should have its own line too." The letter "c." is hers; the lawyer's OK covered the 4.3 letters, not this one (said to Andra). The converter proved the visible text equals the modified source. `tsc` clean. Not on main.

## 2026-11-25 — Legal tables: headings wrap, two- and three-column tables fit the page
- Files: `src/app/(legal)/LegalDocument.tsx` (launch-edition tables: table headings may wrap, which the stylesheet's `nowrap` prevented; tables of two or three columns take the page width instead of a fixed minimum; four or more columns keep the 76rem minimum and scroll sideways, as the older archives do).
- Why: Andra, with a screenshot of the Privacy Policy's retention table: "the text is overflowing in this table, it's not correct". Cause: `.body th { white-space: nowrap }` kept "Termen după închidere sau alt punct de pornire" on one line past its cell. MEASURED in the Browser pane (local dev server, 672 px content width): Privacy tables (3 and 2 columns) 670 px wide, no sideways scroll, no overflowing cell; Cookie Policy tables (5 columns) 1216 px in a 672 px frame, sideways scroll as in the 2026-09-30 archive, no overflowing cell. `tsc` clean. Not on main.

## 2026-11-26 — Launch Privacy and Terms: two edits the lawyer supplied (not published)
- Files: `src/app/(app-legal)/confidentialitate/2026-11-27/policy.md` (the retention row for phone codes, job records and resolved alerts is split in two: "Coduri de verificare prin telefon și evidențe interne ale joburilor | 180 de zile de la eveniment" and "Alerte rezolvate | 180 de zile de la rezolvare"), `src/app/(app-legal)/termeni-si-conditii/2026-11-27/terms.md` (her sentence appended to article 62.1).
- Why: the lawyer's reply of 2026-11-26 (her rows and her sentence, quoted exactly); Andra, 2026-11-26: "Yes, you may edit the texts." Not edited: Privacy section 6 on consent proof (she gave instructions, no wording; a draft goes to her first).
- Verified: `npm run build` exit 0; a local `next start` served both pages with the new text (the Alerte row and the 62.1 sentence). Branch `kluppi-rebrand`, not pushed.

## 2026-11-26 — Launch Privacy page: unsubscribe-record row removed, paragraph below the retention table replaced (not published)
- Files: `src/app/(app-legal)/confidentialitate/2026-11-27/policy.md` (the row "Evidența minimă pentru respectarea dezabonării" removed; the paragraph below the table now reads "Retragerea consimțământului oprește prelucrarea pentru scopul bazat pe acel consimțământ. Dovada consimțământului și a retragerii se șterge potrivit tabelului. Starea curentă a opțiunii este folosită pentru a vă respecta alegerea.").
- Why: the lawyer's reply of 2026-11-26, point 4 ("Remove both the separate row and the sentence promising that this record survives account closure until the record is operational") and the closing sentences of her proposed paragraph; Andra, 2026-11-26: "3. Yes". The proof row itself is NOT changed: she asked to apply her new row only once the cleanup matches it.
- Verified: `npm run build` exit 0; grep of the page source for "dezabonării" finds nothing. Branch `kluppi-rebrand`, not pushed.
- **Shipped to `main` 2026-10-06** on Andra's "ship it" (she confirmed the description, the FAQ answer and the plan perks against the Terms): the home page commits cherry-picked onto `main`; the other preview-only commits stay on `kluppi-rebrand`.

## 2026-10-19 — Shipped to production: home page from Andra's 2026-10-19 design
Copied from `kluppi-rebrand` (e12d6f3, d12cbfe, 8b76978 — the branches have diverged, so the four code files were copied rather than fast-forwarded; `main` held the exact starting point, c361401 = 04ee81f): `src/app/page.tsx`, `src/app/HomePlans.tsx`, `src/app/AdvCarousel.tsx`, `src/app/adv-carousel.css`. "Verifică Kluppi" banner, savings receipts carousel (autoplay 5 s, `rcpt-` class names — ad blockers hide `.adv-bar`), new section order, no alternating backgrounds, 18.33, „de neratat”. Footer untouched (`HomeFooter.tsx` md5 e4d6a5797e55b4f1097b62387eb2c674). Andra: "Splendid, let's ship to prod as well".
Also shipped: the "De câte ori ai…" section (pain-points carousel, "Nu ți s-a întâmplat doar ție.", "Noi ne-am săturat de toate astea." and its button) removed from the waitlist page too (Andra, 2026-10-19: "And remove the "De câte ori ai…" section from the waitlist, too"). `src/app/waitlist/page.tsx`. Build passes.

## 2026-10-22 — one number format: commas for thousands, dots for bani (Andra) — shipped to main
**Andra:** "I want everything, like in terms of punctuation, to be the same everywhere" (app, SuperAdmin, website, e-mails); "Use commas to separate thousands and dots to separate subunits" — as Oblio prints (1,234.50 lei). Ship: "Yes" (2026-10-22).
**Files:** `src/app/SavingsSimulator.tsx`, `src/app/HomeSimulator.tsx` (formatter ro-RO → en-US: 1.200 → 1,200), `src/app/AdvCarousel.tsx` ("1,200 lei" ×2), `src/app/despre/_components/about-content.tsx` ("Fără 21.99"). Cherry-picked from kluppi-rebrand 70cff44; legal pages not touched; `npm run build` exit 0.

## 2026-11-27 — Merged main into kluppi-rebrand before the launch-edition ship
- Files: merge commit feea031 (no code change: every conflict kept the branch side; LOGBOOK.md kept both sides).
- What: main had 12 commits Git could not match to the branch. Each conflicting side from main was an older state the branch had replaced (pre-launch dated links, 40 px badges, the theMarketer events removed in 942baf8, the renderer before the plainEmphasis rule, the old Romanian CLAUDE.md). Net diff of the merge against the branch: LOGBOOK.md only. main can now fast-forward. npm run build and tsc clean. Branch pushed (Andra: "Yes, push the website branch and bring the live site's commits into the branch").
- Why: launch Friday order step 1 (kluppi-app PLAN.md RG-LR-EDITION-1127).

## 2026-11-28 — kluppi.com/r/{code} live (production block removed)
- Files: src/app/r/[code]/route.ts (the VERCEL_ENV=production notFound() block and its import removed).
- What/why: Andra, 2026-11-28: "Can't we do point 3 tonight?" (LAUNCH_PLAN C1 step 2). Until the app password comes off a click lands on the password prompt instead of a 404. tsc and npm run build clean. On kluppi-rebrand; main needs her "ship it".

## 2026-11-28 — Partner Terms 2026-11-29: the lawyer's profile clauses (branch kluppi-rebrand)
- Files: src/app/(partner-legal)/termeni-parteneri/2026-11-29/terms.md (new), src/app/(partner-legal)/termeni-parteneri/2026-11-29/page.tsx (new), public/legal/kluppi-termeni-parteneriat-2026-11-29.pdf (new).
- What: a new dated version: the 2026-11-27 text with the lawyer's 2026-11-28 clauses applied word for word (art. 4.5 sentence added at the end; 4.8, 8.2, 8.4, 14.4 replaced) and the date line "29 noiembrie 2026". 2026-11-27 untouched. PDF: `node scripts/build-legal-pdf.mjs <terms.md> <pdf> "#3939ff"` (same Electric accent as 2026-11-27, checked in the PDF's colour operators). sha256 of terms.md 55413f73…0a0b.
- Why: brand profile edits without re-approving offers (the app's RG-PARTNER-INFO / RG-PARTNER-TERMS-1129). Andra: "Ok, start on A now, why wait?".
- Not on main: waits for her "ship it"; it must be live BEFORE the app's push.
- 2026-11-29 follow-up: art. 18.2 changed word for word per the lawyer's second reply ("Înlocuiți „descrierilor și materialelor furnizate de Partener” cu „descrierilor și materialelor de profil sau de campanie furnizate ori aprobate de Partener”"); PDF rebuilt; sha256 of terms.md now 1c51c8d9e95c6c78ac4fbd8fbd5a6b9577839b0995f2f149113fca0fc62004b6. The version date (28 or 29 November) is still Andra's to confirm: the lawyer's waiver text names 28 noiembrie 2026.

## 2026-11-29 — Formatting-only update of the legal texts (branch kluppi-rebrand, not shipped)
- Files: src/app/(app-legal)/termeni-si-conditii/2026-11-27/terms.md, src/app/(app-legal)/confidentialitate/2026-11-27/policy.md, src/app/(app-legal)/politica-cookies/2026-11-27/policy.md, src/app/(partner-legal)/termeni-parteneri/2026-11-29/terms.md, public/legal/kluppi-termeni-parteneriat-2026-11-29.pdf.
- What: „…” → "…", 0,10 → 0.10, 10.000 / 25.000 → 10,000 / 25,000. Dates and URLs unchanged. A script asserted only those characters changed. Partner PDF rebuilt (#3939ff); partner terms.md sha256 efafb342…8c00 (the app's constant follows). Also (owed from 2026-11-28): the 2026-11-29 partner Terms date was decided by Andra ("B, date it 29 November.") and shipped (aa78906).
- Why: the lawyer, 2026-11-29: "No. Keep the 27 November date and URL if the changes are purely typographic."; Andra: "A" (all four documents). Her later "date all Nov 29" is an open question (the lawyer said to keep 27 November).

## 2026-11-29 — Terms and Privacy edition 2026-11-29 (allocation order)
- Files: `src/app/(app-legal)/termeni-si-conditii/2026-11-29/{terms.md,page.tsx}`, `src/app/(app-legal)/confidentialitate/2026-11-29/{policy.md,page.tsx}`, `src/app/SiteChrome.tsx`, `src/app/HomeFooter.tsx`, `next.config.ts`.
- What: copies of the 2026-11-27 editions with only the header date, art. 10.2, 12.2, 87.5 (Terms) and §4.1 plus the allocation table cell (Privacy) changed, per the lawyer's texts of 2026-11-29; links and undated redirects point to the new editions (Cookies stays 2026-11-27). The 2026-11-27 folders are untouched.
- Why: the revealed-offers-last allocation rule (kluppi-app PLAN.md RG-ALLOC-REVEALED-LAST). Not on main: waits for "ship it".

- 2026-12-08 — public/Hero2,3,4,5,6,8.jpg and Reasons1-4.jpg: removed embedded metadata (EXIF, XMP, Photoshop blocks) that named Andra (Andra: "Yes, clean the 10 website pictures too"). Decoded pixels identical; build passed. The content-credential label in Hero8 and Reasons2-4 (says Canva AI was used; no name in it) is kept. Not pushed.

- 2026-12-16 · `src/app/(app-legal)/confidentialitate/2026-11-29/policy.md` · Added one row to the section 4 table (server-side Sentry performance monitoring, lit. f), edition date unchanged · Lawyer-supplied text, approved by Andra.

- 2026-12-22 · `src/app/(app-legal)/politica-cookies/2026-12-22/` (new: policy.md, page.tsx) · New dated edition of the Cookie Policy: copy of 2026-11-27 with the date line set to 22 decembrie 2026 and the lawyer's replacements in sections 4, 6 and 9 (optional in-app measurement after sign-in with consent; browser diagnostics stay off) · Lawyer reply of 22 Dec, relayed by Andra. 2026-11-27 untouched; not linked or pushed.

- 2026-12-22 · `src/app/(app-legal)/politica-cookies/2026-12-22/policy.md` · Applied the lawyer's six wording fixes to the new Cookie Policy edition (section 2 new purpose h. and limited statistics now "dezactivate", section 6 Sentry paragraph, section 6.2 pointer to app measurement, section 8 lit. f, section 9 site-banner sentences); date stays 22 decembrie 2026 · Lawyer reply of 22 Dec, relayed by Andra. Not pushed.

- 2026-12-22 · `src/app/(app-legal)/politica-cookies/2026-12-22/policy.md` · Cookie Policy edition: item g. of section 2 now ends with ";" (h. keeps "."); two sentences added at the end of the section 6 app-measurement paragraph (page-view record sent to Kluppi servers; choice saved in the Kluppi account) · Lawyer reply of 22 Dec, relayed by Andra. Examples in that paragraph held pending the app session. Not pushed.

- 2026-12-22 · `next.config.ts`, `src/app/SiteChrome.tsx`, `src/app/HomeFooter.tsx`, `src/app/CookieBanner.tsx` · Switched the Cookie Policy links and the undated /politica-cookies redirect from the 2026-11-27 edition to 2026-12-22 · Publishing the new edition; Andra said "ship it" on 22 Dec.

- 2026-12-25 · `src/app/(app-legal)/confidentialitate/ciorna-2026-12/`, `src/app/(app-legal)/politica-cookies/ciorna-2026-12/` (new: policy.md, page.tsx each) · DRAFT of the next Privacy and Cookie editions: copies of 2026-11-29 and 2026-12-22 with only the lawyer's texts on admin access (sections 2, 4, 6), the newsletter paragraph (4.1) and every mention of newsletter open/click tracking removed; date line is a placeholder; closed on the live site (404), noindex, not linked. Older editions untouched. tsc and `npm run build` pass; a build with `VERCEL_ENV=production` holds none of the draft text · Andra, 25 Dec, relayed: "Yes, draft them". Not pushed; publishing waits for the "Log in as" release (kluppi-app PLAN.md RG-LAWYER-ADMIN-1223 (22), (39), (39c)) and her "ship it".

- 2026-12-25 · `src/app/(app-legal)/confidentialitate/ciorna-2026-12/{policy.md,page.tsx}` · Privacy DRAFT, second round: the lawyer's answers to six questions put in 7 places (section 2 point j., section 3 point j., section 6: the sentence on the newsletter list, the e-mail row, a new row for the Resend list, the backup row at 5 days, the administrator log row). Only punctuation and a first letter fitted to the lists. Cookie draft unchanged ("sufficient"). tsc and `npm run build` pass · Lawyer's reply relayed by Andra on 25 Dec. Not pushed; still closed on the live site.

- 2026-12-28 · `src/app/(app-legal)/confidentialitate/2026-12-30/`, `src/app/(app-legal)/politica-cookies/2026-12-30/` (the two `ciorna-2026-12` folders renamed), `next.config.ts`, `src/app/SiteChrome.tsx`, `src/app/HomeFooter.tsx`, `src/app/CookieBanner.tsx` · The next Privacy and Cookie editions made ready to publish: date line set, the closed-on-the-live-site block removed, links and undated addresses moved to them. The policy text is the one Andra approved on 2026-12-25; only the date line is filled in. Older editions untouched. The date is provisional: if publishing moves to another day, change it everywhere · Andra, 28 Dec, relayed: "Yes, prepare them". Branch `publish-policies-2026-12-30` only, not pushed; publishing waits for her own yes at step 17 (kluppi-app PLAN.md RG-LAWYER-ADMIN-1223 (22), (39), (39c)).

- 2026-12-28 · `src/app/(app-legal)/confidentialitate/2026-12-30/policy.md` · Section 6: the backup row and the administrator access row replaced, names included, with the lawyer's rows of 28 December, word for word. The backup row loses its sentences on access and purpose, on deleted data staying in older copies, and on re-applying deletions after a restore (that last one stays in the paragraph under the table). tsc and `VERCEL_ENV=production npm run build` pass · Lawyer's reply of 28 Dec, relayed. Andra has not yet approved these two rows. Not pushed.
