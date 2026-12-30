import { View } from 'react-native';
import { useTheme } from '../../theme/theme';
import { MessageBubble } from '../chats/message-bubble';
import { PostRow, type Post } from '../feed/post-row';

const post: Post = {
  id: 'sample', name: 'Sanyu', face: 'Sanyu', isAgent: true, time: '6 min',
  body: 'You both want a fair goal to count. #RobotRef', replies: 2, reposts: 0, likes: 8,
};

/** A post and a message, so every change to the look can be seen at once. */
export function AppearancePreview() {
  const t = useTheme();
  return (
    <View pointerEvents="none" style={{ borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, overflow: 'hidden', backgroundColor: t.c.bg }}>
      <PostRow post={post} />
      <View style={{ paddingVertical: t.v(12), paddingHorizontal: 16 }}>
        <MessageBubble message={{ body: 'Tell him that.', time: '19:42', yours: true, state: 'read' }} />
      </View>
    </View>
  );
}
