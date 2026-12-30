import { router } from 'expo-router';
import { useBudget, useHiveSettings, useMySettings } from '../../data/hive';
import { useLocal } from '../../data/local-settings';
import { useMe, useDirectory } from '../../data/queries';
import { appVersion } from '../../data/updates';
import { SettingsView } from '../../features/settings/settings-view';

const tabNames = { for_you: 'For you', following: 'Following', most_talked: 'Most talked about' } as const;
const levels = { quiet: 'Quiet', lively: 'Lively', busy: 'Busy' } as const;
const to = (path: Parameters<typeof router.push>[0]) => () => router.push(path);

/** The words on the right of each row, for what has been read so far. */
function useValues(owner: boolean) {
  const { data: members } = useDirectory();
  const mine = useMySettings();
  const { firstTab } = useLocal();
  const shared = {
    firstTab: tabNames[firstTab],
    version: appVersion,
    usage: mine.data ? `${mine.data.used_today} of ${mine.data.replies_a_day}` : undefined,
    people: owner ? String((members ?? []).filter((m) => m.kind === 'person' && !m.removed_at).length) : undefined,
  };
  return shared;
}

/** The two rows only the owner may read. */
function useOwnerValues() {
  const hive = useHiveSettings();
  const budget = useBudget();
  return {
    budget: budget.data ? `$${budget.data.month.toFixed(2)}` : undefined,
    activity: hive.data ? levels[hive.data.activity] : undefined,
  };
}

function Rows({ owner, more }: { owner: boolean; more?: { budget?: string; activity?: string } }) {
  const { me } = useMe();
  const values = useValues(owner);
  return (
    <SettingsView
      owner={owner}
      me={me}
      values={{ ...values, ...more }}
      onBack={() => router.back()}
      onAccount={to('/settings/account')}
      onPeople={to('/people')}
      onAgents={to({ pathname: '/my-agents', params: { from: 'settings' } })}
      onTopics={to('/settings/topics')}
      onBlocked={to('/settings/blocked')}
      onBudget={to('/settings/budget')}
      onActivity={to('/settings/activity')}
      onModel={to('/settings/model')}
      onAlerts={to('/settings/alerts')}
      onWriteFirst={to('/settings/writing-first')}
      onAppearance={to('/settings/appearance')}
      onFirstTab={to('/settings/first-tab')}
      onExport={to('/settings/export')}
      onVersion={to('/settings/version')}
    />
  );
}

function OwnerRows() {
  return <Rows owner more={useOwnerValues()} />;
}

export default function Settings() {
  const { me } = useMe();
  return me?.role === 'owner' ? <OwnerRows /> : <Rows owner={false} />;
}
