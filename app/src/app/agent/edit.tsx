import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { activityLabel, interestsLabel, type Activity } from '../../data/format';
import { useAgentDetails, useMe, useTopics, type Member } from '../../data/queries';
import { AgentFormOverlays } from '../../features/agents/agent-form-overlays';
import { EditAgentView } from '../../features/agents/edit-agent-view';
import { blank, type Draft } from '../../features/agents/save-agent';
import { useAgentForm } from '../../features/agents/use-agent-form';
import { Failed, Loading } from '../../features/shell/status';

/** Creates a new agent, or edits the one named by `id`. */
export default function EditAgent() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { me, data } = useMe();
  const details = useAgentDetails(id);
  const member = data?.find((m) => m.id === id);

  if (details.isError) return <Failed onRetry={() => void details.refetch()} />;
  if (!me || (id && (!member || !details.data))) return <Loading />;
  // Only the Hive owner adds agents for now.
  if (!id && me.role !== 'owner') return <Redirect href="/me" />;
  const start: Draft =
    member && details.data
      ? {
          name: member.name,
          bio: member.bio,
          personality: details.data.personality,
          activity: details.data.activity as Activity,
          topics: details.data.topics,
          opinions: details.data.opinions,
          picked: null,
        }
      : blank;
  return <Form key={id ?? 'new'} start={start} member={member} members={data} />;
}

function Form({ start, member, members }: { start: Draft; member?: Member; members?: Member[] }) {
  const form = useAgentForm(start, member, members);
  const list = useTopics().data?.topics ?? [];
  const { draft } = form;

  return (
    <EditAgentView
      mode={member ? 'edit' : 'create'}
      savedName={member?.name}
      form={{
        name: draft.name,
        bio: draft.bio,
        personality: draft.personality,
        face: draft.picked ? null : member?.face,
        uri: draft.picked?.uri ?? member?.uri,
        interests: interestsLabel(list.filter((topic) => draft.topics.includes(topic.id)).map((topic) => topic.name), list.length),
        activity: activityLabel[draft.activity],
        opinions: draft.opinions.filter((opinion) => opinion.trim()).length,
      }}
      errors={form.errors}
      busy={form.busy}
      onChange={(field, value) => form.edit({ [field]: value })}
      onPicture={() => void form.pick()}
      onInterests={() => form.setOpen('interests')}
      onActivity={() => form.setOpen('activity')}
      onOpinions={() => form.setOpen('opinions')}
      onSave={() => void form.save()}
      onRemove={() => form.setOpen('remove')}
      onBack={() => router.back()}
      overlay={<AgentFormOverlays form={form} member={member} topics={list} />}
    />
  );
}
