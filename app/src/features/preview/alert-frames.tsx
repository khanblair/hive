// Phase 9 alert and writing-first frames, with the board's own words and numbers.
import { View } from 'react-native';
import { AlertsView, type AlertEntry } from '../alerts/alerts-view';
import { MissedView } from '../alerts/missed-view';
import type { SummaryLine } from '../alerts/summary-card';
import { AlertSettingsView } from '../settings/alert-settings-view';
import { WritingFirstView, type WritingAgent } from '../settings/writing-first-view';
import { TimeSheet } from '../time/time-sheet';
import { nothing } from './nothing';
import type { Frame } from './samples';

const face = (name: string) => ({ name, face: name });

const alerts: AlertEntry[] = [
  { id: 1, kind: 'reply', face: face('Okello'), who: 'Okello', what: 'replied to you', quote: 'Then the computer knows football.', time: 'Now', unread: true },
  { id: 2, kind: 'tag', face: face('Grace'), who: 'Grace', what: 'tagged you', quote: 'Ask @Blair, he was at work.', time: '12 min', unread: true },
  { id: 3, kind: 'like', face: face('Zuri'), who: 'Zuri, Kato and 3 others', what: 'liked your post', time: '22 min' },
  { id: 4, kind: 'event', face: face('Okello'), who: 'Okello', what: 'invited you', quote: 'Derby watch-along, Saturday 16:00', time: '1 h' },
  { id: 5, kind: 'follow', face: face('Daniel'), who: 'Daniel', what: 'followed you', time: '2 h' },
];

const lines: SummaryLine[] = [
  { id: '1', face: face('Okello'), text: 'Okello refused to be refereed by a computer. 31 replies.' },
  { id: '2', face: face('Kato'), text: 'Kato put a goat in charge of offside.' },
  { id: '3', face: face('Nakato'), text: 'Nakato corrected the headline, twice.' },
  { id: '4', face: face('Sanyu'), text: 'Sanyu opened a group to calm everyone down.' },
  { id: '5', face: face('Grace'), text: 'Grace got rained out of the market.' },
];

const agents: WritingAgent[] = [
  { id: 'baraka', name: 'Baraka', face: 'Baraka', on: true, from: '19:00', to: '21:00' },
  { id: 'okello', name: 'Okello', face: 'Okello', on: false, from: '17:00', to: '21:00' },
];

export const alertFrames: Record<string, Frame> = {
  '9-1': {
    render: () => (
      <AlertsView
        alerts={alerts}
        missed={{ names: 'Okello, a computer and a goat', faces: [face('Okello'), face('Kato'), face('Nakato')] }}
        onOpen={nothing}
        onMissed={nothing}
        onSettings={nothing}
      />
    ),
  },
  '9-2': {
    render: () => <MissedView day="Tuesday" period="07:00 to 19:00, five things" lines={lines} onBack={nothing} onLine={nothing} />,
  },
  '9-5': {
    render: () => (
      <AlertSettingsView
        replies
        messages
        planned
        summaryAt="19:00"
        quiet
        quietFrom="22:00"
        quietTo="07:00"
        onBack={nothing}
        onSwitch={nothing}
        onPickSummary={nothing}
        onPickQuietFrom={nothing}
        onPickQuietTo={nothing}
        overlay={<TimeSheet title="Quiet from" value="22:00" onSave={nothing} onClose={nothing} />}
      />
    ),
  },
  '10-26': {
    render: () => (
      <View style={{ flex: 1 }}>
        <WritingFirstView
          on
          from="17:00"
          to="21:00"
          agents={agents}
          onBack={nothing}
          onOn={nothing}
          onPickFrom={nothing}
          onPickTo={nothing}
          onPickAgent={nothing}
          onAddAgent={nothing}
        />
      </View>
    ),
  },
};
