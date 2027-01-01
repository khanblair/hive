// On Home only, never over typing or a chat: the sheet for a ready update, and the word after one.
import { router, useIsFocused } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Toast } from '../../components/ui/toast';
import { iconNow } from '../../data/app-icon';
import { localNow, saveLocal } from '../../data/local-settings';
import { applyUpdate, appVersion, checkForUpdate, markOffered, shouldOffer, useUpdates } from '../../data/updates';
import { UpdateSheet } from './update-sheet';

const words = {
  small: { heading: 'Update ready', action: 'Restart Hive', footnote: 'Your drafts are kept. If you pick Later, it starts next time you open Hive.' },
  apk: { heading: 'Bigger update ready', action: 'Install', footnote: 'Android may ask you to confirm. Hive closes, then you open it again.' },
};

/** True once after the version changed. */
function useJustUpdated() {
  const [updated] = useState(() => {
    const { ran } = localNow();
    return !!ran && ran !== appVersion;
  });
  useEffect(() => saveLocal({ ran: appVersion }), []);
  return updated;
}

/** The sheet for the update that is downloaded. Either button closes it. */
export function ReadySheet({ onClose }: { onClose: () => void }) {
  const state = useUpdates();
  const later = () => {
    markOffered();
    onClose();
  };
  return (
    <UpdateSheet
      {...words[state.kind]}
      subtitle={state.kind === 'apk' ? `Hive ${state.version}, already downloaded` : `Hive ${state.version}`}
      iconId={iconNow()}
      notes={state.notes}
      onAction={() => {
        later();
        void applyUpdate();
      }}
      onLater={later}
    />
  );
}

export function useUpdateOffer(): ReactNode {
  const state = useUpdates();
  const updated = useJustUpdated();
  const focused = useIsFocused();
  const [closed, setClosed] = useState(false);
  const [told, setTold] = useState(false);
  useEffect(() => {
    void checkForUpdate();
  }, []);
  // Only while Home is in front: the Version page shows the same sheet when asked.
  if (focused && !closed && state.status === 'ready' && shouldOffer()) return <ReadySheet onClose={() => setClosed(true)} />;
  if (updated && !told) {
    return <Toast tick message={`Updated to ${appVersion}`} action={{ label: 'What changed', onPress: () => router.push('/settings/version') }} onDone={() => setTold(true)} />;
  }
  return null;
}
