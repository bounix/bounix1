import '@fontsource-variable/inter/index.css';
import '@fontsource-variable/archivo/index.css';
import '@fontsource-variable/playfair-display/index.css';
import '@fontsource-variable/exo-2/wght-italic.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800-italic.css';
import '@fontsource/poppins/900-italic.css';
import type {StyleId} from '../types';

// Fonts are bundled locally (Fontsource, SIL Open Font License) so rendering needs no network.
const inter = {fontFamily: "'Inter Variable', sans-serif"};
const archivo = {fontFamily: "'Archivo Variable', sans-serif"};
const playfair = {fontFamily: "'Playfair Display Variable', serif"};
const exo = {fontFamily: "'Exo 2 Variable', sans-serif"};
const poppins = {fontFamily: "'Poppins', sans-serif"};
const poppinsUp = poppins;

export const FONT_FACES = [
  '500 40px "Inter Variable"', '900 40px "Inter Variable"',
  '900 40px "Archivo Variable"', '600 40px "Playfair Display Variable"',
  'italic 900 40px "Exo 2 Variable"', 'italic 900 40px "Poppins"', 'italic 800 40px "Poppins"',
  '500 40px "Poppins"', '600 40px "Poppins"', '700 40px "Poppins"',
];

export type Theme = {
  id: StyleId;
  label: string;
  /** CSS filter applied to the footage (the colour grade). */
  grade: string;
  /** Extra overlay gradient on top of the footage (vignette / tint). */
  vignette: string;
  accent: string;
  alert: string;
  text: string;
  /** Small "lead" words. */
  leadFont: string;
  leadWeight: number;
  leadSize: number;
  /** Big emphasized words. */
  keyFont: string;
  keyWeight: number;
  keySize: number;
  keyItalic: boolean;
  uppercase: boolean;
  /** How the big word is painted. */
  keyPaint: 'glow' | 'flat' | 'metal' | 'outline' | 'serif';
  letterSpacing: number;
  /** Panel look for lists, rows, chips. */
  panelBg: string;
  panelBorder: string;
  panelText: string;
  /** Slow camera drift scale over the whole clip (1 = none). */
  drift: number;
  /** Entry animation of each word. */
  wordIn: 'rise' | 'pop' | 'blur' | 'type' | 'slide';
};

