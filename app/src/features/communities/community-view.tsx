// One community: its banner, what it is for, the events coming up and its posts.
import { ChevronRight, SquarePen } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { IconButton } from '../../components/ui/icon-button';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { FeedRow, type FeedRowData } from '../feed/feed-row';
import { CommunityHeader } from './community-header';

export type EventRow = { id: string; title: string; weekday: string; date: number; when: string };

type Props = {
  name: string;
  about: string;
  members: number;
  startedBy?: string;
  joined: boolean;
  banner?: ReactNode;
  back: string;
  onBack: () => void;
  onJoin: () => void;
  onWrite?: () => void;
  onNewEvent?: () => void;
  events: EventRow[];
  onEvent: (id: string) => void;
  posts: FeedRowData[];
  overlay?: ReactNode;
};

function Event({ event, onPress }: { event: EventRow; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingVertical: t.v(10), paddingHorizontal: 16, borderBottomWidth: 1, borderColor: t.c.line }}>
      <View style={{ width: 40, alignItems: 'center' }}>
        <Txt variant="caption" weight="600" tone="danger">{event.weekday}</Txt>
        <Txt variant="title">{event.date}</Txt>
      </View>
      <View style={{ flex: 1 }}>
        <Txt variant="headline">{event.title}</Txt>
        <Txt variant="footnote" tone="textMuted">{event.when}</Txt>
      </View>
      <ChevronRight size={18 * t.iconScale} strokeWidth={1.75} color={t.c.control} />
    </Press>
  );
}

export function CommunityView(props: Props) {
  const t = useTheme();
  const { name, about, banner, back, onBack, onWrite, onNewEvent, events, onEvent, posts, overlay } = props;
  return (
    <Screen
      tab="Search"
      overlay={overlay}
      nav={{ back, onBack, right: onWrite ? <IconButton icon={SquarePen} label={`Write in ${name}`} onPress={onWrite} /> : undefined }}
    >
      {banner ? <View style={{ height: 120, overflow: 'hidden' }}>{banner}</View> : null}
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, borderBottomWidth: 1, borderColor: t.c.line }}>
        <CommunityHeader name={name} members={props.members} joined={props.joined} startedBy={props.startedBy} onJoin={props.onJoin} />
        {about ? <Txt variant="subheadline" style={{ marginTop: 8 }}>{about}</Txt> : null}
        {onNewEvent ? <Button label="New event" variant="plain" slim onPress={onNewEvent} style={{ alignSelf: 'flex-start' }} /> : null}
      </View>
      {events.map((event) => (
        <Event key={event.id} event={event} onPress={() => onEvent(event.id)} />
      ))}
      {posts.map((row) => (
        <FeedRow key={row.key} row={row} />
      ))}
      {posts.length ? null : <Txt tone="textMuted" align="center" style={{ padding: 24 }}>Nothing posted here yet</Txt>}
    </Screen>
  );
}
