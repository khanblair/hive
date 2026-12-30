// What opens over a story: its menu, and who has seen it.
import { router } from 'expo-router';
import { ActionSheet, type SheetAction } from '../../components/ui/action-sheet';
import { setMute } from '../../data/actions';
import { ago } from '../../data/format';
import { useStoryActions, useViewers } from '../../data/stories';
import { member, type Who } from '../feed/to-post';
import { ViewersSheet } from './viewers-sheet';

export type StorySheet = 'more' | 'seen' | null;

type Props = {
  sheet: StorySheet;
  author: string;
  story: string;
  me: { id: string; role: string | null };
  who: Who;
  onClose: () => void;
  onDone: () => void;
  onError: (error: unknown) => void;
};

function More({ author, story, me, who, onClose, onDone, onError }: Props) {
  const actions = useStoryActions();
  const remove = () => actions.remove.mutate(story, { onSuccess: onDone, onError });
  const then = (work: () => void) => () => {
    onClose();
    work();
  };
  const rows: SheetAction[] = [];
  if (author === me.id) {
    rows.push(
      { label: 'Add to your story', onPress: then(() => router.push('/story/new')) },
      { label: 'Delete', destructive: true, onPress: then(remove) },
    );
  } else {
    rows.push(
      { label: 'View profile', onPress: then(() => router.push(`/member/${author}`)) },
      { label: `Mute ${member(who, author).name.split(' ')[0]}`, onPress: then(() => void setMute(me.id, author, true).then(onDone, onError)) },
    );
    if (me.role === 'owner') rows.push({ label: 'Remove story', destructive: true, onPress: then(remove) });
  }
  return <ActionSheet onClose={onClose} actions={rows} />;
}

function Seen({ story, who, onClose, onDone, onError }: Props) {
  const actions = useStoryActions();
  const viewers = useViewers(story);
  return (
    <ViewersSheet
      viewers={(viewers.data ?? []).map((v) => ({ id: v.member_id, ...member(who, v.member_id), time: ago(v.at), emoji: v.emoji }))}
      onDelete={() => actions.remove.mutate(story, { onSuccess: onDone, onError })}
      onClose={onClose}
    />
  );
}

export function StorySheets(props: Props) {
  if (!props.sheet) return null;
  return props.sheet === 'more' ? <More {...props} /> : <Seen {...props} />;
}