export const THEMES: Record<StyleId, Theme> = {
  'cine-glow': {
    id: 'cine-glow',
    label: 'Cine Glow',
    grade: 'contrast(1.08) saturate(0.88) sepia(0.12) brightness(0.97)',
    vignette:
      'radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%), linear-gradient(180deg, rgba(20,30,10,0.0) 50%, rgba(0,0,0,0.45) 100%)',
    accent: '#C8F53A',
    alert: '#FF5A4E',
    text: '#FFFFFF',
    leadFont: inter.fontFamily,
    leadWeight: 600,
    leadSize: 40,
    keyFont: inter.fontFamily,
    keyWeight: 800,
    keySize: 118,
    keyItalic: false,
    uppercase: false,
    keyPaint: 'glow',
    letterSpacing: -2,
    panelBg: 'rgba(20,24,16,0.55)',
    panelBorder: 'rgba(200,245,58,0.35)',
    panelText: '#FFFFFF',
    drift: 1.06,
    wordIn: 'blur',
  },
  'noir-neon': {
    id: 'noir-neon',
    label: 'Noir Neón',
    grade: 'contrast(1.12) saturate(0.85) brightness(0.9)',
    vignette:
      'linear-gradient(180deg, rgba(60,120,20,0.55) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 55%, rgba(5,8,4,0.92) 100%)',
    accent: '#7BDA2C',
    alert: '#FF4D4D',
    text: '#FFFFFF',
    leadFont: inter.fontFamily,
    leadWeight: 600,
    leadSize: 42,
    keyFont: archivo.fontFamily,
    keyWeight: 900,
    keySize: 120,
    keyItalic: false,
    uppercase: true,
    keyPaint: 'glow',
    letterSpacing: -3,
    panelBg: 'rgba(22,26,20,0.78)',
    panelBorder: 'rgba(255,255,255,0.10)',
    panelText: '#FFFFFF',
    drift: 1.03,
    wordIn: 'rise',
  },
  'oro-editorial': {
    id: 'oro-editorial',
    label: 'Oro Editorial',
    grade: 'contrast(1.06) saturate(0.9) sepia(0.22) brightness(0.96) hue-rotate(-6deg)',
    vignette:
      'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 50%, rgba(10,4,0,0.6) 100%)',
    accent: '#E8843A',
    alert: '#E8843A',
    text: '#FFFFFF',
    leadFont: inter.fontFamily,
    leadWeight: 500,
    leadSize: 40,
    keyFont: playfair.fontFamily,
    keyWeight: 600,
    keySize: 84,
    keyItalic: false,
    uppercase: true,
    keyPaint: 'serif',
    letterSpacing: 3,
    panelBg: '#FFFFFF',
    panelBorder: 'rgba(0,0,0,0.06)',
    panelText: '#1A1A1A',
    drift: 1.04,
    wordIn: 'type',
  },
  'lima-nocturna': {
    id: 'lima-nocturna',
    label: 'Lima Nocturna',
    grade: 'contrast(1.18) saturate(0.95) brightness(0.88)',
    vignette:
      'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.7) 100%)',
    accent: '#D8FF3C',
    alert: '#C0233A',
    text: '#FFFFFF',
    leadFont: inter.fontFamily,
    leadWeight: 700,
    leadSize: 46,
    keyFont: inter.fontFamily,
    keyWeight: 900,
    keySize: 130,
    keyItalic: false,
    uppercase: false,
    keyPaint: 'glow',
    letterSpacing: -4,
    panelBg: 'linear-gradient(90deg, rgba(120,10,30,0.85), rgba(60,5,15,0.55))',
    panelBorder: 'rgba(255,80,100,0.35)',
    panelText: '#FFFFFF',
    drift: 1.02,
    wordIn: 'pop',
  },
  'tech-flash': {
    id: 'tech-flash',
    label: 'Tech Flash',
    grade: 'contrast(1.05) saturate(1.05) brightness(1.0)',
    vignette:
      'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)',
    accent: '#B8FF4A',
    alert: '#FF2B4A',
    text: '#FFFFFF',
    leadFont: exo.fontFamily,
    leadWeight: 800,
    leadSize: 62,
    keyFont: exo.fontFamily,
    keyWeight: 900,
    keySize: 76,
    keyItalic: true,
    uppercase: true,
    keyPaint: 'metal',
    letterSpacing: 0,
    panelBg: 'rgba(255,255,255,0.10)',
    panelBorder: 'rgba(255,255,255,0.45)',
    panelText: '#FFFFFF',
    drift: 1.02,
    wordIn: 'pop',
  },
  'podcast-pro': {
    id: 'podcast-pro',
    label: 'Podcast Pro',
    grade: 'contrast(1.06) saturate(1.05) brightness(1.0)',
    vignette:
      'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.3) 100%)',
    accent: '#F2FF1F',
    alert: '#E8173C',
    text: '#FFFFFF',
    leadFont: poppins.fontFamily,
    leadWeight: 900,
    leadSize: 64,
    keyFont: poppins.fontFamily,
    keyWeight: 900,
    keySize: 64,
    keyItalic: true,
    uppercase: true,
    keyPaint: 'outline',
    letterSpacing: 0,
    panelBg: '#FFFFFF',
    panelBorder: 'rgba(0,0,0,0.06)',
    panelText: '#1A1A1A',
    drift: 1.02,
    wordIn: 'slide',
  },
};

export const UI_FONT = poppinsUp.fontFamily;
export const SANS = inter.fontFamily;

export const getTheme = (id: StyleId, accent?: string): Theme => {
  const t = THEMES[id];
  if (!t) throw new Error(`Unknown style "${id}". Use one of: ${Object.keys(THEMES).join(', ')}`);
  return accent ? {...t, accent} : t;
};
