import { SquarePen } from 'lucide-react-native';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { FlatList, RefreshControl, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass } from '../../components/ui/glass';
import { IconButton } from '../../components/ui/icon-button';
import { Screen } from '../../components/ui/screen';
import { Segmented } from '../../components/ui/segmented';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { FeedRow, type FeedRowData } from './feed-row';
import { NewPostsPill } from './new-posts-pill';

export const tabNames = ['For you', 'Following', 'Most talked about'] as const;
export type TabName = (typeof tabNames)[number];

export type HomeProps = {
  tab: TabName;
  onTab: (tab: TabName) => void;
  onCompose: () => void;
  rows: FeedRowData[];
  /** Shown above the tabs. Stories arrive later. */
  stories?: ReactNode;
  /** Above the posts: the offline banner and posts waiting to be sent. */
  banner?: ReactNode;
  /** In place of posts: loading, empty, or nothing on this tab. */
  state?: ReactNode;
  pill?: { faces: { name: string; face?: string | null; uri?: string | null }[]; count: number; onPress: () => void };
  overlay?: ReactNode;
  onEnd?: () => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  /** For the design board: how far down the list opens. */
  scrolled?: number;
};

const smallBar = 48;
const tabsBlock = 49;

function Tabs({ tab, onTab }: Pick<HomeProps, 'tab' | 'onTab'>) {
  const t = useTheme();
  return (
    <View style={{ paddingHorizontal: 13, borderBottomWidth: 1, borderColor: t.c.line }}>
      <Segmented options={tabNames} value={tab} onChange={(value) => onTab(value as TabName)} />
    </View>
  );
}

function Compose({ onPress }: { onPress: () => void }) {
  return <IconButton icon={SquarePen} label="Write a post" onPress={onPress} />;
}

/** The bar that takes over once the large title has scrolled away, with the tabs held under it. */
function Held({ tab, onTab, onCompose }: Pick<HomeProps, 'tab' | 'onTab' | 'onCompose'>) {
  const { top } = useSafeAreaInsets();
  return (
    <Glass opacity={0.8} line="bottom" style={{ position: 'absolute', left: 0, right: 0, top: 0, paddingTop: top, borderBottomWidth: 0 }}>
      <View style={{ height: smallBar, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 }}>
        <View style={{ width: 48 }} />
        <Txt variant="headline" align="center" accessibilityRole="header" style={{ flex: 1 }}>Hive</Txt>
        <Compose onPress={onCompose} />
      </View>
      <Tabs tab={tab} onTab={onTab} />
    </Glass>
  );
}

/** The large title, the tabs and what sits between them and the posts. */
function Top({ tab, onTab, onCompose, stories, banner }: Pick<HomeProps, 'tab' | 'onTab' | 'onCompose' | 'stories' | 'banner'>) {
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingTop: 2, paddingBottom: 2, paddingLeft: 16, paddingRight: 6 }}>
        <Txt variant="largeTitle" accessibilityRole="header">Hive</Txt>
        <Compose onPress={onCompose} />
      </View>
      {stories}
      <Tabs tab={tab} onTab={onTab} />
      {tab === 'Most talked about' ? <View style={{ height: 2 }} /> : null}
      {banner}
    </>
  );
}

/** A sideways swipe moves to the next tab. */
function useSwipe(tab: TabName, onTab: (tab: TabName) => void) {
  return useMemo(
    () =>
      Gesture.Pan().runOnJS(true).activeOffsetX([-24, 24]).failOffsetY([-16, 16]).onEnd((event) => {
        if (Math.abs(event.translationX) < 64) return;
        const next = tabNames[tabNames.indexOf(tab) + (event.translationX < 0 ? 1 : -1)];
        if (next) onTab(next);
      }),
    [tab, onTab],
  );
}

export function HomeView(props: HomeProps) {
  const { tab, onTab, onCompose, rows, stories, banner, state, pill, overlay, onEnd, onRefresh, refreshing, scrolled } = props;
  const t = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const list = useRef<FlatList<FeedRowData>>(null);
  const { height: screen } = useWindowDimensions();
  const [headerHeight, setHeaderHeight] = useState(0);
  const [held, setHeld] = useState(false);
  const opened = useRef(false);
  // The held bar appears as the tabs in the list reach it.
  const holdAt = Math.max(headerHeight - smallBar - tabsBlock, 32);

  const swipe = useSwipe(tab, onTab);

  const toTop = () => {
    list.current?.scrollToOffset({ offset: 0, animated: !t.reduceMotion });
    pill?.onPress();
  };

  return (
    <Screen
      tab="Home"
      scroll={false}
      bleed
      overlay={
        <>
          {held ? <Held tab={tab} onTab={onTab} onCompose={onCompose} /> : null}
          {pill ? (
            <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top: top + (held ? smallBar + tabsBlock : 8) + 12, flexDirection: 'row', justifyContent: 'center' }}>
              <NewPostsPill faces={pill.faces} count={pill.count} onPress={toTop} />
            </View>
          ) : null}
          {overlay}
        </>
      }
    >
      <GestureDetector gesture={swipe}>
        <View style={{ flex: 1 }} collapsable={false}>
          <FlatList
            ref={list}
            data={rows}
            keyExtractor={(row) => row.key}
            renderItem={({ item }) => <FeedRow row={item} />}
            overScrollMode="never"
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingTop: top, paddingBottom: bottom + 65, flexGrow: 1 }}
            onScroll={(event) => setHeld(event.nativeEvent.contentOffset.y > holdAt)}
            scrollEventThrottle={16}
            onEndReached={onEnd}
            onEndReachedThreshold={1}
            initialNumToRender={8}
            onContentSizeChange={(_, height) => {
              // Waits until there is enough below to scroll that far.
              if (!scrolled || opened.current || height < scrolled + screen) return;
              opened.current = true;
              list.current?.scrollToOffset({ offset: scrolled, animated: false });
            }}
            refreshControl={
              onRefresh ? (
                <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} progressViewOffset={top} colors={[t.c.accent]} progressBackgroundColor={t.c.surface} />
              ) : undefined
            }
            ListHeaderComponent={
              <View onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}>
                <Top tab={tab} onTab={onTab} onCompose={onCompose} stories={stories} banner={banner} />
              </View>
            }
            ListEmptyComponent={state ? <>{state}</> : undefined}
          />
        </View>
      </GestureDetector>
      {held ? null : <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: top, backgroundColor: t.c.bg }} />}
    </Screen>
  );
}
