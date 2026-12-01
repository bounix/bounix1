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
3. **Read the transcript**: list `words.json` with indices
   (`python3 -c "import json;[print(i,w['text'],w['startMs'],w['endMs']) for i,w in enumerate(json.load(open('words.json'))['words'])]"`).
   Fix obvious transcription mistakes by editing the `text` of words in `words.json` (keep timings).
4. **Plan**: write `~/reels/<name>/edit.json` following `STYLES.md` (the chosen style's recipe) and
   `REFERENCE.md`. Plan from what is said: hook in the first 2 s, a visual change every 2-4 s,
   lists/steps/numbers that the speaker says become graphics.
5. **Preview**: `bash .claude/skills/reel-studio/scripts/render.sh ~/reels/<name> preview [ms ...]`
   (with no times it picks 8 evenly spaced). Look at `preview/sheet.jpg` yourself first and fix
   overlaps, unreadable text or empty stretches. Then send it to the user with SendUserFile and a
   short scene list, and ask for approval. **Do not render the final video until they approve.**
6. **Render**: `bash .claude/skills/reel-studio/scripts/render.sh ~/reels/<name> final`
   (about 10 s of rendering per second of video). Send `final.mp4` with SendUserFile.
7. **Adjust**: apply requested changes to `edit.json` (or `words.json`), preview the changed parts,
   re-render.

## Quality checklist (check on every preview)

- Every spoken word is in exactly one caption group, except during full-screen scenes
  (`textSlide`, `image`, `sticker`, white `list` panels, `chat`, `stat`, `alert`), which hide captions.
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
