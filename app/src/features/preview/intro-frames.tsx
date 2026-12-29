import { SlidesView } from '../intro/slides-view';
import { SplashView } from '../intro/splash-view';
import { nothing } from './nothing';
import type { Frame } from './samples';

// "-2" is the dark drawing and "-3" the one with motion off.
const looks = [
  ['', {}],
  ['-2', { mode: 'dark' }],
  ['-3', { motion: 'off' }],
] as const;

export const introFrames: Record<string, Frame> = Object.fromEntries(
  looks.flatMap(([suffix, settings]) => [
    [`I-0${suffix}`, { settings, render: () => <SplashView /> }],
    ...[1, 2, 3, 4].map((n) => [
      `I-${n}${suffix}`,
      { settings, render: () => <SlidesView index={n - 1} onIndex={nothing} onDone={nothing} /> },
    ]),
  ]),
);
