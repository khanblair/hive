// The row of stories at the top of Home.
import { router } from 'expo-router';
import { ScrollView } from 'react-native';
import { useStoryRow } from '../../data/stories';
import { member } from '../feed/to-post';
import { useWho } from '../feed/use-who';
import { StoryRow } from './story-row';

export function StoriesStrip() {
  const { me, who } = useWho();
  const row = useStoryRow(!!me);
  if (!me || !row.data) return null;
  const heads = row.data.map((story) => {
    const found = member(who, story.member_id);
    return { id: story.member_id, name: found.name, face: found.face, uri: found.uri, yours: story.yours, fresh: story.fresh };
  });
  const open = (id: string) => {
    const mine = row.data.find((story) => story.member_id === id);
    // Your own place with nothing in it is for adding.
    router.push(mine?.yours && !mine.count ? '/story/new' : `/story/${id}`);
  };
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 6 }}>
      <StoryRow stories={heads} onStory={open} />
    </ScrollView>
  );
}
