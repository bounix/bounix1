# The 6 styles

Each style sets the colour grade, fonts, caption look and default graphics. The recipes say which
scene types to use and how often. Plan from the transcript: use the speaker's own words for
lists, steps, numbers and names.

General pacing for all styles: first 2 s = hook (emphasis caption + an effect); then a new visual
beat every 2-4 s; one bigger moment (full-screen or layout change) every 8-12 s; never more than two
overlays at once.

---

## 1. Cine Glow (`cine-glow`)

**Look:** film grade (slightly desaturated, warm-green tint, vignette, film grain), slow camera drift.
Captions: small white Inter lead words, big bold lowercase key words in lime `#C8F53A` with glow.
Words blur in. Feels like a premium documentary interview.

**Signature:** `stat` with arc around the face for numbers/durations; `progress` step tracker when the
speaker describes a process; `flash` light leaks on topic changes; `nameTag` pill with handle;
`punchIn` on strong statements.

**Recipe:**
- Hook: emphasis caption + `punchIn` (1.15-1.2).
- Every number or time ("3 meses", "50%") -> `stat`.
- A process with steps -> `progress` spanning the whole explanation, one step per stage.
- `flash` at each new section (2-4 per minute).
- `nameTag` once in the first 5 s if the user gave a name/handle.

## 2. Noir Neón (`noir-neon`)

**Look:** moody, dark, contrasty; green neon glow at the top, black at the bottom. One signal colour
(`#7BDA2C`). Captions: white lead + heavy UPPERCASE Archivo key words in neon with glow.

**Signature:** `bigWord` behind the head (needs the cut-out) for the main topic; `pip` card layout
(speaker in a rounded card at the top, dark stage below) combined with `tiles` lists; `rings`
(dashed) around the head on the intro; `nameTag` = big verified name.

**Recipe:**
- Intro: `rings` + caption "Me llamo …" then `nameTag` with the name.
- Main topic word (1-2 per video) -> `bigWord` for 1-1.5 s.
- Lists of qualities/features -> `pip` (card) + `list` variant `tiles` with icons (★ ⚡ ◎ ✓ ✦).
- End: short emphasis caption + `punchIn`.

## 3. Oro Editorial (`oro-editorial`)

**Look:** warm cinematic grade, copper/orange accent `#E8843A`. Captions: small white uppercase
Inter lead + Playfair serif UPPERCASE key words in copper, typed in. Elegant, editorial.

**Signature:** `sticker` (black-and-white cut-out with white outline, orange frame and name badge)
when introducing the speaker; `textSlide` black with `repeat` for an echo of a key phrase and with
`highlight` for a punchline; `pip` circle on a white page + `list` (rows) for explanations;
`mark: "box"` with `tone: "alert"` for the key phrase.

**Recipe:**
- Hook question as captions + `punchIn`.
- Intro of the speaker -> `sticker` (1-1.5 s) followed by `flash`.
- The central claim -> caption with `mark: "box"`, `tone: "alert"`.
- A contrarian line ("No creo que…") -> `textSlide` `repeat: true`, then `textSlide` with `highlight`.
- Enumerations -> `pip` `circle` + `list` `rows` with a title.

## 4. Lima Nocturna (`lima-nocturna`)

**Look:** dark and punchy, high contrast. Huge Inter Black key words in lime `#D8FF3C` with glow,
white bold lead words, words pop in. Alert colour deep red.

**Signature:** `rec` viewfinder for "recording/camera" moments; `rings` + `punchIn` on emotional
beats; `alert` red rows for pain points/objections; `mark: "strike"` to cross out a word;
`list` `tiles` for steps (Plan / Grabar / Editar / Publicar) with emoji icons.

**Recipe:**
- Hook: 1-2 key words per group, very short groups (2-4 words).
- Pain points -> `alert` rows typed one by one.
- A negation ("tu contenido NO funciona") -> `mark: "strike"`.
- Process -> `list` `tiles` (3-5 items, emoji icons).
- Sprinkle `rec` for 2-4 s once or twice; `punchIn` + `rings` on the strongest line.

## 5. Tech Flash (`tech-flash`)

**Look:** clean, bright, fast. Captions: Exo 2 heavy italic UPPERCASE in metallic silver (lead) with
the key words in lime metallic, or red with `tone: "alert"`. Words pop.

**Signature:** `image` inserts of screenshots on a white page (ask the user for screenshots/logos of
what they mention, or skip); `list` `checks` for features; `rings` glow behind the speaker; `flash`
between inserts.

**Recipe:**
- Fast pace: a new group every 1-2 s, emphasis on product names and verbs.
- Negative/outdated things -> `tone: "alert"`; new/positive -> accent.
- Each product/tool mentioned -> `image` insert (1-2 s) if the user provided a screenshot.
- Feature lists -> `list` `checks` + `rings`.

## 6. Podcast Pro (`podcast-pro`)

**Look:** natural grade. Captions: Poppins Black italic UPPERCASE, white lead + neon yellow
`#F2FF1F` key words, both with dark outline; words slide in. Made for sales/coaching clips.

**Signature:** `emoji` pops on the hook; `nameTag` viewfinder "Hola, soy NAME"; `list` `panel`
(white card from the bottom with grey rows and icons) for industries/examples; `chat` card that
types a quote; red objection pill = caption with `tone: "alert"` + `mark: "box"`.

**Recipe:**
- Hook (first 2 s): emphasis caption + `emoji` (2-4 emojis matching the emotion).
- Intro -> `nameTag` with `lead` "Hola, soy".
- Objections or "no" moments -> `tone: "alert"`, `mark: "box"`.
- Examples/sectors -> `list` `panel` with emoji icons, one item per mention.
- A key insight or quote -> `chat` with an emoji avatar.
