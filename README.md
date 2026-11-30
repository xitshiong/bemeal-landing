# BeMeal — landing page

The anti-foodstagram. A single-page landing site whose only job is to
get early users to drop their email for early access.

> _No filters. No aesthetic. No 47-step recipes. Just — what did you actually eat today?_

## Stack

HTML + CSS + vanilla JS for the page and waitlist, with a small React island for
the hero and meal spiral. React Bits **Stack** and **BlurText** power the camera;
**Micro Slats** adds the hero background and **Infinite Spiral** the ritual's meal helix.
esbuild bundles React, React DOM, Motion and OGL locally; no runtime CDN is used.
DM Sans loads from Google Fonts. The build also generates the Supabase configuration.

```
bemeal-landing/
├── index.html      # page structure
├── styles.css      # design tokens + responsive layouts
├── script.js       # waitlist and meal filters
├── motion.js       # restrained hero entrance, ritual rail and filter transitions
├── src/hero.jsx    # breakfast → lunch → dinner camera preview
├── src/hero.css    # camera preview styles
├── src/spiral.jsx  # lazy-loaded meal spiral and static fallback
├── src/components/ # attributed React Bits components and licence
├── dist/           # generated deployable static site (gitignored)
└── assets/
    ├── hero-plate.webp # transparent crop of the original feed-10 meal
    ├── uploads/      # your original photos (PNGs, kept as source)
    ├── hero-meal.jpg # optimized hero
    └── feed-01.jpg … feed-11.jpg
```

## Run it

Install the pinned dependencies, build, and serve the generated site:

```bash
npm ci
npm run dev
# then visit http://localhost:8000
```

`npm run build` creates `dist/`, the Vercel output directory. To serve an existing
build without rebuilding, use `python3 -m http.server 8000 --directory dist`.
The static page and breakfast preview remain readable if the React island fails.
`npm run dev` preserves a manually configured `supabase-config.js` when environment
variables are absent. Deployment builds always use environment variables or demo mode.

## Design notes

- **Type:** DM Sans throughout, with size-specific tracking, readable body copy,
  and a clear headline rather than an oversized wordmark dominating the page.
- **Color tokens** live as CSS custom properties at the top of `styles.css`
  (`--bg`, `--amber`, `--muted`, etc.).
- **Composition:** the unobstructed BEMEAL wordmark stays in the navigation.
  A product-led hero pairs the offer and working waitlist with a phone-shaped
  interactive preview. The daily ritual comes next, followed by a light-toned meal
  gallery and a focused closing signup. Mobile has its own stacked composition.
- **Motion:** breakfast, lunch and dinner frame up, snap and enter a contact sheet.
  Pause stops the sequence; the shutter captures a preview or advances to the next
  meal. Offscreen/hidden pages pause. Reduced motion disables autoplay and flashes
  while keeping the manual controls available. No camera permission is requested.
