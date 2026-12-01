---
name: reel-studio
description: Edits raw talking-head videos into finished vertical reels (1080x1920) in one of 6 editing styles - word-by-word captions, camera punch-ins, motion graphics, cut-outs and colour grade. Use whenever the user sends a video to edit, asks to edit/make a reel, short, TikTok or clip, or names one of the styles (Cine Glow, Noir Neón, Oro Editorial, Lima Nocturna, Tech Flash, Podcast Pro).
---

# Reel Studio

Turns a raw clip of someone talking into a finished vertical reel. Everything runs locally:
whisper.cpp transcribes word by word, MediaPipe tracks the face and cuts the speaker out of the
background, and a Remotion engine (`engine/`) draws and renders every frame.

Files in this skill:
- `STYLES.md` - the 6 styles: look, signature effects, and a recipe for each. **Read it before planning.**
- `REFERENCE.md` - the `edit.json` format (caption groups and every scene type).
- `scripts/setup.sh` - installs everything (idempotent, safe to re-run).
- `scripts/prepare.sh` - normalises the clip, transcribes it, tracks the face, makes the cut-out.
- `scripts/render.sh` - preview stills or the final MP4 from `edit.json`.

## Rule 1: always ask for the style first

Before downloading, preparing or planning anything, ask the user which style they want, every
time, even if they used one before. Show this list as a normal message (it has 6 options, so do not
use a 4-option picker) and wait for the answer:

1. **Cine Glow** - look de cine, subtítulos blancos con palabras clave verde lima brillantes, destellos de luz, barras de progreso y pasos.
2. **Noir Neón** - oscuro y elegante, un solo color neón, palabra gigante detrás de la persona, tarjetas con la cámara y mosaicos de iconos.
3. **Oro Editorial** - tono cálido de lujo, títulos con serifa cobre, recorte en blanco y negro con insignia de nombre, pantallas de texto negras y listas blancas.
4. **Lima Nocturna** - alto contraste, palabras lima enormes, filas de alerta rojas, visor de cámara REC y anillos alrededor de la cara.
5. **Tech Flash** - estilo noticias tech, subtítulos metálicos en cursiva, capturas de pantalla sobre página blanca, ondas y destellos.
6. **Podcast Pro** - subtítulos blancos y amarillo neón en cursiva, emojis, "Hola, soy…" con visor, paneles de lista y tarjetas de chat.

