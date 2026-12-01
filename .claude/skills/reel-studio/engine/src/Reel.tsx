import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {EditPlan, FaceTrack, Scene} from './types';
import {FONT_FACES, getTheme, SANS, type Theme} from './styles/themes';
import {Captions} from './components/Captions';
import {
  AlertOverlay,
  ChatCard,
  EmojiPop,
  Flash,
  ImageInsert,
  ListOverlay,
  NameTag,
  ProgressOverlay,
  RecOverlay,
  Rings,
  Stat,
  TextSlide,
} from './components/Overlays';
import {envelope, faceAt, frameToMs, msToFrame, upper} from './util';

const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONT_FACES.map((f) => document.fonts.load(f)))
      .catch(() => undefined)
      .finally(() => continueRender(handle));
  }, [handle]);
};

const useFaceTrack = (file?: string) => {
  const [track, setTrack] = useState<FaceTrack | null>(null);
  const [handle] = useState(() => (file ? delayRender('face track') : null));
  useEffect(() => {
    if (!file || handle === null) return;
    fetch(staticFile(file))
      .then((r) => r.json())
      .then((j: FaceTrack) => setTrack(j))
      .catch(() => setTrack(null))
      .finally(() => continueRender(handle));
  }, [file, handle]);
  return track;
};

/** Camera: slow drift over the clip plus spring punch-ins centred on the face. */
const useCamera = (plan: EditPlan, theme: Theme, face: FaceTrack | null) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const ms = frameToMs(frame, fps);
  const drift = interpolate(frame, [0, durationInFrames], [1, theme.drift]);
  let punch = 1;
  for (const s of plan.scenes) {
    if (s.type !== 'punchIn') continue;
    const target = s.scale ?? 1.22;
    const a = spring({frame: frame - msToFrame(s.startMs, fps), fps, config: {damping: 20, mass: 0.7}});
    const b = spring({frame: frame - msToFrame(s.endMs, fps), fps, config: {damping: 22, mass: 0.7}});
    punch *= 1 + (target - 1) * Math.max(0, a - b);
  }
  const f = faceAt(face, ms);
  return {scale: drift * punch, ox: f.x * 100, oy: f.y * 100};
};

const Footage: React.FC<{
  plan: EditPlan;
  theme: Theme;
  cam: {scale: number; ox: number; oy: number};
  layer: 'base' | 'fg';
  extraFilter?: string;
  muted?: boolean;
}> = ({plan, theme, cam, layer, extraFilter, muted}) => {
  const src = layer === 'fg' ? plan.foreground! : plan.video;
  return (
    <AbsoluteFill style={{transform: `scale(${cam.scale})`, transformOrigin: `${cam.ox}% ${cam.oy}%`}}>
      <OffthreadVideo
        src={staticFile(src)}
        transparent={layer === 'fg'}
        muted={muted ?? layer === 'fg'}
        style={{width: '100%', height: '100%', objectFit: 'cover', filter: `${theme.grade} ${extraFilter ?? ''}`}}
      />
    </AbsoluteFill>
  );
};

