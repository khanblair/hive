import { router } from 'expo-router';
import { useState } from 'react';
import { useMySettings, useSaveMySettings, type MyPatch } from '../../data/hive';
import { AlertSettingsView } from '../../features/settings/alert-settings-view';
import { Failed, Loading } from '../../features/shell/status';
import { TimeSheet } from '../../features/time/time-sheet';

const times = { summary_at: 'What you missed', quiet_from: 'Quiet from', quiet_to: 'Quiet to' } as const;
const switches = { replies: 'alerts_replies', messages: 'alerts_messages', planned: 'alerts_planned', quiet: 'quiet_on' } as const;

export default function AlertSettings() {
  const mine = useMySettings();
  const save = useSaveMySettings();
  const [open, setOpen] = useState<keyof typeof times | null>(null);
  if (mine.isError && !mine.data) return <Failed onRetry={() => void mine.refetch()} />;
  if (!mine.data) return <Loading />;
  const s = mine.data;
  return (
    <AlertSettingsView
      replies={s.alerts_replies}
      messages={s.alerts_messages}
      planned={s.alerts_planned}
      summaryAt={s.summary_at}
      quiet={s.quiet_on}
      quietFrom={s.quiet_from}
      quietTo={s.quiet_to}
      onBack={() => router.back()}
      onSwitch={(key, value) => save.mutate({ [switches[key]]: value } as MyPatch)}
      onPickSummary={() => setOpen('summary_at')}
      onPickQuietFrom={() => setOpen('quiet_from')}
      onPickQuietTo={() => setOpen('quiet_to')}
      overlay={
        open ? (
          <TimeSheet
            title={times[open]}
            value={s[open]}
            onSave={(value) => {
              save.mutate({ [open]: value });
              setOpen(null);
            }}
            onClose={() => setOpen(null)}
          />
        ) : null
      }
    />
  );
}
