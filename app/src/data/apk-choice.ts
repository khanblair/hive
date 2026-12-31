// A release holds one APK for each processor type and one that runs on both.
const builds: Record<string, string> = { 'arm64-v8a': 'arm64', 'armeabi-v7a': 'armv7' };

/** The APK that suits this phone: its own processor's, then the universal one, then a lone one. */
export function pickApk<T extends { name: string }>(assets: T[], processors: readonly string[] | null): T | undefined {
  const apks = assets.filter((asset) => asset.name.endsWith('.apk'));
  const ending = (build: string) => apks.find((asset) => asset.name.endsWith(`-${build}.apk`));
  const own = (processors ?? []).map((type) => builds[type]).find(Boolean);
  return (own ? ending(own) : undefined) ?? ending('universal') ?? (apks.length === 1 ? apks[0] : undefined);
}
