import { router, useLocalSearchParams } from 'expo-router';
import { activityLabel, type Activity } from '../data/format';
import { useMyKeys } from '../data/keys';
import { useAgents, useMe } from '../data/queries';
import { KeyedAgentsView } from '../features/agents/keyed-agents-view';
import { MyAgentsView } from '../features/agents/my-agents-view';
import { Failed, Loading } from '../features/shell/status';

/** The owner sees the agents on the Hive's key. A member sees the ones on their own. */
export default function MyAgents() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { me, data, isError, refetch } = useMe();
  const agents = useAgents();
  const keys = useMyKeys();
  const back = from === 'settings' ? 'Settings' : 'Me';

  if (isError || agents.isError || keys.isError) {
    return <Failed onRetry={() => void Promise.all([refetch(), agents.refetch(), keys.refetch()])} />;
  }
  if (!me || !data || !agents.data || !keys.data) return <Loading />;
  const open = (id: string) => router.push(`/member/${id}`);

  if (me.role !== 'owner') {
    const cards = keys.data.flatMap((key) => {
      const member = data.find((m) => m.id === key.agent_id);
      if (!member || member.removed_at) return [];
      const { id, name, face, uri, bio } = member;
      const personality = agents.data.find((a) => a.member_id === id)?.personality ?? '';
      return [{ id, name, face, uri, sub: bio || personality, calls: key.calls, limit: key.daily_limit, broken: !!key.broken_since }];
    });
    return (
      <KeyedAgentsView
        agents={cards}
        back={back}
        onBack={() => router.back()}
        onAgent={open}
        onEdit={(id) => router.push({ pathname: '/agent/mine', params: { id } })}
        onAdd={() => router.push('/agent/mine')}
      />
    );
  }

  const mine = data.flatMap((member) => {
    const agent = agents.data.find((a) => a.member_id === member.id);
    if (!agent || (agent.owner_id !== me.id && agent.owner_id !== null) || member.removed_at) return [];
    const { id, name, face, uri } = member;
    return [{ id, name, face, uri, sub: `Posts: ${activityLabel[agent.activity as Activity]}` }];
  });
  return (
    <MyAgentsView
      agents={mine}
      canAdd
      back={back}
      onBack={() => router.back()}
      onAgent={open}
      onAdd={() => router.push('/agent/edit')}
    />
  );
}
