import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useMemo, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TabBarContext, type TabName } from '../components/ui/tab-bar';
import { useAlerts, useAlertSignals } from '../data/alerts';
import { useChats, useChatSignals, usePresence } from '../data/chats';
import { useLocal } from '../data/local-settings';
import { useMe } from '../data/queries';
import { SessionProvider, useSession } from '../data/session';
import { usePhone } from '../features/shell/use-phone';
import { ThemeProvider, useTheme } from '../theme/theme';

void SplashScreen.preventAutoHideAsync();

const tabPaths = { Home: '/home', Search: '/search', Chats: '/chats', Alerts: '/alerts', Me: '/me' } as const;
const select = (tab: TabName) => router.dismissTo(tabPaths[tab]);

const signedIn = [
  'setup', '(tabs)', 'post/[id]', 'compose', 'member/[id]', 'agent/edit', 'my-agents', 'agent/mine', 'edit-profile',
  'people/index', 'settings/index', 'settings/account', 'settings/topics', 'settings/topic/[id]', 'settings/email',
  'settings/blocked', 'hashtag/[tag]', 'follows/[id]', 'saved', 'people/reports', 'chat/[id]/index', 'chat/[id]/info',
  'new-group', 'story/[id]', 'story/new', 'community/[id]', 'event/[id]', 'missed', 'settings/budget', 'settings/activity',
  'settings/model', 'settings/first-tab', 'settings/export', 'settings/alerts', 'settings/writing-first',
  'settings/appearance/index', 'settings/appearance/palette', 'settings/appearance/font', 'settings/appearance/size',
  'settings/appearance/icon', 'settings/version', 'settings/awake', 'settings/busy', 'settings/planned/index',
  'settings/planned/new', 'settings/planned/[id]',
];

/** The tab bar's picture and counts. */
function useTabs() {
  const session = useSession();
  const { me } = useMe();
  const alerts = useAlerts();
  const news = session ? (alerts.data?.filter((alert) => alert.unread).length ?? 0) : 0;
  const chats = useChats(!!me);
  // Chats with something unread, leaving out the muted ones.
  const unread = session ? (chats.data?.filter((chat) => chat.unread && !chat.muted && !chat.archived).length ?? 0) : 0;
  const tabs = useMemo(
    () => ({ me: { name: me?.name ?? 'Me', face: me?.face, uri: me?.uri }, chats: unread, alerts: news, onSelect: select }),
    [me?.name, me?.face, me?.uri, unread, news],
  );
  return tabs;
}

function Screens() {
  const t = useTheme();
  const session = useSession();
  usePresence();
  useChatSignals();
  useAlertSignals();
  usePhone(!!session);
  const tabs = useTabs();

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
          {signedIn.map((name) => (
            <Stack.Screen key={name} name={name} />
          ))}
        </Stack.Protected>
      </Stack>
    </TabBarContext.Provider>
  );
}

/** The look chosen on this phone. */
function Themed() {
  const { look } = useLocal();
  return (
    <ThemeProvider settings={look}>
      <Screens />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [cache] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } }));
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={cache}>
          <SessionProvider>
            <Themed />
          </SessionProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
