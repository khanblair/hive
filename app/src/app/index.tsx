import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { useMe, useSettings } from '../data/queries';
import { useSession } from '../data/session';
import { secure } from '../data/supabase';
import { signOut } from '../data/actions';
import { Failed, Loading } from '../features/shell/status';

export const introSeenKey = 'hive.intro';

/** Sends you to the right first screen. */
export default function Index() {
  const session = useSession();
  const [introSeen, setIntroSeen] = useState<boolean>();
  const { me, data, isError, refetch } = useMe();
  const settings = useSettings(me?.id);
  // An account with no member row was removed from the Hive.
  const removed = !!session && !!data && (!me || !!me.removed_at);

  useEffect(() => {
    void secure.getItem(introSeenKey).then((value) => setIntroSeen(!!value));
  }, []);
  useEffect(() => {
    if (removed) void signOut();
  }, [removed]);

  if (!session) {
    if (introSeen === undefined) return <Loading />;
    return <Redirect href={introSeen ? '/sign-in' : '/intro'} />;
  }
  if (isError || settings.isError) {
    return <Failed onRetry={() => void Promise.all([refetch(), settings.refetch()])} />;
  }
  if (removed || !settings.data) return <Loading />;
  return <Redirect href={settings.data.setupDone ? '/home' : '/setup'} />;
}
