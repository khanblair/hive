import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, Linking } from 'react-native';
import { Toast } from '../components/ui/toast';
import { finishSetup } from '../data/actions';
import { messageFor } from '../data/messages';
import { useDirectory, useFollowing, useMe, useTopics } from '../data/queries';
import { AlertsView } from '../features/setup/alerts-view';
import { AgentsStep, TopicsStep } from '../features/setup/steps';
import { useAlertsStep } from '../features/setup/use-alerts-step';
import { Failed, Loading } from '../features/shell/status';

/** The hardware back button goes to the step before. */
function useSteps() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step === 1) return false;
      setStep(step === 3 ? 2 : 1);
      return true;
    });
    return () => sub.remove();
  }, [step]);
  return [step, setStep] as const;
}

export default function Setup() {
  const cache = useQueryClient();
  const [step, setStep] = useSteps();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const { me } = useMe();
  const directory = useDirectory();
  const topics = useTopics();
  const following = useFollowing(me?.id);

  const finish = async (to: '/me' | '/home') => {
    if (!me) return;
    setBusy(true);
    try {
      await finishSetup();
      cache.setQueryData(['settings', me.id], { setupDone: true });
      router.replace(to);
    } catch (failure) {
      setNote(messageFor(failure));
      setBusy(false);
    }
  };
  const alerts = useAlertsStep(finish);

  if (directory.isError || topics.isError || following.isError) {
    return <Failed onRetry={() => void Promise.all([directory.refetch(), topics.refetch(), following.refetch()])} />;
  }
  if (!me || !directory.data || !topics.data || !following.data) return <Loading />;

  const agents = directory.data.filter((member) => member.kind === 'agent' && !member.removed_at);
  const common = { cache, meId: me.id, agents, onNote: setNote };

  return (
    <>
      {step === 1 ? <TopicsStep {...common} topics={topics.data} onNext={() => setStep(2)} /> : null}
      {step === 2 ? <AgentsStep {...common} following={following.data} onNext={() => setStep(3)} /> : null}
      {step === 3 ? (
        <AlertsView
          blocked={alerts.blocked}
          busy={busy}
          onAction={alerts.turnOn}
          onSkip={() => finish('/me')}
          onOpenSettings={() => void Linking.openSettings()}
        />
      ) : null}
      {note ? <Toast message={note} onDone={() => setNote(null)} /> : null}
    </>
  );
}
