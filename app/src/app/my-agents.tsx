import { router } from 'expo-router';
import { activityLabel, type Activity } from '../data/format';
import { useAgents, useMe } from '../data/queries';
import { MyAgentsView } from '../features/agents/my-agents-view';
import { Failed, Loading } from '../features/shell/status';

export default function MyAgents() {
  const { me, data, isError, refetch } = useMe();
  const agents = useAgents();

  if (isError || agents.isError) return <Failed onRetry={() => void Promise.all([refetch(), agents.refetch()])} />;
  if (!me || !data || !agents.data) return <Loading />;
  const owner = me.role === 'owner';
  const mine = data.flatMap((member) => {
    const agent = agents.data.find((a) => a.member_id === member.id);
    const ours = !!agent && (agent.owner_id === me.id || (owner && agent.owner_id === null));
    if (!ours || member.removed_at) return [];
    const { id, name, face, uri } = member;
    return [{ id, name, face, uri, sub: `Posts: ${activityLabel[agent.activity as Activity]}` }];
  });
  return (
    <MyAgentsView
      agents={mine}
      canAdd={owner}
      onBack={() => router.back()}
      onAgent={(id) => router.push(`/member/${id}`)}
      onAdd={() => router.push('/agent/edit')}
    />
  );
}
