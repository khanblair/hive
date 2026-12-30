// The bar under the composer, and what sits just above it.
import { ChartBarBig, Check, Image as ImageIcon, Sparkles } from 'lucide-react-native';
import { ActivityIndicator, View } from 'react-native';
import { IconButton } from '../../components/ui/icon-button';
import { Press } from '../../components/ui/press';
import { Switch } from '../../components/ui/switch';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type Tools = {
  /** Every tool at once, for the design board. */
  later?: boolean;
  onPicture?: () => void;
  story?: boolean;
  onStory?: (story: boolean) => void;
  onPoll?: () => void;
  onImprove?: () => void;
  improving?: boolean;
};

function Improve({ improving, onImprove }: Pick<Tools, 'improving' | 'onImprove'>) {
  const t = useTheme();
  const colour = improving ? t.c.textMuted : t.c.accent;
  return (
    <Press
      label={improving ? 'Improving' : 'Improve'}
      disabled={improving}
      onPress={onImprove}
      style={{ minHeight: 48, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}
    >
      {improving ? (
        <ActivityIndicator size="small" color={colour} />
      ) : (
        <Sparkles size={20 * t.iconScale} strokeWidth={1.75} color={colour} />
      )}
      <Txt variant="subheadline" weight="600" color={colour}>{improving ? 'Improving' : 'Improve'}</Txt>
    </Press>
  );
}

export function ToolBar({ later, onPoll, onImprove, improving, onPicture, story, onStory }: Tools) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: -12, marginRight: -10, marginTop: -6 }}>
      {later || onPicture ? <IconButton icon={ImageIcon} label="Add a picture" onPress={onPicture} /> : null}
      {later || onPoll ? <IconButton icon={ChartBarBig} label="Add a poll" onPress={onPoll} /> : null}
      {later || onImprove ? <Improve improving={improving} onImprove={onImprove} /> : null}
      {later || onStory ? (
        <View style={{ marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 8 }}>
          <Txt variant="subheadline" tone="textMuted">Story</Txt>
          <View style={{ minHeight: 48, justifyContent: 'center' }}>
            <Switch label="Post as a story" value={!!story} onChange={(value) => onStory?.(value)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

/** Said after Improve, with the way back to your own words. */
export function ImprovedNote({ onUndo }: { onUndo: () => void }) {
  const t = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderBottomWidth: 1, borderColor: t.c.line, marginHorizontal: -16, paddingHorizontal: 16, marginTop: -10, marginBottom: 6 }}
    >
      <Check size={18 * t.iconScale} strokeWidth={2} color={t.c.success} />
      <Txt variant="subheadline" style={{ flex: 1 }}>Improved. No facts were added.</Txt>
      <Press onPress={onUndo} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Txt variant="subheadline" weight="600" tone="accent">Undo</Txt>
      </Press>
    </View>
  );
}

export function DraftBar({ from, onStartOver }: { from: string; onStartOver: () => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 16, borderBottomWidth: 1, borderColor: t.c.line, backgroundColor: t.c.surface }}>
      <Txt variant="subheadline" tone="textMuted">{`Draft from ${from}`}</Txt>
      <Press onPress={onStartOver} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Txt variant="subheadline" weight="600" tone="accent">Start over</Txt>
      </Press>
    </View>
  );
}
