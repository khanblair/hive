import { Tabs } from 'expo-router';
import { useTheme } from '../../theme/theme';

/** Each screen draws the tab bar itself, so it can blur what is behind it. */
export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs tabBar={() => null} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: t.c.bg } }}>
      {['home', 'search', 'chats', 'alerts', 'me'].map((name) => (
        <Tabs.Screen key={name} name={name} />
      ))}
    </Tabs>
  );
}
