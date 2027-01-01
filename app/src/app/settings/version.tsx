import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Toast } from '../../components/ui/toast';
import { useAppIcon } from '../../data/app-icon';
import { saveLocal, useLocal } from '../../data/local-settings';
import { clock, day } from '../../data/format';
import { afterCheck } from '../../data/update-answer';
import { appVersion, checkForUpdate, newer, updatesNow, useUpdates, type UpdateState } from '../../data/updates';
import { VersionView, type UpdateStatus } from '../../features/settings/version-view';
import { ReadySheet } from '../../features/updates/use-update-offer';

/** A newer one seen, and left for a tap because of the two switches. */
const waiting = (state: UpdateState) => !!state.version && newer(state.version, appVersion);

/** What the page says about the next version. A ready one is offered on Home. */
function statusOf(state: UpdateState): UpdateStatus {
  const download = { version: state.version, done: state.done, total: state.total };
  if (state.status === 'downloading' || state.status === 'ready') return { kind: 'downloading', download };
  if (state.status === 'failed' && state.version) return { kind: 'failed', download };
  const settled = state.status === 'current' || (state.status === 'idle' && !!state.checkedAt);
  // A version known to be out, and not downloaded, is never called the newest.
  return { kind: settled && !waiting(state) ? 'current' : 'unknown' };
}

function checkedLine(state: UpdateState): string {
  if (state.status === 'checking') return 'Checking';
  if (state.status === 'failed') return 'Could not check. Tries again later';
  if (!state.checkedAt) return 'Not checked yet';
  if (state.status === 'idle' && waiting(state)) return `${state.version} is out. Check now downloads it`;
  const at = new Date(state.checkedAt);
  const when = at.toDateString() === new Date().toDateString() ? 'today' : day(state.checkedAt);
  return `Checked ${when}, ${clock(state.checkedAt)}`;
}

/** Every tap on "Check now" gets an answer. */
function useCheckByHand() {
  const [answer, setAnswer] = useState<ReturnType<typeof afterCheck>>(null);
  const clear = useCallback(() => setAnswer(null), []);
  const check = async () => {
    clear();
    await checkForUpdate(true);
    setAnswer(afterCheck(updatesNow().status));
  };
  const overlay =
    answer === 'offer' ? <ReadySheet onClose={clear} />
    : answer === 'newest' ? <Toast tick message="You have the newest version" onDone={clear} />
    : null;
  return { check: () => void check(), overlay };
}

export default function Version() {
  const state = useUpdates();
  const { autoDownload, wifiOnly } = useLocal();
  const { icon } = useAppIcon();
  const { check, overlay } = useCheckByHand();
  return (
    <VersionView
      version={appVersion}
      iconId={icon}
      checked={checkedLine(state)}
      status={statusOf(state)}
      autoDownload={autoDownload}
      onAutoDownload={(on) => saveLocal({ autoDownload: on })}
      wifiOnly={wifiOnly}
      onWifiOnly={(on) => saveLocal({ wifiOnly: on })}
      onCheck={check}
      onRetry={check}
      overlay={overlay}
      onBack={() => router.back()}
    />
  );
}
