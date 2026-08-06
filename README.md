# 🦊 FoxWatch

A little website about foxes and public wildlife-camera OSINT, live at
**[crucigera.com](https://crucigera.com)**.

It's a plain static site — just `index.html`, `styles.css`, and `app.js`. No
server, no build step, no API keys. The one live feature, **Fox Activity
Tonight**, computes the moon phase in the browser and pulls free weather from
[Open-Meteo](https://open-meteo.com/) to make a playful fox-watching forecast.

## Editing it
Open any of the three files in a text editor, change something, save, then:

```bash
git add -A
git commit -m "describe your change"
git push
```

Cloudflare Pages redeploys automatically within a minute or so.

To preview locally without publishing, from this folder run:

```bash
python3 -m http.server 8000
```

…then open <http://localhost:8000>.

## Adding a fox camera
The **Live Fox Cameras** section plays public YouTube live streams inline. To add
one, copy an existing `<article class="cam-feature">` block in `index.html` and change:

- `data-embed="VIDEO_ID"` — the YouTube video ID (the part after `watch?v=`).
- the title, `Open on YouTube ↗` link, location and description.

Only feeds whose operator allows embedding will play; proprietary players
(EarthCam, Angelcam, etc.) can't be embedded, so list those under **More public
cams** as plain links instead. Fox den cams are seasonal — a `VIDEO_ID` may need
updating each year when the stream restarts.

## How it got online (one-time setup, for reference)
1. Code lives in this GitHub repo.
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**.
3. Pick this repo. Framework preset: **None**. Build command: *(leave blank)*.
   Build output directory: `/` (the root).
4. **Save and Deploy** — you get a `*.pages.dev` URL immediately.
5. **Custom domains → Set up a domain → `crucigera.com`** to point your domain at it.

## Roadmap
Styled "coming soon" sections are placeholders for the bigger vision, each a
future mini-project:

- ✅ Live fox cameras (public feeds, embedded inline)
- Fox sighting map + heatmap
- Fox news feed
- Fox species/behaviour database
- Camera directory
- AI fox detection in camera frames

## Ethics
FoxWatch only links to cameras and data that are **intentionally public**. It
does not discover or expose anything that wasn't meant to be seen.
