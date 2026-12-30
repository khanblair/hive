// Type, corner and size settings from docs/ui-tokens.md.
export type Weight = '400' | '500' | '600' | '700';

export const type = {
  display: { size: 40, line: 48, weight: '700', spacing: 0, title: true },
  largeTitle: { size: 28, line: 34, weight: '700', spacing: -0.02, title: true },
  title: { size: 20, line: 26, weight: '700', spacing: -0.01, title: true },
  headline: { size: 16, line: 21, weight: '600', spacing: 0, title: false },
  body: { size: 16, line: 21, weight: '400', spacing: 0, title: false },
  subheadline: { size: 14, line: 19, weight: '400', spacing: 0, title: false },
  /** Words you press: buttons and text actions. */
  button: { size: 15, line: 20, weight: '600', spacing: 0, title: false },
  footnote: { size: 13, line: 18, weight: '400', spacing: 0, title: false },
  caption: { size: 12, line: 16, weight: '400', spacing: 0, title: false },
} as const;

export type TypeName = keyof typeof type;

export const corners = {
  sharp: { card: 6, button: 6, bubble: 8, input: 6 },
  rounded: { card: 18, button: 14, bubble: 20, input: 11 },
  round: { card: 28, button: 999, bubble: 26, input: 16 },
} as const;

export type CornerName = keyof typeof corners;

export const textSizes = [0.8, 0.9, 1, 1.15, 1.3] as const;
export const spacings = [0.5, 0.7, 1, 1.3] as const;
export const buttonSizes = [40, 48, 56, 64] as const;

// Text setting times the phone's font scale never passes this.
export const maxTextScale = 1.6;
export const minTextSize = 11;
export const minTouch = 48;