- **React Bits:** Stack uses a restrained, untilted deck with an accessible external
  advance signal; BlurText reveals the camera prompt.
  [Micro Slats](https://reactbits.dev/backgrounds/micro-slats) sits behind the hero
  in amber, with a contrast scrim protecting the copy; the camera's Pause/Play
  also freezes/resumes the background. The requested shader is isolated to one
  decorative surface, capped at 1.5 million pixels / 1.5 DPR, with fluid interaction
  disabled. WebGL 2 failure or context loss leaves the CSS background visible.
  [Infinite Spiral](https://reactbits.dev/components/infinite-spiral) uses the owner's
  meal photos beside the ritual, with an explicit keyboard-accessible Pause/Play.
  It uses auto mode, not scroll/drag capture; blur is disabled. Both additions load
  in separate chunks only when visible and idle, stop their frame loops offscreen
  and in hidden tabs, and fall back to static content with live reduced motion.
  Optional-module failures are isolated from the working meal demo and waitlist.
  The labelled/filterable gallery remains the accessible way to explore the photos.
  Source: [reactbits.dev](https://reactbits.dev/).
  The upstream licence is retained in `src/components/REACT-BITS-LICENSE.md` and the build.
- **Research and Apple design:** [Apple AirPods Pro](https://www.apple.com/airpods-pro/)
  and [iPhone](https://www.apple.com/iphone/) informed the product-first hierarchy,
  focused chapters and generous spacing. [Locket](https://locket.camera/) and
  [Retro's ethos](https://retro.app/ethos) informed the emphasis on a small, personal
  connection rather than a photography portfolio. The
  Apple design skill informed direct
  press feedback, critically damped entrance springs, contained depth and live
  reduced-motion support. This is a BeMeal app illustration, not an Apple asset.
- **Liquid Glass:** [Apple's Materials guidance](https://developer.apple.com/design/human-interface-guidelines/materials)
  and [Meet Liquid Glass (WWDC25)](https://developer.apple.com/videos/play/wwdc2025/219/)
  informed the floating navigation, signup docks and in-photo camera controls.
  The owner's [Liquid Glass skill](https://github.com/haider-nawaz/liquid-glass-skill)
  targets native SwiftUI; its material, grouping and accessibility guidance is
  translated here to CSS, not SwiftUI APIs. Navigation and signup use a heavier
  regular-style tint; camera controls use a clearer material over photography,
  with a continuous dark gradient keeping labels legible. Each control group uses
  one backdrop surface, not nested glass on its child buttons. Content, meal cards
  and typography stay matte. Backdrop blur, saturation and reflective edges are a
  web approximation, not Apple's native refraction or glass morphing. Older
  browsers get opaque surfaces; reduced transparency and increased contrast remove
  the blur. Only opacity/transform feedback animates, not the blur. No new package
  or SVG displacement filter is required.
- **Taste direction:** clear type/image separation, real owner-supplied photos,
  aligned content edges and one primary interaction. No fake testimonials or counts.
- **Feed:** meal-category buttons filter the sample photos; no automatic marquee.
- **Annnimate-inspired motion:** original versions of the public
  [Text Underline](https://annnimate.com/animations/text-underline) and
  [Process Rail](https://annnimate.com/animations/process-rail) patterns remain.
  Native CSS/WAAPI and IntersectionObserver handle the rail and filter transitions;
  copy stays readable and buttons no longer move away from the pointer. No locked
  Annnimate source or extra dependency is included. Content is visible by default;
  live reduced-motion changes finish animations, reveal all ritual steps, and
  keep filtering and keyboard use immediate.
- **Waitlist:** both forms share the existing Supabase RPC and joined state.
  Confirmation traps keyboard focus and returns it to the form's share control.
- **Images** are real, unfiltered meal photos you provided. Originals live in
  `assets/uploads/`; optimized JPEGs power the page. Swap either set to update.

## Waitlist (Supabase)

Signups are stored in Supabase when `supabase-config.js` contains valid configuration.

### 1. Create the table

In [Supabase](https://supabase.com) → your project → **SQL Editor**, run:

```
supabase/schema.sql
```

### 2. Add your API keys

```bash
cp supabase-config.example.js supabase-config.js
```

Edit `supabase-config.js` with your **Project URL** and **anon public key**
(Supabase → Project Settings → API).

`supabase-config.js` is gitignored — do not commit it.

### 3. View signups

Supabase → **Table Editor** → `waitlist_signups`

Each row has `email`, `queue_position`, `ref_code`, `referred_by`, and `created_at`.

### Deploying (Vercel)

`supabase-config.js` is gitignored, so add these in **Vercel → your project → Settings → Environment Variables**:

| Name                       | Value                                               |
| -------------------------- | --------------------------------------------------- |
| `SUPABASE_URL`             | `https://YOUR_PROJECT.supabase.co` (no `/rest/v1/`) |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…`                                  |

Apply to **Production** (and Preview if you want). Redeploy after saving.

Vercel runs `npm run build`, which writes `supabase-config.js` from those env vars at deploy time.

Do **not** add the secret key to Vercel for this site.

Without valid configuration, the form falls back to browser-only demo mode
(localStorage, no server save). The page and confirmation explicitly label this
mode. Production registrations, queue positions and referral links still use the
existing `join_waitlist` RPC.