In the same message also ask (all optional, with sensible defaults):
- Name or @handle to show on screen (default: none).
- Accent colour change (default: the style's own).
- Language of the video (default: detect automatically).
- Anything to highlight, cut, or a list/steps they mention that should become graphics.

If the user already named the style in this same request, confirm it in one line instead of asking again.

## Rule 2: get the video

The video can arrive as:
- an attached/uploaded file (use its local path),
- a link (download with `curl -L -o <job>/source.<ext> "<url>"`; for Google Drive use the direct
  download form `https://drive.google.com/uc?export=download&id=<ID>`),
- a file the user committed to `videos/` in the repo.

If no video came with the request, ask for one after the style question. Work in
`~/reels/<short-name>/` (outside the repo). **Never commit videos or renders to git** (GitHub
rejects files over 100 MB and they bloat the repo).

## Workflow

1. **Setup** (first run of a session; quick when already installed):
   `bash .claude/skills/reel-studio/scripts/setup.sh`
2. **Prepare**: `bash .claude/skills/reel-studio/scripts/prepare.sh <video> ~/reels/<name> [es|en|auto]`
   Produces `clip.mp4`, `words.json`, `face.json`, `fg.webm` (speaker cut-out). Roughly 4-5 s of
   processing per second of video. Add `--no-matte` as 4th argument to skip the cut-out when the
   chosen style/plan does not use `bigWord`, `rings` behind the speaker, or `sticker`.
3. **Cut retakes and bloopers** (when the speaker repeats a line, says "no, otra vez", or there are
   long dead pauses): find the pauses, then keep only the good ranges. See "Cutting" below.
4. **Read the transcript**: list `words.json` with indices
   (`python3 -c "import json;[print(i,w['text'],w['startMs'],w['endMs']) for i,w in enumerate(json.load(open('words.json'))['words'])]"`).
   Fix obvious transcription mistakes by editing the `text` of words in `words.json` (keep timings).
5. **Plan**: write `~/reels/<name>/edit.json` following `STYLES.md` (the chosen style's recipe) and
   `REFERENCE.md`. Plan from what is said: hook in the first 2 s, a visual change every 2-4 s,
   lists/steps/numbers that the speaker says become graphics.
6. **Preview**: `bash .claude/skills/reel-studio/scripts/render.sh ~/reels/<name> preview [ms ...]`
   (with no times it picks 8 evenly spaced). Look at `preview/sheet.jpg` yourself first and fix
   overlaps, unreadable text or empty stretches. Then send it to the user with SendUserFile and a
   short scene list, and ask for approval. **Do not render the final video until they approve.**
7. **Render**: `bash .claude/skills/reel-studio/scripts/render.sh ~/reels/<name> final`
   (about 10 s of rendering per second of video). Send `final.mp4` with SendUserFile.
8. **Adjust**: apply requested changes to `edit.json` (or `words.json`), preview the changed parts,
   re-render.

## Cutting

1. Read the transcript and decide which time ranges to keep (drop repeated takes, "no, lo dije
   dos veces", false starts, the blooper at the end).
2. Place each cut inside a real pause. Whisper word timings can be a few hundred ms off, so check
   loudness every 50 ms around each candidate point and cut at the quietest spot:
   ```bash
   python3 -I - <<'PY'
   import wave, struct, math
   w = wave.open('audio.wav'); sr = w.getframerate(); d = struct.unpack('<%dh' % w.getnframes(), w.readframes(w.getnframes()))
   for a, b in ((40.8, 42.2),):          # seconds around each cut
       t = a
       while t < b:
           s = d[int(t*sr):int((t+.05)*sr)]; print(f"{t:.2f}:{20*math.log10(math.sqrt(sum(x*x for x in s)/len(s))/32768+1e-9):.0f}", end=' '); t += .05
       print()
   PY
   ```
   Values below about -38 dB are pauses.
3. `python3 .claude/skills/reel-studio/scripts/cut.py ~/reels/<name>/base ~/reels/<name>/cut 1850-41700 51880-62300`
   (ms ranges to keep). It re-cuts clip, audio and cut-out and re-times words and face track.
   Then plan and render from the `cut` folder. Check that the first and last kept words are in
   `words.json`; fix timings by hand if a word sits right on a cut.

## Framing

Look at a frame (`ffmpeg -ss 5 -i clip.mp4 -frames:v 1 -vf scale=360:-1 f.jpg`) before planning.
If the speaker holds products or the face is high in a wide shot, set `"position": "low"` on the
caption groups so they do not cover hands/products; use `punchIn` more often in wide shots.
Products the speaker shows can be cropped from a frame with ffmpeg and used in `image` scenes.

## Quality checklist (check on every preview)

- Every spoken word is in exactly one caption group. Captions are hidden automatically while
  `textSlide`, `image`, `sticker`, any `list`, `chat`, `stat` or `alert` is on screen (those carry
  the message), so make list items match what is said.
- Caption groups: 2-6 words, 1-3 emphasized words, never across a long pause (> 600 ms).
- Nothing covers the mouth or eyes; captions sit on the chest by default.
- No two overlays fight for the same area at the same time (check list/tiles vs. captions).
- Scene times line up with the words they illustrate (use word `startMs`).
- The first frame already has something on screen (hook).

## Troubleshooting

- Fonts are bundled (Fontsource, OFL); rendering needs no network.
- Downloads done by Node need `NODE_USE_ENV_PROXY=1` behind this environment's proxy (setup.sh does it).
- Remotion does not serve symlinked files from the job folder: copy or hard-link instead.
- MediaPipe needs `libegl1` (setup.sh installs it).
- If a render fails with a delayRender timeout, re-run once; if it persists check the job folder has
  `clip.mp4` and that `edit.json` references only files that exist there.
