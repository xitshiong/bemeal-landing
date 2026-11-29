# BeMeal — landing page

The anti-foodstagram. A single-page, zero-build landing site whose only job is to
get early users to drop their email for early access.

> *No filters. No aesthetic. No 47-step recipes. Just — what did you actually eat today?*

## Stack

Plain HTML + CSS + vanilla JS. No runtime dependencies. DM Sans loads from
Google Fonts. The deployment build only generates the Supabase configuration.

```
bemeal-landing/
├── index.html      # page structure
├── styles.css      # design tokens + layered hero and responsive layouts
├── script.js       # waitlist, meal filters, and focused hero interaction
└── assets/
    ├── hero-plate.webp # transparent crop of the original feed-10 meal
    ├── uploads/      # your original photos (PNGs, kept as source)
    ├── hero-meal.jpg # optimized hero
    └── feed-01.jpg … feed-11.jpg
```

## Run it

Just open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

A local server is recommended so the Google Fonts and relative image paths
behave exactly like production.

## Design notes

- **Type:** DM Sans throughout, with monumental, tightly spaced hero lettering.
- **Color tokens** live as CSS custom properties at the top of `styles.css`
  (`--bg`, `--amber`, `--muted`, etc.).
- **Composition:** the meal's plate sits behind the BEMEAL lettering while the
  food sits in front. A single translucent email dock anchors the hero.
- **Motion:** one meal entrance and subtle pointer movement on fine-pointer
  devices. Reduced motion disables both. Other sections stay still.
- **Feed:** meal-category buttons filter the sample photos; no automatic marquee.
- **Waitlist:** both forms share the existing Supabase RPC and joined state.
  Confirmation traps keyboard focus and returns it to the form's share control.
- **Images** are real, unfiltered meal photos you provided. Originals live in
  `assets/uploads/`; optimized JPEGs power the page. Swap either set to update.

## Waitlist (Supabase)

Signups are stored in Supabase when `supabase-config.js` is present.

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
