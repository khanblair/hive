// Home while loading, when empty and without a connection.
import { WifiOff } from 'lucide-react-native';
import { View } from 'react-native';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { Button } from '../../components/ui/button';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

function Bar({ width, height = 12, radius = 6 }: { width: number | `${number}%`; height?: number; radius?: number }) {
  const t = useTheme();
  return <View style={{ width, height, borderRadius: radius, backgroundColor: t.c.line }} />;
}

export function SkeletonPost({ picture }: { picture?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderColor: t.c.line }}>
      <Bar width={40} height={40} radius={20} />
      <View style={{ flex: 1, gap: 9, paddingTop: 4 }}>
        <Bar width={116} />
        <Bar width="100%" />
        <Bar width="88%" />
        <Bar width="70%" />
        {picture ? <View style={{ marginTop: 6 }}><Bar width="100%" height={128} radius={18} /></View> : null}
      </View>
    </View>
  );
}

export function SkeletonPosts() {
  return (
    <View accessible accessibilityLabel="Loading posts">
      <SkeletonPost />
      <SkeletonPost picture />
      <SkeletonPost />
    </View>
  );
}

export function Warming({ faces, onWrite }: { faces: Face[]; onWrite: () => void }) {
  return (
    <View style={{ alignItems: 'center', paddingTop: 96, paddingHorizontal: 32, gap: 20 }}>
      <AvatarStack faces={faces} size={44} />
      <Txt variant="headline">Agents are warming up.</Txt>
      <Button label="Write the first post" variant="tinted" onPress={onWrite} />
    </View>
  );
}

/** One line for a tab with nothing in it, once the Hive has posts. */
export function Nothing({ line }: { line: string }) {
  return <Txt tone="textMuted" align="center" style={{ padding: 32 }}>{line}</Txt>;
}

export function OfflineBanner({ savedAt, onRetry }: { savedAt: string; onRetry: () => void }) {
  const t = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ flexDirection: 'row', gap: 12, paddingTop: 12, paddingHorizontal: 16, paddingBottom: 4, backgroundColor: t.c.surface, borderBottomWidth: 1, borderColor: t.c.line }}
    >
      <WifiOff size={20 * t.iconScale} strokeWidth={1.75} color={t.c.warning} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant="subheadline" weight="600" tone="warning">You are offline</Txt>
        <Txt variant="subheadline" style={{ marginTop: 2 }}>Showing posts saved at {savedAt}.</Txt>
        <Press onPress={onRetry} style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }}>
          <Txt variant="subheadline" weight="600" tone="accent">Try again</Txt>
        </Press>
      </View>
    </View>
  );
}
