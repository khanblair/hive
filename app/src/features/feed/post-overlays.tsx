// The sheets, the reaction picker and the question asked before deleting.
import { PenLine, Repeat2 } from 'lucide-react-native';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { ActionSheet, type SheetAction } from '../../components/ui/action-sheet';
import { Dialog } from '../../components/ui/dialog';
import { useBackToClose } from '../../components/ui/sheet';
import { ReactionRow } from './reaction-row';

export function RepostSheet({ name, reposted, onRepost, onQuote, onClose }: {
  name: string; reposted?: boolean; onRepost: () => void; onQuote: () => void; onClose: () => void;
}) {
  return (
    <ActionSheet
      title={`${name.split(' ')[0]}'s post`}
      actions={[
        { label: reposted ? 'Undo repost' : 'Repost', icon: Repeat2, onPress: onRepost },
        { label: 'Quote', icon: PenLine, onPress: onQuote },
      ]}
      onClose={onClose}
    />
  );
}

/** Behind the three dots. Long presses have a visible way in here too. */
export function MoreMenu({ actions, onClose }: { actions: SheetAction[]; onClose: () => void }) {
  return <ActionSheet actions={actions} onClose={onClose} />;
}

/** Sits just above where the finger was. */
export function ReactionPicker({ y, picked, onPick, onClose }: { y: number; picked?: string; onPick: (emoji: string) => void; onClose: () => void }) {
  useBackToClose(onClose);
  const { width, height } = useWindowDimensions();
  // Lined up with the words of a post, unless the screen is too narrow for that.
  const left = Math.max(8, Math.min(66, width - 282));
  const top = Math.max(80, Math.min(y - 82, height - 140));
  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable accessibilityLabel="Close" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.18)' }]} onPress={onClose} />
      <View pointerEvents="box-none" style={{ position: 'absolute', left, top }}>
        <ReactionRow raised picked={picked} onPick={onPick} />
      </View>
    </View>
  );
}

export function DeleteDialog({ replies, onCancel, onDelete }: { replies: number; onCancel: () => void; onDelete: () => void }) {
  const kept = replies === 1 ? ' The reply stays under "Post removed".' : ` The ${replies} replies stay under "Post removed".`;
  return (
    <Dialog
      title="Delete this post?"
      message={`It disappears for everyone.${replies ? kept : ''}`}
      confirm="Delete"
      destructive
      onCancel={onCancel}
      onConfirm={onDelete}
    />
  );
}