const BigWord: React.FC<{scene: Extract<Scene, {type: 'bigWord'}>; theme: Theme}> = ({scene, theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const env = envelope(frame, fps, scene.startMs, scene.endMs, 260, 200);
  if (env <= 0) return null;
  const text = upper(scene.text, true);
  const size = Math.min(300, Math.floor(1300 / Math.max(4, text.length)));
  const rise = interpolate(env, [0, 1], [80, 0]);
  return (
    <AbsoluteFill style={{opacity: env}}>
      <div
        style={{
          position: 'absolute',
          top: '13%',
          left: -200,
          right: -200,
          display: 'flex',
          justifyContent: 'center',
          fontFamily: theme.keyFont,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 0.9,
          letterSpacing: -4,
          fontStyle: theme.keyItalic ? 'italic' : 'normal',
          color: theme.accent,
          textShadow: `0 0 40px ${theme.accent}66`,
          transform: `translateY(${rise}px)`,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** Speaker in a card (top) or circle (left) over a styled backdrop. */
const PipStage: React.FC<{plan: EditPlan; theme: Theme; scene: Extract<Scene, {type: 'pip'}>}> = ({plan, theme, scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const env = envelope(frame, fps, scene.startMs, scene.endMs, 260, 220);
  if (env <= 0) return null;
  const light = theme.id === 'oro-editorial' || theme.id === 'podcast-pro';
  const circle = (scene.layout ?? (theme.id === 'oro-editorial' ? 'circle' : 'card')) === 'circle';
  const backdrop = light
    ? 'radial-gradient(ellipse at 60% 30%, #FFFFFF, #ECECEC)'
    : `radial-gradient(ellipse at 50% -10%, ${theme.accent}AA 0%, ${theme.accent}33 30%, #0A0C08 70%), #0A0C08`;
  const box: React.CSSProperties = circle
    ? {left: -180, top: 560, width: 720, height: 720, borderRadius: 360}
    : {left: 70, top: 110, width: 940, height: 820, borderRadius: 44};
  const k = interpolate(env, [0, 1], [0.6, 1]);
  return (
    <AbsoluteFill style={{background: backdrop, opacity: Math.min(1, env * 1.6)}}>
      <div
        style={{
          position: 'absolute',
          ...box,
          overflow: 'hidden',
          transform: `scale(${k})`,
          boxShadow: light ? '0 30px 80px rgba(0,0,0,0.3)' : `0 0 0 2px ${theme.accent}55, 0 30px 80px rgba(0,0,0,0.6)`,
        }}
      >
        <OffthreadVideo
          src={staticFile(plan.video)}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', filter: theme.grade}}
        />
      </div>
      {light && !circle ? null : light ? (
        <div style={{position: 'absolute', right: -120, bottom: -120, width: 520, height: 520, borderRadius: 260, background: `${theme.accent}`, opacity: 0.9, filter: 'blur(2px)'}} />
      ) : null}
    </AbsoluteFill>
  );
};

/** Black-and-white cut-out of the speaker with a white outline, frame and name badge. */
const StickerStage: React.FC<{plan: EditPlan; theme: Theme; scene: Extract<Scene, {type: 'sticker'}>}> = ({plan, theme, scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const env = envelope(frame, fps, scene.startMs, scene.endMs, 240, 200);
  if (env <= 0) return null;
  const pop = spring({frame: frame - msToFrame(scene.startMs + 120, fps), fps, config: {damping: 12, mass: 0.6}});
  const outline =
    'drop-shadow(0 0 0 #fff) drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff) drop-shadow(0 6px 0 #fff) drop-shadow(0 -6px 0 #fff) drop-shadow(0 20px 30px rgba(0,0,0,0.5))';
  return (
    <AbsoluteFill style={{opacity: env}}>
      <AbsoluteFill style={{filter: 'blur(22px) brightness(0.55)'}}>
        <OffthreadVideo src={staticFile(plan.video)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: theme.grade}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 90, right: 90, top: 150, bottom: 260, borderRadius: 36, border: `3px solid ${theme.accent}`, boxShadow: `0 0 26px ${theme.accent}55`}} />
      {plan.foreground ? (
        <AbsoluteFill style={{transform: `scale(${interpolate(pop, [0, 1], [0.9, 0.86])})`, transformOrigin: '50% 60%', filter: outline}}>
          <OffthreadVideo src={staticFile(plan.foreground)} transparent muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.15)'}} />
        </AbsoluteFill>
      ) : (
        <div style={{position: 'absolute', left: 140, right: 140, top: 200, bottom: 320, borderRadius: 30, overflow: 'hidden', border: '8px solid #fff'}}>
          <OffthreadVideo src={staticFile(plan.video)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.15)'}} />
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '58%',
          transform: `translateX(-50%) rotate(-4deg) scale(${pop})`,
          background: '#fff',
          borderRadius: 22,
          padding: '14px 30px',
          boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
          textAlign: 'center',
        }}
      >
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 52, color: '#111'}}>
          {scene.name} <span style={{color: '#1D9BF0'}}>✓</span>
        </div>
        {scene.subtitle && <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 26, color: '#555'}}>{scene.subtitle}</div>}
      </div>
    </AbsoluteFill>
  );
};

