# Digital Photobooth

A Next.js photobooth starter built around the two uploaded Tagumpay SSLG artwork references.

## What is included

- Booth Day and Year End uploaded artwork in `public/templates/`.
- Main booth session creation and unique phone pairing QR.
- Phone-side camera preview, front/rear camera switching, 3-second countdown, still capture, and short real WebM recording.
- Private Supabase Storage uploads.
- Session gallery with static photostrip and motion-video downloads.
- Four-hour expiration timestamp and Vercel Cron cleanup endpoint.
- Admin password gate, session list, and manual deletion.
- Browser print entry point.

## Setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server only; never expose with `NEXT_PUBLIC_`)
   - `NEXT_PUBLIC_SITE_URL`
   - `ADMIN_PASSWORD`
   - `CRON_SECRET`
4. Install dependencies and run:
   ```bash
   npm install
   npm run dev
   ```
5. Deploy to Vercel. Add the same environment variables in Project Settings.
6. Vercel Cron invokes `/api/cleanup` every five minutes. The cleanup endpoint requires `Authorization: Bearer <CRON_SECRET>`; configure your deployment's cron authorization or add a scheduled function that sends this header.

## Important implementation notes / production checklist

This is a deployable starter, not a claim that every event-hardware edge case is solved. Before a live public event:

- **Secure the admin:** replace the simple shared-password gate with Supabase Auth, rate limiting, and an HttpOnly admin session cookie. The demo uses a bearer password for clarity and must not be exposed to untrusted users.
- **Phone pairing:** use short-lived, one-time pairing secrets and rate limits for a public event. Pair codes here are random six-character codes and are not a substitute for a hardened pairing service.
- **Live output:** this version records genuine WebM video from the phone and provides the recorded clip as the live-photo download. It does not synthesize motion from still photos. The starter currently links the first recorded clip; implement FFmpeg/server-side composition to combine all three clips into a single composed MP4/GIF if that exact deliverable is required.
- **Photostrip geometry:** the supplied reference artwork contains example photographs already baked into the artwork. The overlay coordinates are starter approximations and need a one-time pixel-perfect calibration against your final print dimensions. For exact clean replacements, provide blank artwork exports with empty photo windows, or remove the sample photos from the templates in an image editor.
- **Storage lifecycle:** the cron runs every five minutes, so physical deletion occurs on the first scheduled run after the four-hour expiration, not at the exact millisecond. Gallery and session APIs enforce expiry immediately. Supabase backups/log retention are controlled by the provider and plan; do not promise backup erasure without confirming your provider's retention policy.
- **Print:** `window.print()` uses the booth computer's print dialog. A web app cannot silently select/control a printer without a local print agent or kiosk configuration.
- **Image/video composition:** the photostrip generation endpoint uses `sharp`; add it as a dependency before deployment (`npm install sharp`). The output layout positions are configurable in `app/api/sessions/[id]/complete/route.ts`.
- **HTTPS:** phone camera access requires HTTPS in production (Vercel provides HTTPS).
- **Privacy:** use a private Supabase bucket; do not enable public bucket access. Keep service-role credentials server-only.

## GitHub and Vercel

Create a GitHub repository, upload this project, push the `main` branch, then import the repository into Vercel. Configure environment variables before the first production test. See Vercel's Cron documentation for the current cron authorization mechanism and schedule limits.
