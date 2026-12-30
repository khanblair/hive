import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Toast, type ToastProps } from '../../components/ui/toast';
import { useCalendar } from '../../data/calendar';
import { useCommunityActions, useEvent } from '../../data/communities';
import { clock, day, weekdays } from '../../data/format';
import { messageFor } from '../../data/messages';
import type { EventAnswer } from '../../data/social-cards';
import type { Answer } from '../../features/communities/event-card';
import { EventView } from '../../features/communities/event-view';
import { facesOf, member } from '../../features/feed/to-post';
import { useWho } from '../../features/feed/use-who';
import { Failed, Loading } from '../../features/shell/status';

const shown: Record<EventAnswer, Answer> = { going: 'Going', maybe: 'Maybe', no: 'No' };
const sent: Record<Answer, EventAnswer> = { Going: 'going', Maybe: 'maybe', No: 'no' };

/** The name of the phone's time zone, when the phone can say it. */
function zoneName(date: Date): string {
  const long = date.toLocaleDateString('en-GB', { day: '2-digit', timeZoneName: 'long' });
  return long.replace(/^\d+,?\s*/, '');
}

export default function Event() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { me, who } = useWho();
  const found = useEvent(id);
  const actions = useCommunityActions();
  const calendar = useCalendar(found.data);
  const [note, setNote] = useState<ToastProps | null>(null);
  const event = found.data;

  if (found.isError && !event) return <Failed onRetry={() => void found.refetch()} />;
  if (!event || !me) return <Loading />;

  const starts = new Date(event.starts_at);
  const weekday = weekdays[starts.getDay()]!;
  const starter = member(who, event.created_by ?? '');
  const add = () => {
    calendar.add().then(
      (result) => {
        if (result === 'added') {
          setNote({ message: `Added for ${weekday}, ${clock(event.starts_at)}`, tick: true, action: { label: 'Undo', onPress: () => { setNote(null); void calendar.undo(); } } });
        } else {
          setNote({ message: result === 'refused' ? 'Hive may not use your calendar. Allow it in the phone settings.' : 'This phone has no calendar to add to.' });
        }
      },
      () => setNote({ message: 'Could not add it to the calendar.' }),
    );
  };

  return (
    <EventView
      title={event.title}
      community={event.community.name}
      weekday={weekday.slice(0, 3).toUpperCase()}
      date={starts.getDate()}
      hours={`${clock(event.starts_at)} to ${clock(event.ends_at)}`}
      day={`${weekday} ${day(event.starts_at)}, ${zoneName(starts)}`}
      chat={event.chat ? { title: event.chat.title ?? 'the group chat', onPress: () => router.push(`/chat/${event.chat!.id}`) } : undefined}
      startedBy={{ name: starter.name, face: starter.face, uri: starter.uri }}
      about={event.about}
      answer={event.mine ? shown[event.mine] : undefined}
      onAnswer={(answer) => actions.answer.mutate({ id, answer: sent[answer] }, { onError: (error) => setNote({ message: messageFor(error) }) })}
      answers={(['going', 'maybe', 'no'] as const).map((key) => ({ label: shown[key], faces: facesOf(who, event[key].slice(0, 8)), count: event[key].length }))}
      past={Date.parse(event.ends_at) <= found.dataUpdatedAt}
      inCalendar={calendar.added}
      onCalendar={add}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(`/community/${event.community.id}`))}
      overlay={note ? <Toast {...note} onDone={() => setNote(null)} /> : null}
    />
  );
}
