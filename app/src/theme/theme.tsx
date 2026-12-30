import { useFonts } from 'expo-font';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, useColorScheme, type TextStyle } from 'react-native';
import { fonts, type FontName } from './fonts';
import { palettes, type Colors, type PaletteName } from './palettes';
import { corners, type CornerName, type Weight } from './scale';

export type Settings = {
  mode: 'system' | 'light' | 'dark';
  palette: PaletteName;
  textSize: number;
  spacing: number;
  buttonSize: number;
  corners: CornerName;
  font: FontName;
  titleFont: 'same' | 'bricolage';
  highContrast: boolean;
  motion: 'system' | 'off';
  /** A light vibration on some taps. */
  haptics: boolean;
};

export const defaultSettings: Settings = {
  mode: 'system',
  palette: 'honey',
  textSize: 1,
  spacing: 1,
  buttonSize: 48,
  corners: 'rounded',
  font: 'inter',
  titleFont: 'same',
  highContrast: false,
  motion: 'system',
  haptics: true,
};

export type Theme = Settings & {
  c: Colors;
  dark: boolean;
  reduceMotion: boolean;
  corner: (typeof corners)[CornerName];
  /** What icons are multiplied by. They stop shrinking before text does. */
  iconScale: number;
  /** A vertical gap or padding, scaled by the spacing setting. */
  v: (value: number) => number;
  face: (weight: Weight, title?: boolean) => TextStyle;
};

const ThemeContext = createContext<Theme | null>(null);

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => sub.remove();
  }, []);
  return reduced;
}

export function ThemeProvider({ children, settings }: { children: ReactNode; settings?: Partial<Settings> }) {
  const merged = { ...defaultSettings, ...settings };
  const scheme = useColorScheme();
  const systemReduced = useReducedMotion();
  const body = merged.font === 'phone' ? null : fonts[merged.font];
  const heading = merged.titleFont === 'bricolage' ? fonts.bricolage : body;
  const [loaded, error] = useFonts({ ...body?.sources, ...heading?.sources });
  const key = JSON.stringify(merged);

  const theme = useMemo<Theme>(() => {
    const dark = merged.mode === 'system' ? scheme === 'dark' : merged.mode === 'dark';
    const base = palettes[merged.palette][dark ? 'dark' : 'light'];
    const c = merged.highContrast ? { ...base, textMuted: base.text, line: base.control } : base;
    return {
      ...merged,
      c,
      dark,
      reduceMotion: merged.motion === 'off' || systemReduced,
      corner: corners[merged.corners],
      iconScale: Math.max(merged.textSize, 0.9),
      v: (value) => value * merged.spacing,
      face: (weight, title) => {
        const chosen = title ? heading : body;
        return chosen ? { fontFamily: chosen.names[weight] } : { fontWeight: weight };
      },
    };
    // `key` stands for every field of `merged`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, scheme, systemReduced]);

  if (!loaded && !error) return null;
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme needs a ThemeProvider above it');
  return theme;
}
