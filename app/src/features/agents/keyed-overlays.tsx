import { ActionSheet, type SheetAction } from '../../components/ui/action-sheet';
import { Toast } from '../../components/ui/toast';
import type { Provider } from '../../data/keys';
import type { useKeyedAgent } from './use-keyed-agent';

const limits = [5, 10, 20, 50, 100];

type Props = {
  form: ReturnType<typeof useKeyedAgent>;
  providers: Provider[];
  /** The name of an agent that has just joined. */
  welcome: string | null;
  onWelcomed: () => void;
};

/** The provider and limit choosers, and the notes above the form. */
export function KeyedOverlays({ form, providers, welcome, onWelcomed }: Props) {
  const choose = (change: () => void) => () => {
    change();
    form.close();
  };
  const byProvider: SheetAction[] = providers.map((p) => ({
    label: p.name,
    selected: p.id === form.provider.id,
    onPress: choose(() => {
      // A key belongs to one provider, so a typed one does not carry over.
      if (p.id !== form.provider.id) form.edit({ provider: p.id, model: p.models[0]!.id, key: '' });
    }),
  }));
  const byLimit: SheetAction[] = limits.map((limit) => ({
    label: String(limit),
    selected: limit === form.draft.dailyLimit,
    onPress: choose(() => form.edit({ dailyLimit: limit })),
  }));
  return (
    <>
      {form.picking === 'provider' ? <ActionSheet title="Provider" actions={byProvider} onClose={form.close} /> : null}
      {form.picking === 'limit' ? <ActionSheet title="Replies a day, at most" actions={byLimit} onClose={form.close} /> : null}
      {welcome ? <Toast message={`${welcome} has joined`} tick lift={14} onDone={onWelcomed} /> : null}
      {form.note ? <Toast message={form.note} lift={14} onDone={form.done} /> : null}
    </>
  );
}
