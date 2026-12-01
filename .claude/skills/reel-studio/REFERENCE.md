# edit.json reference

`render.sh` fills in `words` (from words.json), `video` (clip.mp4), `foreground` (fg.webm),
`faceTrack` (face.json) and `durationMs` automatically, so a plan usually only needs:

```json
{
  "style": "lima-nocturna",
  "accent": "#D8FF3C",
  "captions": [ ... ],
  "scenes": [ ... ]
}
```

`style`: `cine-glow` | `noir-neon` | `oro-editorial` | `lima-nocturna` | `tech-flash` | `podcast-pro`.
`accent` (optional): overrides the style colour.

All times are milliseconds from the start of the clip. Take them from `words.json`.

## Caption groups

```json
{"words": [10,11,12,13], "emphasis": [12,13], "position": "chest", "mark": "strike", "tone": "alert"}
```

- `words`: consecutive word indices shown together. Words appear one by one when spoken.
- `emphasis`: the big word(s); the rest are drawn small above them.
- `position`: `chest` (default, ~58% down) | `center` | `top` | `low`.
- `mark`: `none` | `strike` (red line through, "your ~~content~~") | `underline` (hand-drawn) | `box` (solid block behind).
- `tone`: `accent` (default) | `alert` (style's red/alert colour) | `white`.

## Scenes

| type | fields | what it does |
|---|---|---|
| `punchIn` | startMs, endMs, scale? (1.22) | Camera pushes in on the face, springs back at endMs. |
| `bigWord` | startMs, endMs, text | Giant word in the top third; with the cut-out it sits **behind** the speaker's head. |
| `rings` | startMs, endMs | Glowing rings expanding from the face (behind the speaker when cut-out exists). |
| `stat` | startMs, endMs, text, label? | Big glowing number/phrase with an arc around the face ("3-4 meses"). Hides captions. |
| `list` | startMs, endMs, items[{text, atMs, icon?}], title?, variant? | Items appear at `atMs`. `variant`: `panel` (white card from bottom), `rows` (glass rows), `tiles` (icon tiles), `checks` (orange checkboxes). Default depends on style. Hides captions while shown. |
| `progress` | startMs, endMs, steps[{text, atMs}] | Step tracker along the bottom; each segment fills from its atMs to the next. |
| `textSlide` | startMs, endMs, lines[], variant? (`black`/`white`), highlight?, repeat? | Full-screen text. `repeat: true` stacks the first line 7 times (echo effect). `highlight` colours + underlines one phrase. |
| `pip` | startMs, endMs, layout? (`card`/`circle`) | Speaker shrinks into a rounded card (top) or a circle (left) over a styled backdrop. Combine with `list` for "explainer" moments. In `card` layout captions move up under the card. |
| `sticker` | startMs, endMs, name, subtitle? | B&W cut-out of the speaker with white outline, accent frame and a name badge. Full-screen. |
| `nameTag` | startMs, endMs, name, subtitle?, lead? | Introduces the speaker. Cine/Oro/Tech: pill badge. Noir: big verified name. Lima/Podcast: viewfinder around the face + "Hola, soy NAME" (`lead` changes the greeting). |
| `alert` | startMs, endMs, rows[{text, atMs, icon?}] | Red rows that type themselves (objections, pain points). Hides captions. |
| `image` | startMs, endMs, src, caption? | Screenshot/image (file copied into the job folder) on a white page with a slow push. Full-screen. |
| `flash` | atMs | Light-leak / glow sweep transition centred on atMs. |
| `emoji` | startMs, endMs, emojis[] | Emojis pop in above the captions. |
| `chat` | startMs, endMs, text, author? (emoji) | White message card that types itself. Hides captions. |
| `rec` | startMs, endMs | Camera viewfinder overlay: corner brackets + blinking REC. |

Scenes may overlap when they use different screen areas (e.g. `rec` + captions, `pip` + `list`,
`punchIn` + anything). Full-screen scenes (`textSlide`, `image`, `sticker`) cover everything else.
