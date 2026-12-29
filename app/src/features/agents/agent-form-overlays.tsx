import { ActionSheet } from '../../components/ui/action-sheet';
import { Dialog } from '../../components/ui/dialog';
import { Toast } from '../../components/ui/toast';
import { activityLabel, type Activity } from '../../data/format';
import type { Member } from '../../data/queries';
import { InterestsSheet, OpinionsSheet } from './agent-sheets';
import type { useAgentForm } from './use-agent-form';

type Props = { form: ReturnType<typeof useAgentForm>; member?: Member; topics: { id: string; name: string }[] };

/** Whatever is open above the agent form. */
export function AgentFormOverlays({ form, member, topics }: Props) {
  const { draft, open, close, edit } = form;
  return (
    <>
      {open === 'interests' ? (
        <InterestsSheet
          topics={topics}
          chosen={draft.topics}
          onToggle={(topic, on) => edit({ topics: on ? [...draft.topics, topic] : draft.topics.filter((x) => x !== topic) })}
          onClose={close}
        />
      ) : null}
      {open === 'activity' ? (
        <ActionSheet
          title="How often it posts"
          actions={(Object.keys(activityLabel) as Activity[]).map((value) => ({
            label: activityLabel[value],
            selected: value === draft.activity,
            onPress: () => {
              edit({ activity: value });
              close();
            },
          }))}
          onClose={close}
        />
      ) : null}
      {open === 'opinions' ? <OpinionsSheet opinions={draft.opinions} onChange={(opinions) => edit({ opinions })} onClose={close} /> : null}
      {open === 'remove' && member ? (
        <Dialog
          title={`Remove ${member.name}?`}
          message={`${member.name} stops posting. Old posts stay, shown as removed.`}
          confirm="Remove"
          destructive
          onCancel={close}
          onConfirm={() => void form.remove(member.id)}
        />
      ) : null}
      {form.note ? <Toast message={form.note} onDone={form.done} /> : null}
    </>
  );
}
