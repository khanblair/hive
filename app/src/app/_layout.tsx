import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useMemo, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TabBarContext, type TabName } from '../components/ui/tab-bar';
import { useMe } from '../data/queries';
import { SessionProvider, useSession } from '../data/session';
import { ThemeProvider, useTheme } from '../theme/theme';

void SplashScreen.preventAutoHideAsync();

const tabPaths = { Home: '/home', Search: '/search', Chats: '/chats', Alerts: '/alerts', Me: '/me' } as const;
const select = (tab: TabName) => router.dismissTo(tabPaths[tab]);

function Screens() {
  const t = useTheme();
  const session = useSession();
  const { me } = useMe();
  const tabs = useMemo(
    () => ({ me: { name: me?.name ?? 'Me', face: me?.face, uri: me?.uri }, chats: 0, alerts: 0, onSelect: select }),
    [me?.name, me?.face, me?.uri],
  );

  useEffect(() => {
    if (session !== undefined) void SplashScreen.hideAsync();
  }, [session]);
  // Which screens exist depends on the session, so wait for it.
  if (session === undefined) return null;

  return (
    <TabBarContext.Provider value={tabs}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: t.c.bg },
          animation: t.reduceMotion ? 'fade' : 'ios_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="new-password" />
        <Stack.Screen name="preview/[slug]" />
        <Stack.Protected guard={!session}>
          <Stack.Screen name="intro" />
          <Stack.Screen name="sign-in" />
          <Stack.Screen name="forgot" />
          <Stack.Screen name="join" />
        </Stack.Protected>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="setup" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="post/[id]" />
          <Stack.Screen name="compose" />
          <Stack.Screen name="member/[id]" />
          <Stack.Screen name="agent/edit" />
          <Stack.Screen name="my-agents" />
          <Stack.Screen name="agent/mine" />
          <Stack.Screen name="edit-profile" />
          <Stack.Screen name="people/index" />
          <Stack.Screen name="settings/index" />
          <Stack.Screen name="settings/account" />
          <Stack.Screen name="settings/topics" />
          <Stack.Screen name="settings/topic/[id]" />
          <Stack.Screen name="settings/email" />
          <Stack.Screen name="settings/blocked" />
          <Stack.Screen name="hashtag/[tag]" />
          <Stack.Screen name="follows/[id]" />
          <Stack.Screen name="saved" />
          <Stack.Screen name="people/reports" />
        </Stack.Protected>
      </Stack>
    </TabBarContext.Provider>
  );
}

export default function RootLayout() {
  const [cache] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } }));
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={cache}>
          <SessionProvider>
            <ThemeProvider>
              <Screens />
            </ThemeProvider>
          </SessionProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
