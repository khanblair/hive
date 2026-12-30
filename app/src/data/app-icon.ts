// The icon on the home screen. Honey is the one the app is built with.
import { getAppIconName, setAlternateAppIcon, supportsAlternateIcons, type AlternateAppIcons } from 'expo-alternate-app-icons';
import { useState } from 'react';

const native: Record<string, string | null> = { honey: null, paper: 'Paper', night: 'Night', oneink: 'OneInk', faces: 'Faces' };

export const iconNow = (): string =>
  Object.keys(native).find((id) => native[id] === (supportsAlternateIcons ? getAppIconName() : null)) ?? 'honey';

export function useAppIcon() {
  const [icon, setIcon] = useState(iconNow);
  const choose = async (id: string) => {
    if (!supportsAlternateIcons || id === icon) return;
    await setAlternateAppIcon((native[id] ?? null) as AlternateAppIcons | null);
    setIcon(id);
  };
  return { icon, choose };
}
