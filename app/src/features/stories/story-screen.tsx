// A member's stories, one after another.
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState, Keyboard, View } from 'react-native';
import { Toast } from '../../components/ui/toast';
import { ago } from '../../data/format';
import { messageFor } from '../../data/messages';
import { useStories, useStoryActions, useViewers } from '../../data/stories';
import type { Story } from '../../data/social-cards';
import { member, type Who } from '../feed/to-post';
import { useWho } from '../feed/use-who';
import { altOf, MediaFill } from '../media/picture';
import { Failed } from '../shell/status';
import { StoryEnded } from './story-viewer';
import { storyGround, StoryScreenView } from './story-screen-view';
import { StorySheets, type StorySheet } from './story-sheets';

/** How long one story stays. */
const showMs = 6000;
const tickMs = 100;

const close = () => {
  Keyboard.dismiss();
  if (router.canGoBack()) router.back();
  else router.replace('/home');
};

/** Runs the bar of the story on screen, and moves on when it is full. */
function useProgress(key: string | undefined, paused: boolean, onDone: () => void) {
  const [ran, setRan] = useState({ key, ms: 0 });
  const ms = ran.key === key ? ran.ms : 0;
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    if (!key || paused) return;
    const timer = setInterval(() => {
      if (AppState.currentState !== 'active') return;
      setRan((now) => ({ key, ms: (now.key === key ? now.ms : 0) + tickMs }));
    }, tickMs);
    return () => clearInterval(timer);
  }, [key, paused]);
  useEffect(() => {
    if (key && ms >= showMs) done.current();
  }, [key, ms]);
  return Math.min(100, (ms / showMs) * 100);
}

/** The reply under somebody else's story. */
function useStoryReply(author: string, story: string, onNote: (note: string) => void) {
  const actions = useStoryActions();
  const [value, setValue] = useState('');
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const listener = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => listener.remove();
  }, []);
  const failed = (error: unknown) => onNote(messageFor(error));
  const send = () => {
    const body = value.trim();
    if (!body) return;
    setValue('');
    Keyboard.dismiss();
    actions.reply.mutate({ author, story, body }, {
      onSuccess: () => onNote('Sent'),
      onError: (error) => { setValue(body); failed(error); },
    });
  };
  return {
    typing,
    value,
    onChange: (next: string) => { setTyping(true); setValue(next); },
    onFocus: () => setTyping(true),
    onSend: send,
    onReact: (emoji: string) => actions.react.mutate({ story, emoji }, { onError: failed }),
  };
}

type PlayingProps = { author: string; me: { id: string; role: string | null }; who: Who; list: Story[] };

function Playing({ author: id, me, who, list }: PlayingProps) {
  const [picked, setPicked] = useState<number | null>(null);
  // Opens on the first one not seen.
  const at = Math.min(picked ?? Math.max(0, list.findIndex((s) => !s.seen)), list.length - 1);
  const story = list[at]!;
  const mine = id === me.id;
  const [held, setHeld] = useState(false);
  const [sheet, setSheet] = useState<StorySheet>(null);
  const [note, setNote] = useState<string | null>(null);
  const viewers = useViewers(mine ? story.id : undefined);
  const reply = useStoryReply(id, story.id, setNote);
  const view = useStoryActions().view.mutate;
  useEffect(() => {
    view(story.id);
  }, [story.id, view]);

  const next = () => (at + 1 < list.length ? setPicked(at + 1) : close());
  const progress = useProgress(story.id, held || reply.typing || !!sheet, next);
  const author = member(who, id);

  return (
    <StoryScreenView
      {...author}
      time={ago(story.created_at)}
      words={story.body}
      count={list.length}
      at={at}
      progress={progress}
      art={story.media ? <MediaFill media={story.media} /> : undefined}
      alt={story.media ? altOf(story.media) : undefined}
      onBack={() => setPicked(Math.max(0, at - 1))}
      onNext={next}
      onHold={setHeld}
      onClose={close}
      onMore={() => setSheet('more')}
      reply={mine ? undefined : { value: reply.value, onChange: reply.onChange, onFocus: reply.onFocus, onSend: reply.onSend, onReact: reply.onReact, emoji: story.emoji }}
      seen={mine ? { label: `Seen by ${viewers.data?.length ?? 0}`, onPress: () => setSheet('seen') } : undefined}
      overlay={
        <>
          <StorySheets
            sheet={sheet} author={id} story={story.id} me={me} who={who}
            onClose={() => setSheet(null)} onDone={close} onError={(error) => setNote(messageFor(error))}
          />
          {note ? <Toast message={note} onDone={() => setNote(null)} lift={20} /> : null}
        </>
      }
    />
  );
}

export function StoryScreen({ member: id }: { member: string }) {
  const { me, who } = useWho();
  const stories = useStories(id);

  if (stories.isError) return <Failed onRetry={() => void stories.refetch()} />;
  if (stories.isPending || !me) return <View style={{ flex: 1, backgroundColor: storyGround }} />;
  if (!stories.data.length) {
    return (
      <View style={{ flex: 1, backgroundColor: storyGround, alignItems: 'center', justifyContent: 'center' }} onTouchEnd={close}>
        <StoryEnded />
      </View>
    );
  }
  return <Playing key={id} author={id} me={me} who={who} list={stories.data} />;
}
