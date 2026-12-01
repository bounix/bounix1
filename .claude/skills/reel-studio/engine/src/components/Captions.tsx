import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {CaptionGroup, Word} from '../types';
import type {Theme} from '../styles/themes';
import {frameToMs, springAt, upper} from '../util';

const POS: Record<NonNullable<CaptionGroup['position']>, number> = {
  top: 0.1,
  center: 0.42,
  chest: 0.58,
  low: 0.74,
};

/** Time window during which a group is on screen. */
export const groupWindow = (g: CaptionGroup, words: Word[], next?: CaptionGroup) => {
  const first = words[g.words[0]];
  const last = words[g.words[g.words.length - 1]];
  const nextStart = next ? words[next.words[0]].startMs : Infinity;
  const end = Math.min(last.endMs + 700, nextStart - 40);
  return {start: first.startMs - 60, end: Math.max(end, last.endMs)};
};

const keyPaint = (theme: Theme, color: string): React.CSSProperties => {
  switch (theme.keyPaint) {
    case 'glow':
      return {
        color,
        textShadow: `0 0 18px ${color}88, 0 0 46px ${color}55, 0 6px 24px rgba(0,0,0,0.55)`,
      };
    case 'metal':
      return {
        backgroundImage: `linear-gradient(180deg, #FFFFFF 0%, #F4F4F4 38%, #9A9A9A 52%, #FFFFFF 70%, #D8D8D8 100%)`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
        filter: 'drop-shadow(0 5px 0 rgba(0,0,0,0.55)) drop-shadow(0 10px 22px rgba(0,0,0,0.6))',
      };
    case 'outline':
      return {
        color,
        WebkitTextStroke: '2px rgba(0,0,0,0.75)',
        paintOrder: 'stroke fill',
        textShadow: '0 5px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.55)',
      };
    case 'serif':
      return {color, textShadow: '0 2px 3px rgba(0,0,0,0.85), 0 0 14px rgba(0,0,0,0.75), 0 6px 26px rgba(0,0,0,0.7)'};
    default:
      return {color, textShadow: '0 6px 24px rgba(0,0,0,0.55)'};
  }
};

