import { useLocalSearchParams } from 'expo-router';
import { StoryScreen } from '../../features/stories/story-screen';

export default function Story() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <StoryScreen key={id} member={id} />;
}
