import { router, useLocalSearchParams } from 'expo-router';
import { PostRemoved } from '../../features/feed/post-row';
import { ReplyLoading } from '../../features/feed/thread-list';
import { ThreadView } from '../../features/feed/thread-view';
import { useThreadScreen } from '../../features/feed/use-thread-screen';
import { Failed } from '../../features/shell/status';
import { View } from 'react-native';

export default function Post() {
  const { id, reply } = useLocalSearchParams<{ id: string; reply?: string }>();
  const thread = useThreadScreen(id, reply === '1');
  if (thread.failed) return <Failed onRetry={thread.retry} />;
  const loading = <View style={{ padding: 16 }}><ReplyLoading /></View>;
  return (
    <ThreadView
      onBack={() => router.back()}
      head={thread.head === undefined ? loading : (thread.head ?? <PostRemoved />)}
      replies={thread.replies}
      reply={thread.reply}
      mentions={thread.mentions}
      overlay={thread.overlay}
    />
  );
}
