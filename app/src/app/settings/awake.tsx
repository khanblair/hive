import { router } from 'expo-router';
import { saveHive, useHiveChange, useHiveSettings } from '../../data/hive';
import { AwakeView } from '../../features/schedule/awake-view';
import { Failed, Loading } from '../../features/shell/status';

const keys = { wake: 'awake_from', sleep: 'awake_to', late: 'late_to' } as const;

export default function Awake() {
  const settings = useHiveSettings();
  const change = useHiveChange();
  if (settings.isError && !settings.data) return <Failed onRetry={() => void settings.refetch()} />;
  if (!settings.data) return <Loading />;
  const s = settings.data;
  return (
    <AwakeView
      wake={s.awake_from}
      sleep={s.awake_to}
      lateOn={s.late_on}
      late={s.late_to}
      answerAtNight={s.answer_at_night}
      onBack={() => router.back()}
      onTime={(field, value) => change.mutate(saveHive({ [keys[field]]: value }))}
      onLateOn={(on) => change.mutate(saveHive({ late_on: on }))}
      onAnswerAtNight={(on) => change.mutate(saveHive({ answer_at_night: on }))}
    />
  );
}
