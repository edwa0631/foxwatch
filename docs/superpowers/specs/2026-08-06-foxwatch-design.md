# FoxWatch — v1 Design Spec

**Date:** 2026-08-06
**Domain:** crucigera.com
**Status:** Approved

## Purpose
A single-page website at crucigera.com about foxes and public wildlife-camera
OSINT. v1 ships one genuinely-working interactive feature plus styled
placeholders for the larger roadmap, so the site looks intentional from day one.

## Constraints
- Free hosting, no server, beginner-friendly and easy to read/edit.
- Plain HTML + CSS + vanilla JS. No framework, no build step.
- Deployed via GitHub repo → Cloudflare Pages auto-deploy.

## Architecture
- Static files served by Cloudflare Pages: `index.html`, `styles.css`, `app.js`.
- All dynamic behaviour runs client-side in the visitor's browser.
- No secrets, no API keys (Open-Meteo needs none).

## The one live feature: "Fox Activity Tonight"
1. **Location picker** — dropdown of hardcoded hotspots, each with lat/lon:
   - Melbourne (urban), Adelaide Hills, UK woodland (New Forest), Finland (Lapland).
   - Roadmap: add "use my location" via browser geolocation later.
2. **Moon phase** — computed in JS from the current date using the synodic month
   (~29.53 days) from a known new-moon epoch. Shows illumination % + phase name/emoji.
   No API — always works offline.
3. **Weather** — fetched live from Open-Meteo `/v1/forecast` `current` block:
   temperature, precipitation, cloud cover, wind speed; `timezone=auto`.
4. **Activity forecast** — a transparent heuristic (0–100 score → Low/Moderate/High)
   combining time-of-day, moon illumination, cloud, rain, wind, temperature, with a
   one-line human reason. Explicitly labelled a playful heuristic, not science.

### Error handling
- If the weather fetch fails (offline / API down): still show moon phase, show a
  friendly "couldn't load weather" note, and base the forecast on moon + time only.

## Placeholder sections (styled, "Coming soon")
Live Fox Cameras · Fox Sighting Map · Latest Fox News · Fox Database · Camera Directory.

## Ethics footer
States plainly: FoxWatch only links to *intentionally public* wildlife cameras and
public data; it does not discover or expose cameras not meant to be public.

## Explicitly out of scope (future mini-projects)
Real camera embeds, sighting map, news feed, species database, AI fox detection.

## Deploy
- Repo pushed to GitHub as `edwa0631/foxwatch`.
- Cloudflare Pages connected to the repo (one-time dashboard step), custom domain crucigera.com.
- Every `git push` triggers an automatic redeploy.
