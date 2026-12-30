// A share from another app arrives as a link to us. The words are read once signed in, so go to the start.
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  return path.includes('expo-sharing') ? '/' : path;
}
