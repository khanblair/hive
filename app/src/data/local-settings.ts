// The look of the app and how it behaves on this phone. Each look survives a restart.
import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import { fonts, type FontName } from '../theme/fonts';
import { palettes, type PaletteName } from '../theme/palettes';
import { buttonSizes, corners, spacings, textSizes, type CornerName } from '../theme/scale';
import type { Settings } from '../theme/theme';

const oneOf = (values: readonly number[]) => z.number().refine((n) => values.includes(n));

const appearance = z.object({
  mode: z.enum(['system', 'light', 'dark']),
  palette: z.enum(Object.keys(palettes) as [PaletteName, ...PaletteName[]]),
  textSize: oneOf(textSizes),
  spacing: oneOf(spacings),
  buttonSize: oneOf(buttonSizes),
  corners: z.enum(Object.keys(corners) as [CornerName, ...CornerName[]]),
  font: z.enum([...Object.keys(fonts), 'phone'] as unknown as [FontName, ...FontName[]]),
  titleFont: z.enum(['same', 'bricolage']),
  highContrast: z.boolean(),
  haptics: z.boolean(),
}).partial();

export const firstTabs = ['for_you', 'following', 'most_talked'] as const;

const kept = z.object({
  look: appearance.default({}),
  firstTab: z.enum(firstTabs).default('for_you'),
  autoDownload: z.boolean().default(true),
  wifiOnly: z.boolean().default(true),
  // The update sheet opens once for each version, and Android's asks again the next day.
  offered: z.string().default(''),
  offeredAt: z.string().default(''),
  ran: z.string().default(''),
});
export type Local = Omit<z.infer<typeof kept>, 'look'> & { look: Partial<Settings> };

const file = () => new File(Paths.document, 'settings.json');

function read(): Local {
  try {
    const target = file();
    if (target.exists) return kept.parse(JSON.parse(target.textSync()));
  } catch {
    // A file that cannot be read is the same as a new phone.
  }
  return kept.parse({});
}

let current = read();
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function saveLocal(patch: Partial<Local>) {
  current = { ...current, ...patch };
  try {
    file().write(JSON.stringify(current));
  } catch {
    // Without space on the phone, the choice lasts until the app closes.
  }
  listeners.forEach((listener) => listener());
}

export const saveLook = (patch: Partial<Settings>) => saveLocal({ look: { ...current.look, ...patch } });
export const resetLook = () => saveLocal({ look: {} });
export const localNow = () => current;
export const useLocal = () => useSyncExternalStore(subscribe, localNow);
