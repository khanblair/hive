// The Alerts tab: a teaser of what you missed, then every alert, newest first.
import { SlidersHorizontal } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Face } from '../../components/ui/avatar-stack';
import { IconButton } from '../../components/ui/icon-button';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { Nothing } from '../feed/feed-states';
import { AlertRow, type Alert } from './alert-row';
import { MissedCard } from './summary-card';

export type AlertEntry = Alert & { id: number };

export type Missed = { names: string; faces: Face[] };

type Props = {
  alerts: AlertEntry[];
  /** The teaser card. Hidden when there is nothing to summarise. */
  missed?: Missed;
  loading?: boolean;
  onOpen: (id: number) => void;
  onMissed: () => void;
  onSettings: () => void;
  overlay?: ReactNode;
};

function AlertList({ alerts, loading, onOpen }: Pick<Props, 'alerts' | 'loading' | 'onOpen'>) {
  if (loading) return <Txt tone="textMuted" align="center" style={{ padding: 32 }} accessibilityLabel="Loading alerts">Loading</Txt>;
  if (!alerts.length) return <Nothing line="Nothing yet" />;
  return (
    <View>
      {alerts.map((alert) => (
        <AlertRow key={alert.id} alert={alert} onPress={() => onOpen(alert.id)} />
      ))}
    </View>
  );
}

/** Title, settings entry, the teaser, then the list. */
export function AlertsView({ alerts, missed, loading, onOpen, onMissed, onSettings, overlay }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Alerts" overlay={overlay}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 16, paddingRight: 8 }}>
        <Txt variant="largeTitle" accessibilityRole="header">Alerts</Txt>
        <IconButton icon={SlidersHorizontal} label="Alert settings" onPress={onSettings} />
      </View>
      {missed ? (
        <View style={{ paddingHorizontal: 16, paddingTop: t.v(12), paddingBottom: t.v(16) }}>
          <MissedCard names={missed.names} faces={missed.faces} onOpen={onMissed} />
        </View>
      ) : null}
      <AlertList alerts={alerts} loading={loading} onOpen={onOpen} />
    </Screen>
  );
}
