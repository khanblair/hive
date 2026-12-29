import { View } from 'react-native';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export function MoreReplies({ faces, count, onPress }: { faces: Face[]; count: number; onPress?: () => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, minHeight: 48, borderBottomWidth: 1, borderColor: t.c.line }}>
      <AvatarStack faces={faces} size={20} />
      <Press onPress={onPress} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Txt variant="subheadline" weight="600" tone="accent">Show {count} more replies</Txt>
      </Press>
    </View>
  );
}

export function NoReplies() {
  return <Txt variant="subheadline" tone="textMuted">No replies yet</Txt>;
}

export function ReplyLoading() {
  const t = useTheme();
  const bar = (width: `${number}%`) => <View style={{ width, height: 11, borderRadius: 6, backgroundColor: t.c.line }} />;
  return (
    <View accessible accessibilityLabel="Loading replies" style={{ flexDirection: 'row', gap: 12 }}>
      <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: t.c.line }} />
      <View style={{ flex: 1, gap: 9, paddingTop: 4 }}>
        {bar('38%')}
        {bar('90%')}
      </View>
    </View>
  );
}
