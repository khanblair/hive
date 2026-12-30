import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard } from 'react-native';
import { newId } from '../../data/feed';
import { messageFor } from '../../data/messages';
import { useStoryActions } from '../../data/stories';
import { useAttach } from '../../features/media/use-attach';
import { StoryComposeView } from '../../features/stories/story-compose-view';

export default function NewStory() {
  const [words, setWords] = useState('');
  const [caption, setCaption] = useState<string | null>(null);
  const [client] = useState(newId);
  const attach = useAttach();
  const { add } = useStoryActions();

  const leave = () => {
    Keyboard.dismiss();
    router.back();
  };

  const post = () => {
    const picture = attach.attached?.attach;
    add.mutate(
      { body: words.trim(), client, attach: picture ? { ...picture, caption: caption ?? '' } : undefined },
      { onSuccess: leave },
    );
  };

  return (
    <StoryComposeView
      words={words}
      onWords={setWords}
      caption={caption}
      onCaption={setCaption}
      onAddCaption={() => setCaption('')}
      art={attach.attached?.art}
      onPicture={attach.open}
      onClose={leave}
      onPost={post}
      busy={add.isPending}
      error={add.isError ? messageFor(add.error) : null}
      overlay={attach.sheet}
      autoFocus
    />
  );
}
