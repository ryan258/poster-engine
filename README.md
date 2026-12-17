# Humpty Sutton · Poster Engine

Start with `npm start` in this directory and visit http://127.0.0.1:4317.
Stop with Control-C. On a fresh Mac, install Node.js 22, FFmpeg with libx264 and run `npm ci` first. The artwork uses the local Arial Black font.

Settings save automatically in this browser. Reset restores Humpty Sutton.
Space toggles playback and the arrow keys step frames when focus is outside a control.
Reduced motion starts paused. Export captures a full cycle from phase zero using the current controls, even when paused.

Every export gets its own folder under `exports/` containing settings.json, poster.png, poster.mp4 and poster.gif. Wait for the download links before stopping the server. A part file indicates an unfinished encode. Rerun an export using its saved settings with

```sh
node render.mjs "$(cat exports/loop-RrWNFJ/settings.json)"
```

`npm run render` renders defaults without Chrome. To check a four-second default export use `python3 inspect.py exports/loop-RrWNFJ` with Pillow installed. The check compares decoded grayscale frames, verifies timing and title stability, and writes two contact sheets.

The browser draws vector layers in Canvas 2D. WebGPU composites paper, artwork, camera translation and stationary grain. Canvas 2D is the fallback. Offline rendering uses the same scene with Skia and FFmpeg, sampling each format on its own clock. Font rasterization and antialiasing can vary slightly between renderers. GIF repeats indefinitely. MP4 playback needs repeat enabled in the player.

## Repository layout

- **Core engine:** `index.html`, `editor.js`, `scene.js`, `server.mjs`, `render.mjs`, `inspect.py`
- **`skills/creative-direction/`:** Creative direction skill (`SKILL.md` and `agents/openai.yaml`) for developing, comparing, and critiquing poster and motion concepts.
- **`studies/`:** Creative briefs, stories, HTML proof galleries, and standalone render scripts:
  - `studies/humpty-sutton/` — direction notes, `fall.mjs` motion study, `editions/editions.mjs` four-edition comparison (`--proof` skips video encoding), and `noir/` print study notes/gallery.
  - `studies/runaway-bonsai/` — concert poster briefs, holiday/edition variants, and proof gallery.
  - `studies/a-very-bonsai-christmas/` — poster briefs, story treatment, and proof gallery.
- **`exports/`:** Local render output folders (gitignored).

## Media and Git hygiene

Bulky media assets (`.png`, `.jpg`, `.webp`, `.gif`, `.mp4`, `.mov`, `.webm`, audio files) and archive bundles (`.zip`, `.tar*`) are ignored in `.gitignore` alongside `exports/`, `node_modules/`, and Python caches. Briefs, stories, HTML galleries, and generator scripts stay tracked in Git; run `npm run render` or the scripts under `studies/humpty-sutton/` to regenerate local renders.
