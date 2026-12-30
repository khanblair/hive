import { BlurTargetView } from 'expo-blur';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/theme';
import { BlurTarget, Glass } from './glass';
import { NavBar, type NavProps } from './nav-bar';
import { TabBar, type TabName } from './tab-bar';
import { useKeepInView } from './use-keep-in-view';

type Props = {
  children: ReactNode;
  nav?: NavProps;
  /** Buttons pinned over a blurred bar at the bottom. */
  footer?: ReactNode;
  tab?: TabName;
  /** Sheets and dialogs, drawn over every bar. */
  overlay?: ReactNode;
  background?: string;
  statusStyle?: 'light' | 'dark';
  scroll?: boolean;
  /** A list that runs under the bars and keeps clear of them itself. */
  bleed?: boolean;
};

export function Screen({ children, nav, footer, tab, overlay, background, statusStyle, scroll = true, bleed }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const target = useRef<ComponentRef<typeof View>>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  const keep = useKeepInView(footer ? footerHeight : 0);
  const top = insets.top + (nav ? 49 : 0);
  const bottom = footer ? footerHeight : tab ? 65 + insets.bottom : insets.bottom;
  const ground = background ?? t.c.bg;

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: ground }}>
      <StatusBar style={statusStyle ?? (t.dark ? 'light' : 'dark')} />
      {/* The pinned bars sit inside this, so they rise with the keyboard. */}
      <View style={{ flex: 1 }}>
        <BlurTargetView ref={target} style={{ flex: 1 }}>
          <View style={{ flex: 1, backgroundColor: ground }}>
            {scroll ? (
              <ScrollView
                {...keep}
                keyboardShouldPersistTaps="handled"
                overScrollMode="never"
                contentContainerStyle={{ flexGrow: 1, paddingTop: top, paddingBottom: bottom }}
              >
                {children}
              </ScrollView>
            ) : (
              <View style={{ flex: 1, paddingTop: bleed ? 0 : top, paddingBottom: bleed ? 0 : bottom }}>{children}</View>
            )}
          </View>
        </BlurTargetView>
        <BlurTarget.Provider value={target}>
          {nav ? <NavBar {...nav} /> : null}
  {/* Without a title bar, scrolled content must not show behind the clock. */}
  {!nav && scroll ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: insets.top, backgroundColor: ground }} /> : null}
          {tab ? <TabBar active={tab} /> : null}
          {footer ? (
            <View
              onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}
              style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}
            >
              <Glass opacity={0.86} line="top" style={{ paddingTop: 10, paddingHorizontal: 16, paddingBottom: insets.bottom + 6 }}>
                {footer}
              </Glass>
            </View>
          ) : null}
          {overlay}
        </BlurTarget.Provider>
      </View>
    </KeyboardAvoidingView>
  );
}
