import {interpolate, spring} from 'remotion';
import type {FaceTrack, Scene} from './types';

export const msToFrame = (ms: number, fps: number) => Math.round((ms / 1000) * fps);
export const frameToMs = (f: number, fps: number) => (f / fps) * 1000;

/** 0→1 entrance and 1→0 exit envelope for an element visible between start and end. */
export const envelope = (
  frame: number,
  fps: number,
  startMs: number,
  endMs: number,
  inMs = 220,
  outMs = 180,
) => {
  const t = frameToMs(frame, fps);
  if (t < startMs || t > endMs) return 0;
  const a = interpolate(t, [startMs, startMs + inMs], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const b = interpolate(t, [endMs - outMs, endMs], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return Math.min(a, b);
};

/** Springy 0→1 starting at a given ms. */
export const springAt = (frame: number, fps: number, atMs: number, damping = 14, mass = 0.6) =>
  spring({frame: frame - msToFrame(atMs, fps), fps, config: {damping, mass, stiffness: 140}});

export const isActive = (s: Scene, ms: number) =>
  'startMs' in s ? ms >= s.startMs && ms <= s.endMs : false;

/** Face centre at a time (normalised 0..1), falling back to upper-centre framing. */
export const faceAt = (track: FaceTrack | null, ms: number) => {
  const fallback = {x: 0.5, y: 0.33, w: 0.3};
  if (!track || track.points.length === 0) return fallback;
  const idx = Math.min(track.points.length - 1, Math.max(0, Math.round((ms / 1000) * track.fps)));
  // Smooth over a small window so the camera does not jitter.
  let sx = 0, sy = 0, sw = 0, n = 0;
  for (let i = idx - 4; i <= idx + 4; i++) {
    const p = track.points[i];
    if (!p || p.w <= 0) continue;
    sx += p.x; sy += p.y; sw += p.w; n++;
  }
  return n ? {x: sx / n, y: sy / n, w: sw / n} : fallback;
};

export const upper = (s: string, on: boolean) => (on ? s.toLocaleUpperCase('es') : s);
