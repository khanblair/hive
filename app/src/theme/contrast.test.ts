import { contrast } from './contrast';
import { palettes, type ColorName, type Colors } from './palettes';

const rules: [ColorName, ColorName, number][] = [
  ...(['bg', 'surface', 'accentSoft'] as const).flatMap((ground): [ColorName, ColorName, number][] => [
    ['text', ground, 4.5],
    ['textMuted', ground, 4.5],
  ]),
  ['accent', 'surface', 3],
  ['success', 'surface', 3],
  ['danger', 'surface', 3],
  ['control', 'surface', 3],
  ['onAccent', 'accent', 4.5],
  ['warning', 'surface', 4.5],
];

const modes: [string, Colors][] = Object.entries(palettes).flatMap(
  ([name, pair]): [string, Colors][] => [
    [`${name} light`, pair.light],
    [`${name} dark`, pair.dark],
  ],
);

test.each(modes)('%s meets the contrast rules', (_, colors) => {
  const failures = rules
    .filter(([front, back, need]) => contrast(colors[front], colors[back]) < need)
    .map(([front, back]) => `${front} on ${back}`);
  expect(failures).toEqual([]);
});
