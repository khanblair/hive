import { Bell, House, MessagesSquare, Search, type LucideIcon } from 'lucide-react-native';
import { createContext, useContext } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/theme';
import { Avatar, type AvatarProps } from './avatar';
import { Glass } from './glass';
import { Press } from './press';
import { Txt } from './text';

export type TabName = 'Home' | 'Search' | 'Chats' | 'Alerts' | 'Me';

export type TabBarData = {
  me: Pick<AvatarProps, 'name' | 'face' | 'uri'>;
  chats: number;
  alerts: number;
  onSelect: (tab: TabName) => void;
};

export const TabBarContext = createContext<TabBarData>({ me: { name: 'Me' }, chats: 0, alerts: 0, onSelect: () => {} });

const tabs: { name: TabName; icon?: LucideIcon }[] = [
  { name: 'Home', icon: House },
  { name: 'Search', icon: Search },
  { name: 'Chats', icon: MessagesSquare },
  { name: 'Alerts', icon: Bell },
  { name: 'Me' },
];

export function TabBar({ active }: { active: TabName }) {
  const t = useTheme();
  const data = useContext(TabBarContext);
  const { bottom } = useSafeAreaInsets();
  const counts: Partial<Record<TabName, number>> = { Chats: data.chats, Alerts: data.alerts };

  return (
    <Glass opacity={0.82} line="top" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: bottom }}>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', paddingHorizontal: 4 }}>
        {tabs.map(({ name, icon: Icon }) => {
          const on = name === active;
          const count = counts[name] ?? 0;
          const color = on ? t.c.accent : t.c.textMuted;
          return (
            <Press
              key={name}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              label={count ? `${name}, ${count} unread` : name}
              onPress={() => data.onSelect(name)}
              style={{ flex: 1, height: 64, alignItems: 'center', justifyContent: 'center', gap: 4 }}
            >
              {Icon ? (
                <View>
                  <Icon size={24} strokeWidth={1.75} color={color} />
                  {count ? (
                    <View style={{ position: 'absolute', left: 14, top: -6, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5, backgroundColor: t.c.accent }}>
                      <Txt variant="caption" weight="700" size={11} line={18} tone="onAccent" align="center">
                        {count}
                      </Txt>
                    </View>
                  ) : null}
                </View>
              ) : (
                <View style={{ borderRadius: 99, boxShadow: on ? `0 0 0 2px ${t.c.accent}` : undefined }}>
                  <Avatar {...data.me} size={24 / t.textSize} />
                </View>
              )}
              <Txt variant="caption" weight={on ? '600' : '500'} color={color} maxFontSizeMultiplier={1}>
                {name}
              </Txt>
            </Press>
          );
        })}
      </View>
    </Glass>
  );
}
