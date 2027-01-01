// Updates. Small ones come through Expo Updates, which has no host chosen yet and so stays quiet.
// Bigger ones are the APK on the latest release. Nothing restarts or installs without a tap.
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { File, Paths } from 'expo-file-system';
import { getContentUriAsync } from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Network from 'expo-network';
import * as Updates from 'expo-updates';
import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import { pickApk } from './apk-choice';
import { localNow, saveLocal } from './local-settings';
import { releaseNotes } from './update-answer';

const latest = 'https://api.github.com/repos/khanblair/hive/releases/latest';

export type UpdateState = {
  status: 'idle' | 'checking' | 'downloading' | 'ready' | 'current' | 'failed';
  kind: 'small' | 'apk';
  version: string;
  /** Megabytes so far, and in all. */
  done: number;
  total: number;
  notes: string[];
  checkedAt: string | null;
};

let state: UpdateState = { status: 'idle', kind: 'apk', version: '', done: 0, total: 0, notes: [], checkedAt: null };
const listeners = new Set<() => void>();
const set = (patch: Partial<UpdateState>) => {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const useUpdates = () => useSyncExternalStore(subscribe, () => state);
export const updatesNow = () => state;

export const appVersion = Constants.expoConfig?.version ?? '1.0.0';

const release = z.object({
  tag_name: z.string(),
  body: z.string().nullable(),
  assets: z.array(z.object({ name: z.string(), size: z.number(), browser_download_url: z.url() })),
});

/** True when `a` is a later version than `b`, part by part. */
export function newer(a: string, b: string): boolean {
  const [x, y] = [a, b].map((v) => v.replace(/^v/, '').split('.').map(Number));
  for (let i = 0; i < 3; i++) {
    if ((x![i] ?? 0) !== (y![i] ?? 0)) return (x![i] ?? 0) > (y![i] ?? 0);
  }
  return false;
}

const apkFile = (version: string) => new File(Paths.cache, `hive-${version}.apk`);
const megabytes = (bytes: number) => Math.round(bytes / 1_000_000);

async function fetchApk(url: string, version: string, size: number) {
  const target = apkFile(version);
  // A finished file of the right size was checked before; a half one starts again.
  if (target.exists && target.size === size) return;
  if (target.exists) target.delete();
  set({ status: 'downloading', done: 0, total: megabytes(size) });
  const part = File.createDownloadTask(url, target, {
    onProgress: ({ bytesWritten }) => set({ done: megabytes(bytesWritten) }),
  });
  await part.downloadAsync();
  if (apkFile(version).size !== size) throw new Error('short download');
}

/** Refused in a development build and while no host is set, which must not stop the check for a bigger one. */
async function smallWaiting(): Promise<boolean> {
  if (__DEV__ || !Updates.isEnabled) return false;
  try {
    return (await Updates.checkForUpdateAsync()).isAvailable;
  } catch {
    return false;
  }
}

async function checkSmall(): Promise<boolean> {
  if (!(await smallWaiting())) return false;
  set({ status: 'downloading', kind: 'small', version: appVersion, done: 0, total: 0 });
  await Updates.fetchUpdateAsync();
  set({ status: 'ready' });
  return true;
}

async function checkApk(byHand: boolean): Promise<void> {
  const answer = await fetch(latest, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'hive-app' } });
  // No release yet is the same as up to date.
  if (answer.status === 404) return set({ status: 'current' });
  const found = release.parse(await answer.json());
  const version = found.tag_name.replace(/^v/, '');
  const apk = pickApk(found.assets, Device.supportedCpuArchitectures);
  if (!apk || !newer(version, appVersion)) return set({ status: 'current' });
  set({ kind: 'apk', version, notes: releaseNotes(found.body) });
  const { autoDownload, wifiOnly } = localNow();
  const wifi = (await Network.getNetworkStateAsync()).type === Network.NetworkStateType.WIFI;
  // A tap on "Try again" or "Check now" downloads whatever the switches say about doing it unasked.
  if (!byHand && (!autoDownload || (wifiOnly && !wifi))) return set({ status: 'idle' });
  await fetchApk(apk.browser_download_url, version, apk.size);
  set({ status: 'ready', done: megabytes(apk.size), total: megabytes(apk.size) });
}

export async function checkForUpdate(byHand = false) {
  if (state.status === 'checking' || state.status === 'downloading' || state.status === 'ready') return;
  set({ status: 'checking' });
  try {
    if (!(await checkSmall())) await checkApk(byHand);
    set({ checkedAt: new Date().toISOString() });
  } catch {
    // Shown only in Settings, and tried again next time.
    set({ status: 'failed', checkedAt: new Date().toISOString() });
  }
}

/** Restart for a small one; Android's own installer for a bigger one. It checks the signature. */
export async function applyUpdate() {
  if (state.status !== 'ready') return;
  if (state.kind === 'small') return Updates.reloadAsync();
  const uri = await getContentUriAsync(apkFile(state.version).uri);
  await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
    data: uri,
    type: 'application/vnd.android.package-archive',
    // Lets the installer read the file.
    flags: 1,
  });
}

/** True once for each version, and again the next day for a bigger one. */
export function shouldOffer(now = new Date()): boolean {
  if (state.status !== 'ready') return false;
  const { offered, offeredAt } = localNow();
  if (offered !== state.version) return true;
  return state.kind === 'apk' && offeredAt !== now.toDateString();
}

export const markOffered = () => saveLocal({ offered: state.version, offeredAt: new Date().toDateString() });
