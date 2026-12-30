import { useLocalSearchParams } from 'expo-router';
import { ChatScreen } from '../../../features/chats/chat-screen';

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ChatScreen id={id} />;
}
