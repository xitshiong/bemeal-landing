# BeMeal — landing page

The anti-foodstagram. A single-page, zero-build landing site whose only job is to
get early users to drop their email for early access.

> *No filters. No aesthetic. No 47-step recipes. Just — what did you actually eat today?*

## Stack

HTML + CSS + vanilla JS for the page and waitlist, with a small React island for
the hero. React Bits **Stack** and **BlurText** power its meal-photo sequence.
esbuild bundles React, React DOM and Motion locally; no runtime CDN is used.
DM Sans loads from Google Fonts. The build also generates the Supabase configuration.

```
bemeal-landing/
├── index.html      # page structure
├── styles.css      # design tokens + responsive layouts
├── script.js       # waitlist and meal filters
├── motion.js       # progressive text, photo, button and ritual motion
├── src/hero.jsx    # breakfast → lunch → dinner camera preview
├── src/hero.css    # camera preview styles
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

- **Type:** DM Sans throughout, with monumental, tightly spaced hero lettering.
- **Color tokens** live as CSS custom properties at the top of `styles.css`
  (`--bg`, `--amber`, `--muted`, etc.).
- **Composition:** BEMEAL has its own unobstructed masthead. The copy and waitlist
  sit beside a separate meal-photo preview, stacking on phones.
- **Motion:** breakfast, lunch and dinner frame up, snap and enter a contact sheet.
  Pause stops the sequence; the shutter captures a preview or advances to the next
  meal. Offscreen/hidden pages pause. Reduced motion disables autoplay and flashes
  while keeping the manual controls available. No camera permission is requested.
- **React Bits:** Stack uses a restrained, untilted deck with an accessible external
  advance signal; BlurText reveals the camera prompt. Source: [reactbits.dev](https://reactbits.dev/).
  The upstream licence is retained in `src/components/REACT-BITS-LICENSE.md` and the build.
- **Taste direction:** clear type/image separation, real owner-supplied photos,
  equal content edges and one contained interaction. This is a targeted hero revision,
  not a replacement of the rest of the site with the Taste starter kit.
- **Feed:** meal-category buttons filter the sample photos; no automatic marquee.
- **Annnimate-inspired upgrade:** original implementations based on the public
  [Text Reveal](https://annnimate.com/animations/text-reveal),
  [Magnetic Button](https://annnimate.com/animations/magnetic-button),
  [Text Underline](https://annnimate.com/animations/text-underline), and
  [Process Rail](https://annnimate.com/animations/process-rail) previews.
  Masked type entrances, subtle mouse-only button pull, sliding link underlines,
  a vertical ritual rail, and photo/filter movement use native CSS/WAAPI and
  IntersectionObserver. No locked Annnimate source or extra dependency is included.
  The separate script leaves the static page and existing React Bits island intact.
  Content is visible by default; live reduced-motion changes finish animations,
  reveal all ritual steps, and keep filtering and keyboard use immediate.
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

| Name | Value |
|------|-------|
| `SUPABASE_URL` | `https://YOUR_PROJECT.supabase.co` (no `/rest/v1/`) |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` |

Apply to **Production** (and Preview if you want). Redeploy after saving.

Vercel runs `npm run build`, which writes `supabase-config.js` from those env vars at deploy time.

Do **not** add the secret key to Vercel for this site.

Without valid configuration, the form falls back to browser-only demo mode
(localStorage, no server save). The page and confirmation explicitly label this
mode. Production registrations, queue positions and referral links still use the
existing `join_waitlist` RPC.
