import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {FaceTrack, Item, Scene} from '../types';
import type {Theme} from '../styles/themes';
import {SANS, UI_FONT} from '../styles/themes';
import {envelope, faceAt, frameToMs, springAt, upper} from '../util';

type P<T extends Scene['type']> = {scene: Extract<Scene, {type: T}>; theme: Theme; face: FaceTrack | null};

const LIGHT = new Set(['oro-editorial', 'podcast-pro']);

const useT = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  return {frame, fps, width, height, ms: frameToMs(frame, fps)};
};

const Icon: React.FC<{icon?: string; theme: Theme; size?: number; dark?: boolean}> = ({icon, theme, size = 64, dark}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.28,
      background: dark ? '#EDEDED' : `linear-gradient(160deg, ${theme.accent}, ${theme.accent}AA)`,
      boxShadow: dark ? 'none' : `0 0 22px ${theme.accent}66, inset 0 2px 0 rgba(255,255,255,0.45)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: size * 0.52,
      color: '#0B0F06',
      fontFamily: SANS,
      fontWeight: 900,
      flexShrink: 0,
    }}
  >
    {icon ?? '✓'}
  </div>
);

/* ---------------- Lists ---------------- */

const defaultListVariant = (t: Theme): NonNullable<Extract<Scene, {type: 'list'}>['variant']> =>
  ({
    'cine-glow': 'rows',
    'noir-neon': 'tiles',
    'oro-editorial': 'panel',
    'lima-nocturna': 'rows',
    'tech-flash': 'checks',
    'podcast-pro': 'panel',
  } as const)[t.id];

export const ListOverlay: React.FC<P<'list'>> = ({scene, theme}) => {
  const {frame, fps, ms} = useT();
  const env = envelope(frame, fps, scene.startMs, scene.endMs);
  if (env <= 0) return null;
  const variant = scene.variant ?? defaultListVariant(theme);
  const shown = scene.items.filter((it) => ms >= it.atMs - 80);

  if (variant === 'panel') {
    const rise = springAt(frame, fps, scene.startMs, 18, 0.7);
    return (
      <AbsoluteFill style={{opacity: env}}>
        <div
          style={{
            position: 'absolute',
            left: 70,
            right: 70,
            bottom: -40,
            top: interpolate(rise, [0, 1], [1920, 1060]),
            background: '#FFFFFF',
            borderRadius: 54,
            boxShadow: '0 -20px 60px rgba(0,0,0,0.35)',
            padding: '60px 44px',
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
          }}
        >
          {scene.title && (
            <div style={{fontFamily: UI_FONT, fontWeight: 700, fontSize: 40, color: '#111', marginBottom: 8}}>{scene.title}</div>
          )}
          {shown.map((it, i) => {
            const p = springAt(frame, fps, it.atMs, 15, 0.5);
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 22,
                  background: '#EEF0F2',
                  borderRadius: 22,
                  padding: '18px 26px',
                  fontFamily: UI_FONT,
                  fontWeight: 600,
                  fontSize: 36,
                  color: '#1B1B1B',
                  opacity: p,
                  transform: `translateY(${(1 - p) * 40}px)`,
                }}
              >
                <span style={{fontSize: 38}}>{it.icon ?? '•'}</span>
                <span style={{flex: 1, textAlign: 'center'}}>{it.text}</span>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  if (variant === 'tiles') {
    return (
      <AbsoluteFill style={{opacity: env}}>
        <div style={{position: 'absolute', top: '72%', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 22}}>
          {shown.map((it, i) => {
            const p = springAt(frame, fps, it.atMs, 12, 0.5);
            return (
              <div
                key={i}
                style={{
                  width: 210,
                  padding: '26px 10px 22px',
                  borderRadius: 30,
                  background: theme.panelBg,
                  border: `1px solid ${theme.panelBorder}`,
                  boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 16,
                  transform: `scale(${p}) translateY(${(1 - p) * 30}px)`,
                  opacity: p,
                }}
              >
                <Icon icon={it.icon} theme={theme} size={78} />
                <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: theme.panelText, textAlign: 'center'}}>{it.text}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  // rows / checks
  return (
    <AbsoluteFill style={{opacity: env}}>
      <div style={{position: 'absolute', top: '64%', left: 110, right: 110, display: 'flex', flexDirection: 'column', gap: 18}}>
        {scene.title && (
          <div style={{fontFamily: theme.keyFont, fontWeight: 800, fontSize: 48, ...(LIGHT.has(theme.id) ? {color: '#151515'} : {color: theme.text, textShadow: '0 3px 14px rgba(0,0,0,0.6)'})}}>
            {upper(scene.title, theme.uppercase)}
          </div>
        )}
        {shown.map((it, i) => {
          const p = springAt(frame, fps, it.atMs, 15, 0.5);
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '18px 26px',
                borderRadius: variant === 'checks' ? 24 : 20,
                background: theme.panelBg,
                border: `1.5px solid ${theme.panelBorder}`,
                backdropFilter: 'blur(14px)',
                fontFamily: SANS,
                fontWeight: 600,
                fontSize: 36,
                color: theme.panelText,
                opacity: p,
                transform: `translateX(${(1 - p) * -60}px)`,
                boxShadow: '0 14px 30px rgba(0,0,0,0.35)',
              }}
            >
              {variant === 'checks' ? (
                <div style={{width: 46, height: 46, borderRadius: 10, background: '#FF8A2B', color: '#fff', fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900}}>✓</div>
              ) : (
                <Icon icon={it.icon} theme={theme} size={52} />
              )}
              <span>{it.text}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Progress / step tracker ---------------- */

export const ProgressOverlay: React.FC<P<'progress'>> = ({scene, theme}) => {
  const {frame, fps, ms} = useT();
  const env = envelope(frame, fps, scene.startMs, scene.endMs);
  if (env <= 0) return null;
  const n = scene.steps.length;
  const total = scene.endMs - scene.startMs;
  const fill = interpolate(ms, [scene.startMs, scene.startMs + total * 0.92], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const reached = scene.steps.filter((s) => ms >= s.atMs).length;
  return (
    <AbsoluteFill style={{opacity: env}}>
      <div style={{position: 'absolute', left: 100, right: 100, top: '87%'}}>
        <div style={{display: 'flex', gap: 10}}>
          {scene.steps.map((s, i) => {
            const segStart = s.atMs;
            const segEnd = scene.steps[i + 1]?.atMs ?? scene.endMs - 300;
            const f = interpolate(ms, [segStart, segEnd], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return (
              <div key={i} style={{flex: 1}}>
                <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 24, color: i < reached ? theme.accent : 'rgba(255,255,255,0.55)', marginBottom: 10}}>
                  {s.text}
                </div>
                <div style={{height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.18)', overflow: 'hidden'}}>
                  <div style={{width: `${f * 100}%`, height: '100%', background: theme.accent, boxShadow: `0 0 18px ${theme.accent}`}} />
                </div>
              </div>
            );
          })}
        </div>
        {n === 0 && (
          <div style={{height: 6, background: 'rgba(255,255,255,0.2)'}}>
            <div style={{width: `${fill * 100}%`, height: '100%', background: theme.accent}} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Full-screen text slide ---------------- */

export const TextSlide: React.FC<P<'textSlide'>> = ({scene, theme}) => {
  const {frame, fps} = useT();
  const env = envelope(frame, fps, scene.startMs, scene.endMs, 120, 120);
  if (env <= 0) return null;
  const white = scene.variant === 'white';
  const bg = white ? 'radial-gradient(ellipse at 50% 40%, #FFFFFF, #E9E9E9)' : 'radial-gradient(ellipse at 50% 45%, #1A1A1A, #050505)';
  const fg = white ? '#151515' : '#FFFFFF';
  const lines = scene.repeat ? Array.from({length: 7}, () => scene.lines[0]) : scene.lines;
  return (
    <AbsoluteFill style={{background: bg, opacity: env, justifyContent: 'center', alignItems: 'center', padding: 80}}>
      {lines.map((l, i) => {
        const p = springAt(frame, fps, scene.startMs + i * (scene.repeat ? 45 : 160), 16, 0.5);
        const mid = (lines.length - 1) / 2;
        const fade = scene.repeat ? 1 - Math.abs(i - mid) / (mid + 1) : 1;
        return (
          <div
            key={i}
            style={{
              fontFamily: theme.id === 'oro-editorial' ? SANS : theme.keyFont,
              fontWeight: 800,
              fontSize: scene.repeat ? 92 : 78,
              lineHeight: 1.06,
              color: fg,
              opacity: p * fade,
              textAlign: 'center',
              transform: `translateY(${(1 - p) * 24}px) scale(${scene.repeat && i === Math.round(mid) ? 1.06 : 1})`,
              fontStyle: theme.keyItalic ? 'italic' : 'normal',
            }}
          >
            {renderHighlight(upper(l, theme.uppercase || !!scene.repeat), scene.highlight, theme)}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const renderHighlight = (line: string, hl: string | undefined, theme: Theme) => {
  if (!hl) return line;
  const idx = line.toLowerCase().indexOf(hl.toLowerCase());
  if (idx < 0) return line;
  return (
    <>
      {line.slice(0, idx)}
      <span style={{color: theme.accent, borderBottom: `5px solid ${theme.accent}`}}>{line.slice(idx, idx + hl.length)}</span>
      {line.slice(idx + hl.length)}
    </>
  );
};

/* ---------------- Name tag ---------------- */

export const NameTag: React.FC<P<'nameTag'>> = ({scene, theme, face}) => {
  const {frame, fps, ms} = useT();
  const env = envelope(frame, fps, scene.startMs, scene.endMs);
  if (env <= 0) return null;
  const p = springAt(frame, fps, scene.startMs, 14, 0.5);

  if (theme.id === 'podcast-pro' || theme.id === 'lima-nocturna') {
    const f = faceAt(face, ms);
    const box = Math.max(300, Math.min(620, f.w * 1080 * 1.5));
    const cx = f.x * 1080;
    const cy = f.y * 1920;
    const corner = (r: number): React.CSSProperties => ({
      position: 'absolute',
      width: 60,
      height: 60,
      borderColor: '#FFFFFF',
      borderStyle: 'solid',
      borderWidth: 0,
      transform: `rotate(${r}deg)`,
    });
    const s = interpolate(p, [0, 1], [1.4, 1]);
    return (
      <AbsoluteFill style={{opacity: env}}>
        <div style={{position: 'absolute', left: cx - box / 2, top: cy - box / 2, width: box, height: box, transform: `scale(${s})`}}>
          <div style={{...corner(0), left: 0, top: 0, borderLeftWidth: 7, borderTopWidth: 7}} />
          <div style={{...corner(0), right: 0, top: 0, borderRightWidth: 7, borderTopWidth: 7}} />
          <div style={{...corner(0), left: 0, bottom: 0, borderLeftWidth: 7, borderBottomWidth: 7}} />
          <div style={{...corner(0), right: 0, bottom: 0, borderRightWidth: 7, borderBottomWidth: 7}} />
        </div>
        <div
          style={{
            position: 'absolute',
            left: Math.max(60, cx - 260),
            top: cy + box / 2 + 30,
            fontFamily: theme.keyFont,
            fontWeight: 900,
            fontStyle: 'italic',
            fontSize: 64,
            color: '#FFF',
            textShadow: '0 4px 0 rgba(0,0,0,0.5), 0 8px 20px rgba(0,0,0,0.5)',
            opacity: p,
          }}
        >
          {scene.lead ?? 'Hola, soy'} <span style={{color: theme.accent}}>{scene.name}</span>
        </div>
      </AbsoluteFill>
    );
  }

  if (theme.id === 'noir-neon') {
    return (
      <AbsoluteFill style={{opacity: env}}>
        <div style={{position: 'absolute', top: '62%', left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`}}>
          <Icon icon="✓" theme={theme} size={74} />
          <div style={{fontFamily: theme.keyFont, fontWeight: 900, fontSize: 84, color: theme.accent, textShadow: `0 0 30px ${theme.accent}77`}}>
            {upper(scene.name, true)}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Pill badge (cine / oro / tech)
  return (
    <AbsoluteFill style={{opacity: env}}>
      <div
        style={{
          position: 'absolute',
          top: '87%',
          left: '50%',
          transform: `translateX(-50%) scale(${interpolate(p, [0, 1], [0.6, 1])})`,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '14px 28px 14px 16px',
          borderRadius: 60,
          background: 'rgba(15,15,15,0.72)',
          border: '1px solid rgba(255,255,255,0.15)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div style={{width: 52, height: 52, borderRadius: 26, background: '#FF2D2D', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 24}}>▶</div>
        <div style={{display: 'flex', flexDirection: 'column'}}>
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 34, color: '#fff'}}>
            {scene.name} <span style={{color: theme.accent}}>✓</span>
          </span>
          {scene.subtitle && <span style={{fontFamily: SANS, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.7)'}}>{scene.subtitle}</span>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Alert rows ---------------- */

export const AlertOverlay: React.FC<P<'alert'>> = ({scene, theme}) => {
  const {frame, fps, ms} = useT();
  const env = envelope(frame, fps, scene.startMs, scene.endMs);
  if (env <= 0) return null;
  return (
    <AbsoluteFill style={{opacity: env}}>
      <div style={{position: 'absolute', top: '58%', left: 120, right: 120, display: 'flex', flexDirection: 'column', gap: 22}}>
        {scene.rows.filter((r) => ms >= r.atMs - 60).map((r, i) => {
          const p = springAt(frame, fps, r.atMs, 14, 0.5);
          const chars = Math.floor(interpolate(ms, [r.atMs, r.atMs + 600], [0, r.text.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '20px 30px',
                borderRadius: 26,
                background: `linear-gradient(90deg, ${theme.alert}EE, ${theme.alert}55)`,
                border: `1.5px solid ${theme.alert}`,
                boxShadow: `0 0 30px ${theme.alert}55`,
                fontFamily: SANS,
                fontWeight: 600,
                fontSize: 38,
                color: '#FFF',
                opacity: p,
                transform: `translateY(${(1 - p) * 30}px)`,
              }}
            >
              <span style={{fontSize: 40}}>{r.icon ?? '⚠️'}</span>
              <span>{r.text.slice(0, chars)}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Image insert ---------------- */

export const ImageInsert: React.FC<P<'image'>> = ({scene}) => {
  const {frame, fps, ms} = useT();
  const env = envelope(frame, fps, scene.startMs, scene.endMs, 150, 150);
  if (env <= 0) return null;
  const p = springAt(frame, fps, scene.startMs, 16, 0.6);
  const push = interpolate(ms, [scene.startMs, scene.endMs], [1, 1.08]);
  return (
    <AbsoluteFill style={{background: '#FFFFFF', opacity: env, justifyContent: 'center', alignItems: 'center'}}>
      <Img
        src={staticFile(scene.src)}
        style={{
          width: '86%',
          maxHeight: '70%',
          objectFit: 'contain',
          borderRadius: 26,
          boxShadow: '0 30px 70px rgba(0,0,0,0.25)',
          transform: `scale(${interpolate(p, [0, 1], [0.8, 1]) * push})`,
        }}
      />
      {scene.caption && (
        <div style={{position: 'absolute', bottom: '10%', fontFamily: SANS, fontWeight: 700, fontSize: 44, color: '#111'}}>{scene.caption}</div>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- Flash / light leak ---------------- */

export const Flash: React.FC<{atMs: number; theme: Theme}> = ({atMs, theme}) => {
  const {ms} = useT();
  const d = ms - atMs;
  if (d < -350 || d > 450) return null;
  const x = interpolate(d, [-350, 450], [-60, 160]);
  const o = interpolate(Math.abs(d), [0, 420], [1, 0], {extrapolateRight: 'clamp'});
  const warm = theme.id === 'oro-editorial' || theme.id === 'tech-flash';
  const c = warm ? 'rgba(255,190,120,0.95)' : `${theme.accent}EE`;
  return (
    <AbsoluteFill
      style={{
        mixBlendMode: 'screen',
        opacity: o,
        background: `linear-gradient(105deg, transparent ${x - 30}%, ${c} ${x - 6}%, rgba(255,255,255,0.95) ${x}%, ${c} ${x + 6}%, transparent ${x + 30}%)`,
        filter: 'blur(18px)',
      }}
    />
  );
};

/* ---------------- Emoji pops ---------------- */

export const EmojiPop: React.FC<P<'emoji'>> = ({scene}) => {
  const {frame, fps} = useT();
  const env = envelope(frame, fps, scene.startMs, scene.endMs);
  if (env <= 0) return null;
  const n = scene.emojis.length;
  return (
    <AbsoluteFill style={{opacity: env}}>
      {scene.emojis.map((e, i) => {
        const p = springAt(frame, fps, scene.startMs + i * 90, 9, 0.5);
        const x = 540 + (i - (n - 1) / 2) * 130;
        const y = 1000 + Math.sin(i * 1.7) * 30 - p * 20;
        return (
          <div key={i} style={{position: 'absolute', left: x - 50, top: y, fontSize: 96, transform: `scale(${p}) rotate(${(i % 2 ? 1 : -1) * 10 * (1 - p)}deg)`}}>
            {e}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------- Chat card ---------------- */

export const ChatCard: React.FC<P<'chat'>> = ({scene}) => {
  const {frame, fps, ms} = useT();
  const env = envelope(frame, fps, scene.startMs, scene.endMs);
  if (env <= 0) return null;
  const p = springAt(frame, fps, scene.startMs, 14, 0.6);
  const chars = Math.floor(interpolate(ms, [scene.startMs + 200, scene.endMs - 400], [0, scene.text.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill style={{opacity: env}}>
      <div
        style={{
          position: 'absolute',
          left: 170,
          right: 170,
          top: '66%',
          background: '#FFFFFF',
          borderRadius: 34,
          padding: '56px 40px 36px',
          boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
          transform: `translateY(${(1 - p) * 120}px) scale(${interpolate(p, [0, 1], [0.85, 1])})`,
        }}
      >
        <div style={{position: 'absolute', top: -44, left: '50%', marginLeft: -44, width: 88, height: 88, borderRadius: 44, background: '#F3F3F3', border: '5px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50}}>
          {scene.author ?? '🙂'}
        </div>
        <div style={{fontFamily: UI_FONT, fontWeight: 500, fontSize: 34, color: '#1A1A1A', lineHeight: 1.3, minHeight: 90}}>
          {scene.text.slice(0, chars)}
          <span style={{opacity: Math.floor(frame / 8) % 2 ? 1 : 0}}>|</span>
        </div>
        <div style={{marginTop: 18, height: 54, borderRadius: 27, background: '#EFEFEF'}} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Viewfinder ---------------- */

export const RecOverlay: React.FC<P<'rec'>> = ({scene}) => {
  const {frame, fps} = useT();
  const env = envelope(frame, fps, scene.startMs, scene.endMs, 120, 120);
  if (env <= 0) return null;
  const c: React.CSSProperties = {position: 'absolute', width: 90, height: 90, borderColor: 'rgba(255,255,255,0.9)', borderStyle: 'solid', borderWidth: 0};
  return (
    <AbsoluteFill style={{opacity: env}}>
      <div style={{...c, left: 60, top: 90, borderLeftWidth: 5, borderTopWidth: 5}} />
      <div style={{...c, right: 60, top: 90, borderRightWidth: 5, borderTopWidth: 5}} />
      <div style={{...c, left: 60, bottom: 90, borderLeftWidth: 5, borderBottomWidth: 5}} />
      <div style={{...c, right: 60, bottom: 90, borderRightWidth: 5, borderBottomWidth: 5}} />
      <div style={{position: 'absolute', left: 95, top: 125, display: 'flex', alignItems: 'center', gap: 12, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: '#fff'}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: '#FF2D2D', opacity: Math.floor(frame / 15) % 2 ? 1 : 0.25}} />
        REC
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Rings ---------------- */

export const Rings: React.FC<P<'rings'>> = ({scene, theme, face}) => {
  const {frame, fps, ms} = useT();
  const env = envelope(frame, fps, scene.startMs, scene.endMs);
  if (env <= 0) return null;
  const f = faceAt(face, ms);
  const cx = f.x * 1080;
  const cy = f.y * 1920;
  const t = (ms - scene.startMs) / 1000;
  return (
    <AbsoluteFill style={{opacity: env}}>
      <svg width={1080} height={1920}>
        {[0, 1, 2].map((i) => {
          const r = 230 + ((t * 120 + i * 120) % 360);
          const o = 1 - (r - 230) / 360;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={theme.accent}
              strokeOpacity={o * 0.8}
              strokeWidth={theme.id === 'noir-neon' ? 3 : 4}
              strokeDasharray={theme.id === 'noir-neon' ? '10 14' : undefined}
              style={{filter: `drop-shadow(0 0 10px ${theme.accent})`}}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- Stat (big number with arc) ---------------- */

export const Stat: React.FC<P<'stat'>> = ({scene, theme, face}) => {
  const {frame, fps, ms} = useT();
  const env = envelope(frame, fps, scene.startMs, scene.endMs);
  if (env <= 0) return null;
  const p = springAt(frame, fps, scene.startMs, 12, 0.6);
  const f = faceAt(face, ms);
  const arc = interpolate(ms, [scene.startMs, scene.startMs + 900], [0, 1], {extrapolateRight: 'clamp'});
  const r = 330;
  const len = Math.PI * r;
  return (
    <AbsoluteFill style={{opacity: env}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle
          cx={f.x * 1080}
          cy={f.y * 1920}
          r={r}
          fill="none"
          stroke={theme.accent}
          strokeWidth={5}
          strokeDasharray={`${len * arc} ${2 * Math.PI * r}`}
          transform={`rotate(-80 ${f.x * 1080} ${f.y * 1920})`}
          style={{filter: `drop-shadow(0 0 12px ${theme.accent})`}}
          strokeLinecap="round"
        />
      </svg>
      <div style={{position: 'absolute', top: '56%', left: 0, right: 0, textAlign: 'center', transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`, opacity: p}}>
        {scene.label && <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,0.7)'}}>{scene.label}</div>}
        <div
          style={{
            fontFamily: theme.keyFont,
            fontWeight: 900,
            fontSize: 150,
            lineHeight: 1,
            color: theme.accent,
            fontStyle: theme.keyItalic ? 'italic' : 'normal',
            textShadow: `0 0 26px ${theme.accent}88, 0 0 60px ${theme.accent}55`,
          }}
        >
          {scene.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export type {Item};
