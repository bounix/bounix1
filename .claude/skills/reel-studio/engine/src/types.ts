export type StyleId =
  | 'cine-glow'
  | 'noir-neon'
  | 'oro-editorial'
  | 'lima-nocturna'
  | 'tech-flash'
  | 'podcast-pro';

/** One transcribed word, timings in milliseconds from the start of the clip. */
export type Word = {text: string; startMs: number; endMs: number};

/**
 * A caption group: a short phrase shown on screen at once.
 * `words` are indices into EditPlan.words. Words listed in `emphasis`
 * are drawn big in the style's accent; the rest are drawn small above them.
 */
export type CaptionGroup = {
  words: number[];
  emphasis?: number[];
  /** Vertical anchor of the caption block. Default "chest" (about 62% down). */
  position?: 'chest' | 'center' | 'top' | 'low';
  /** Optional decoration on the emphasized words. */
  mark?: 'strike' | 'underline' | 'box' | 'none';
  /** Emphasis colour override for this group ("alert" = style alert colour). */
  tone?: 'accent' | 'alert' | 'white';
};

type Timed = {startMs: number; endMs: number};

export type Item = {text: string; atMs: number; icon?: string};

export type Scene =
  /** Camera push toward the face. */
  | (Timed & {type: 'punchIn'; scale?: number})
  /** Giant word. With a foreground matte it sits behind the speaker. */
  | (Timed & {type: 'bigWord'; text: string; behind?: boolean})
  /** List panel (white card, glass rows, or tiles depending on style). */
  | (Timed & {type: 'list'; title?: string; items: Item[]; variant?: 'panel' | 'rows' | 'tiles' | 'checks'})
  /** Step tracker / progress bar along the bottom. */
  | (Timed & {type: 'progress'; steps: Item[]})
  /** Full-screen text slide (black or white background). */
  | (Timed & {type: 'textSlide'; lines: string[]; variant?: 'black' | 'white'; highlight?: string; repeat?: boolean})
  /** Speaker shrinks into a card / circle over a styled background. */
  | (Timed & {type: 'pip'; layout?: 'card' | 'circle'})
  /** Black-and-white cut-out sticker of the speaker with a name badge. */
  | (Timed & {type: 'sticker'; name: string; subtitle?: string})
  /** Name introduction ("Hola, soy …" viewfinder, or verified handle badge). */
  | (Timed & {type: 'nameTag'; name: string; subtitle?: string; lead?: string})
  /** Alert / objection rows (red pills). */
  | (Timed & {type: 'alert'; rows: Item[]})
  /** Screenshot or image inserted on a white page (file in the job folder). */
  | (Timed & {type: 'image'; src: string; caption?: string})
  /** Light-leak / glow flash transition centred on atMs. */
  | {type: 'flash'; atMs: number}
  /** Emojis popping around the captions. */
  | (Timed & {type: 'emoji'; emojis: string[]})
  /** Chat / message card that types itself. */
  | (Timed & {type: 'chat'; text: string; author?: string})
  /** Camera viewfinder overlay (REC dot, corner brackets). */
  | (Timed & {type: 'rec'})
  /** Glowing rings / ripples behind the speaker. */
  | (Timed & {type: 'rings'})
  /** Big money / number pop (e.g. "$$$", "3-4 meses"). */
  | (Timed & {type: 'stat'; text: string; label?: string});

export type EditPlan = {
  style: StyleId;
  /** File name of the normalised 1080x1920 clip inside the job folder. */
  video: string;
  /** Optional transparent WebM of the speaker only (same timing). */
  foreground?: string;
  /** Optional face track JSON file name (from scripts/analyze.py). */
  faceTrack?: string;
  durationMs: number;
  fps?: number;
  /** Override the style accent colour, e.g. "#C6F432". */
  accent?: string;
  /** Optional on-screen handle shown in some styles, e.g. "@bounix". */
  handle?: string;
  words: Word[];
  captions: CaptionGroup[];
  scenes: Scene[];
};

export type FacePoint = {t: number; x: number; y: number; w: number};
export type FaceTrack = {fps: number; points: FacePoint[]};