const COVER = new Set<Scene['type']>(['textSlide', 'image', 'sticker']);

export const Reel: React.FC<EditPlan> = (plan) => {
  const theme = getTheme(plan.style, plan.accent);
  useFonts();
  const face = useFaceTrack(plan.faceTrack);
  const cam = useCamera(plan, theme, face);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = frameToMs(frame, fps);

  const active = (t: Scene['type']) => plan.scenes.filter((s) => s.type === t);
  const hideCaptions = (t: number) =>
    plan.scenes.some(
      (s) =>
        'startMs' in s &&
        t >= s.startMs &&
        t <= s.endMs &&
        (COVER.has(s.type) || s.type === 'list' ||
          s.type === 'chat' || s.type === 'stat' || s.type === 'alert' || (s.type === 'nameTag' && theme.id !== 'cine-glow' && theme.id !== 'oro-editorial' && theme.id !== 'tech-flash')),
    );
  const behindActive = plan.foreground
    ? plan.scenes.some((s) => (s.type === 'bigWord' || s.type === 'rings') && 'startMs' in s && ms >= s.startMs - 300 && ms <= s.endMs + 300)
    : false;

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Footage plan={plan} theme={theme} cam={cam} layer="base" />
      {active('rings').map((s, i) => <Rings key={`r${i}`} scene={s as never} theme={theme} face={face} />)}
      {active('bigWord').map((s, i) => <BigWord key={`b${i}`} scene={s as never} theme={theme} />)}
      {behindActive && <Footage plan={plan} theme={theme} cam={cam} layer="fg" />}
      <AbsoluteFill style={{background: theme.vignette, pointerEvents: 'none'}} />

      {active('pip').map((s, i) => <PipStage key={`p${i}`} plan={plan} theme={theme} scene={s as never} />)}
      {active('rec').map((s, i) => <RecOverlay key={`rec${i}`} scene={s as never} theme={theme} face={face} />)}
      {active('progress').map((s, i) => <ProgressOverlay key={`pr${i}`} scene={s as never} theme={theme} face={face} />)}
      {active('list').map((s, i) => <ListOverlay key={`l${i}`} scene={s as never} theme={theme} face={face} />)}
      {active('alert').map((s, i) => <AlertOverlay key={`a${i}`} scene={s as never} theme={theme} face={face} />)}
      {active('stat').map((s, i) => <Stat key={`st${i}`} scene={s as never} theme={theme} face={face} />)}
      {active('nameTag').map((s, i) => <NameTag key={`n${i}`} scene={s as never} theme={theme} face={face} />)}
      {active('chat').map((s, i) => <ChatCard key={`c${i}`} scene={s as never} theme={theme} face={face} />)}
      {active('emoji').map((s, i) => <EmojiPop key={`e${i}`} scene={s as never} theme={theme} face={face} />)}

      <Captions
        theme={theme}
        words={plan.words}
        groups={plan.captions}
        hidden={hideCaptions}
        topOverride={(t) =>
          plan.scenes.some((s) => s.type === 'pip' && (s.layout ?? 'card') === 'card' && theme.id !== 'oro-editorial' && t >= s.startMs && t <= s.endMs)
            ? 0.52
            : undefined
        }
      />

      {active('sticker').map((s, i) => <StickerStage key={`sk${i}`} plan={plan} theme={theme} scene={s as never} />)}
      {active('textSlide').map((s, i) => <TextSlide key={`t${i}`} scene={s as never} theme={theme} face={face} />)}
      {active('image').map((s, i) => <ImageInsert key={`i${i}`} scene={s as never} theme={theme} face={face} />)}
      {plan.scenes.filter((s) => s.type === 'flash').map((s, i) => <Flash key={`f${i}`} atMs={(s as {atMs: number}).atMs} theme={theme} />)}
      {theme.id === 'cine-glow' && <FilmGrain />}
    </AbsoluteFill>
  );
};

const FilmGrain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: 0.07,
        mixBlendMode: 'overlay',
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        backgroundPosition: `${(frame * 37) % 220}px ${(frame * 53) % 220}px`,
      }}
    />
  );
};
