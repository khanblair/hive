import { router } from 'expo-router';
import { useIncomingShare } from 'expo-sharing';
import { useEffect } from 'react';

/**
 * Opens the composer with what another app shared. It runs under the tabs, so someone signed
 * out meets it after signing in: the phone keeps the share until it is cleared here.
 */
export function useShareIn() {
  const { sharedPayloads, clearSharedPayloads } = useIncomingShare();
  useEffect(() => {
    const words = sharedPayloads.map((payload) => payload.value).filter(Boolean).join('\n');
    if (!words) return;
    clearSharedPayloads();
    router.push({ pathname: '/compose', params: { shared: words.slice(0, 2000) } });
  }, [sharedPayloads, clearSharedPayloads]);
}
