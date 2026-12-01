import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import type {EditPlan} from './types';

const sample: EditPlan = {
  style: 'cine-glow',
  video: 'clip.mp4',
  durationMs: 3000,
  words: [
    {text: 'Hola', startMs: 0, endMs: 400},
    {text: 'mundo', startMs: 400, endMs: 1000},
  ],
  captions: [{words: [0, 1], emphasis: [1]}],
  scenes: [],
};

export const Root: React.FC = () => (
  <Composition
    id="Reel"
    component={Reel as unknown as React.FC<Record<string, unknown>>}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={90}
    defaultProps={sample as unknown as Record<string, unknown>}
    calculateMetadata={({props}) => {
      const p = props as unknown as EditPlan;
      const fps = p.fps ?? 30;
      return {fps, durationInFrames: Math.max(1, Math.ceil((p.durationMs / 1000) * fps))};
    }}
  />
);