const wordStyle = (theme: Theme, p: number, kind: 'lead' | 'key'): React.CSSProperties => {
  const k = Math.max(0, Math.min(1, p));
  switch (theme.wordIn) {
    case 'pop':
      return {opacity: k, transform: `scale(${interpolate(k, [0, 1], [0.6, 1])})`};
    case 'blur':
      return {opacity: k, filter: `blur(${(1 - k) * 14}px)`, transform: `translateY(${(1 - k) * 18}px)`};
    case 'type':
      return {opacity: k > 0.05 ? 1 : 0, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)`};
    case 'slide':
      return {opacity: k, transform: `translateX(${(1 - k) * (kind === 'key' ? -60 : 60)}px)`};
    default:
      return {opacity: k, transform: `translateY(${(1 - k) * 30}px)`};
  }
};

export const Captions: React.FC<{
  theme: Theme;
  words: Word[];
  groups: CaptionGroup[];
  hidden: (ms: number) => boolean;
  topOverride?: (ms: number) => number | undefined;
}> = ({theme, words, groups, hidden, topOverride}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const ms = frameToMs(frame, fps);
  if (hidden(ms)) return null;

  const gi = groups.findIndex((g, i) => {
    const w = groupWindow(g, words, groups[i + 1]);
    return ms >= w.start && ms <= w.end;
  });
  if (gi < 0) return null;
  const g = groups[gi];
  const win = groupWindow(g, words, groups[gi + 1]);
  const out = interpolate(ms, [win.end - 140, win.end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const emph = new Set(g.emphasis ?? []);
  const lead = g.words.filter((i) => !emph.has(i));
  const keys = g.words.filter((i) => emph.has(i));
  const color = g.tone === 'alert' ? theme.alert : g.tone === 'white' ? '#FFFFFF' : theme.accent;
  const top = topOverride?.(ms) ?? POS[g.position ?? 'chest'];
  const isPodcast = theme.id === 'podcast-pro';
  const isTech = theme.id === 'tech-flash';

  const renderWord = (i: number, kind: 'lead' | 'key') => {
    const w = words[i];
    const p = springAt(frame, fps, w.startMs - 40, 16, 0.5);
    const txt = upper(w.text, theme.uppercase || ((isPodcast || isTech) && kind === 'lead'));
    return (
      <span key={i} style={{display: 'inline-block', marginRight: kind === 'key' ? '0.22em' : '0.26em', ...(kind === 'key' ? keyPaintStyle : leadPaintStyle), ...wordStyle(theme, p, kind)}}>
        {txt}
      </span>
    );
  };

  const mark = g.mark ?? (theme.id === 'oro-editorial' && g.tone === 'alert' ? 'box' : 'none');
  const leadPaintStyle: React.CSSProperties = isTech
    ? keyPaint({...theme, keyPaint: 'metal'}, '#FFF')
    : isPodcast
      ? keyPaint({...theme, keyPaint: 'outline'}, '#FFFFFF')
      : {};
  const keyPaintStyle: React.CSSProperties = {
    ...keyPaint(theme, color),
    ...(isTech && g.tone !== 'white'
      ? {backgroundImage: `linear-gradient(180deg, ${color} 0%, ${color} 45%, ${shade(color)} 55%, ${color} 100%)`}
      : {}),
    ...(mark === 'box' ? {color: '#FFF', textShadow: 'none', backgroundImage: 'none', WebkitTextStroke: '0px'} : {}),
  };

  // Lead (small) line style.
  const leadStyle: React.CSSProperties = {
    fontFamily: theme.leadFont,
    fontWeight: theme.leadWeight,
    fontSize: theme.leadSize,
    fontStyle: isPodcast || isTech ? 'italic' : 'normal',
    lineHeight: 1.05,
    color: theme.text,
    textShadow: '0 3px 14px rgba(0,0,0,0.7)',
  };

  const keyStyle: React.CSSProperties = {
    fontFamily: theme.keyFont,
    fontWeight: theme.keyWeight,
    fontSize: theme.keySize * (keys.length > 2 ? 0.78 : 1),
    fontStyle: theme.keyItalic ? 'italic' : 'normal',
    letterSpacing: theme.letterSpacing,
    lineHeight: 1.0,
  };

  const keyStart = keys.length ? words[keys[0]].startMs : 0;
  const markP = springAt(frame, fps, keyStart + 120, 18, 0.6);

  return (
    <AbsoluteFill style={{opacity: out, pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: `${top * 100}%`,
          left: 70,
          right: 70,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 6,
        }}
      >
        {lead.length > 0 && <div style={{...leadStyle, maxWidth: width - 140}}>{lead.map((i) => renderWord(i, 'lead'))}</div>}
        {keys.length > 0 && (
          <div style={{position: 'relative', maxWidth: width - 120}}>
            {mark === 'box' && (
              <div
                style={{
                  position: 'absolute',
                  inset: '-6px -18px',
                  background: g.tone === 'alert' ? theme.alert : theme.accent,
                  transformOrigin: 'left center',
                  transform: `scaleX(${markP})`,
                }}
              />
            )}
            <div style={{...keyStyle, position: 'relative'}}>
              {keys.map((i) => renderWord(i, 'key'))}
            </div>
            {mark === 'strike' && (
              <div
                style={{
                  position: 'absolute',
                  left: -10,
                  right: -10,
                  top: '52%',
                  height: 9,
                  borderRadius: 5,
                  background: theme.alert,
                  transformOrigin: 'left center',
                  transform: `scaleX(${markP}) rotate(-2deg)`,
                }}
              />
            )}
            {mark === 'underline' && (
              <svg width="100%" height="28" viewBox="0 0 300 28" preserveAspectRatio="none" style={{position: 'absolute', left: 0, bottom: -26}}>
                <path
                  d="M4 18 C 80 6, 200 6, 296 14"
                  stroke={color}
                  strokeWidth="6"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray="320"
                  strokeDashoffset={320 * (1 - markP)}
                />
              </svg>
            )}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const shade = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.round(((n >> 16) & 255) * 0.62);
  const g = Math.round(((n >> 8) & 255) * 0.62);
  const b = Math.round((n & 255) * 0.62);
  return `rgb(${r},${g},${b})`;
};
