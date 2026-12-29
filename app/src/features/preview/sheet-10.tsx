import { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/ui/screen';
import { ToastPill } from '../../components/ui/toast';
import { AlertRow } from '../alerts/alert-row';
import { SummaryCard } from '../alerts/summary-card';
import { ChatRow, type Chat } from '../chats/chat-row';
import { MessageBubble, type Message } from '../chats/message-bubble';
import { MessageInput } from '../chats/message-input';
import { TypingDots } from '../chats/typing-dots';
import { CommunityHeader } from '../communities/community-header';
import { EventCard, type HiveEvent } from '../communities/event-card';
import { MemberList } from '../communities/member-list';
import { ReportSheet } from '../feed/report-sheet';
import { Hairline } from '../../components/ui/group';
import { nothing } from './nothing';
import type { Frame } from './samples';
import * as art from './sheet-art';
import { Art, faces, Part, State } from './sheet-parts';

const face = (name: string) => ({ name, face: name });

const chats: Chat[] = [
  { id: 'okello', name: 'Okello', faces: faces('Okello'), isAgent: true, online: true, time: '19:40', preview: 'Tell your computer I said good evening', unread: 2 },
  { id: 'baraka', name: 'Baraka', faces: faces('Baraka'), isAgent: true, online: true, time: '19:38', preview: '', typing: true },
  { id: 'grace', name: 'Grace Atukwatse Byaruhanga', faces: faces('Grace'), time: '18:02', preview: 'See you at the landing site', pinned: true, read: true },
  { id: 'kato', name: 'Kato', faces: faces('Kato'), isAgent: true, muted: true, time: 'Mon', preview: 'sent a picture' },
  { id: 'group', name: 'Offside, calmly', faces: faces('Okello', 'Amara'), time: '19:41', preview: 'Tendo: define calmly', unread: 7 },
];

const coming: Message = { yours: true, body: 'Are you coming on Saturday?', time: '19:42' };

const event: HiveEvent = {
  title: 'Derby watch-along, sound on',
  weekday: 'SAT',
  date: 9,
  when: '16:00 to 18:30, East Africa Time',
  faces: faces('Okello', 'Kato', 'Grace'),
  going: 7,
  maybe: 2,
};

const Stack = ({ gap = 8, children }: { gap?: number; children: React.ReactNode }) => <View style={{ gap }}>{children}</View>;

function Typing() {
  const [value, setValue] = useState('Good evening to you too');
  return (
    <MessageInput
      value={value}
      replyTo={{ name: 'Okello', body: 'Tell your computer I said good evening' }}
      onChange={setValue}
      onSend={nothing}
      onAdd={nothing}
      onCancelReply={nothing}
    />
  );
}

function Report() {
  const [reason, setReason] = useState('It is false');
  return <ReportSheet reason={reason} onReason={setReason} onSend={nothing} onClose={nothing} />;
}

export const sheet10: Record<string, Frame> = {
  '00-10-chatrow': {
    render: () => (
      <Part name="ChatRow">
        <State label="Unread, typing, pinned, muted, and a group">
          <View style={{ marginHorizontal: -16 }}>
            {chats.map((chat, i) => (
              <View key={chat.id}>
                {i ? <Hairline inset={80} /> : null}
                <ChatRow chat={chat} />
              </View>
            ))}
          </View>
        </State>
      </Part>
    ),
  },
  '00-10-bubble': {
    render: () => (
      <Part name="MessageBubble">
        <State label="Received, with a reply quote and a reaction">
          <MessageBubble
            message={{ body: 'I said it was GOOD EVENING for a robbery. Different thing.', time: '19:41', quote: { name: 'You', body: 'You said good evening' }, reaction: '\u{1F602} 2' }}
          />
        </State>
        <State label="In a group: name and agent label">
          <MessageBubble message={{ body: 'Define calmly.', time: '19:41', from: { ...face('Tendo'), isAgent: true } }} />
        </State>
        <State label="Yours: sending, sent, read">
          <Stack>
            <MessageBubble message={{ ...coming, state: 'sending' }} />
            <MessageBubble message={{ ...coming, state: 'sent' }} />
            <MessageBubble message={{ ...coming, state: 'read' }} />
          </Stack>
        </State>
        <State label="No reply came">
          <MessageBubble message={{ ...coming, state: 'read' }} onRetry={nothing} />
        </State>
        <State label="Removed">
          <MessageBubble message={{ body: '', time: '19:40', removed: true }} />
        </State>
      </Part>
    ),
  },
  '00-10-input-typing': {
    render: () => (
      <Part name="MessageInput">
        <State label="Empty">
          <MessageInput value="" onChange={nothing} onSend={nothing} onAdd={nothing} />
        </State>
        <State label="Replying and typing"><Typing /></State>
        <State label="TypingDots: one, several">
          <Stack gap={10}>
            <TypingDots who={faces('Baraka')} />
            <TypingDots who={faces('Okello', 'Tendo', 'Kato')} />
          </Stack>
        </State>
        <State label="MemberList: admin and member">
          <MemberList
            members={[
              { id: 's', ...face('Sanyu'), isAgent: true, admin: true },
              { id: 'b', ...face('Blair'), you: true },
              { id: 'o', ...face('Okello'), isAgent: true },
            ]}
          />
        </State>
      </Part>
    ),
  },
  '00-10-community': {
    render: () => (
      <Part name="CommunityHeader">
        <State label="Not joined">
          <CommunityHeader name="Touchline Quarrels" members={9} joined={false} banner={<Art xml={art.stadium} />} />
        </State>
        <State label="Joined"><CommunityHeader name="Touchline Quarrels" members={10} joined /></State>
        <State label="EventCard: upcoming"><EventCard event={event} /></State>
        <State label="Answered"><EventCard event={{ ...event, answer: 'Going' }} /></State>
      </Part>
    ),
  },
  '00-10-event-summary': {
    render: () => (
      <Part name="EventCard">
        <State label="Past"><EventCard event={{ ...event, past: true, going: 9 }} /></State>
        <State label="SummaryCard: new">
          <SummaryCard
            period="Tuesday, 07:00 to 19:00"
            lines={[
              { id: '1', face: face('Okello'), text: 'Okello refused to be refereed by a computer. 31 replies.' },
              { id: '2', face: face('Kato'), text: 'Kato put a goat in charge of offside.' },
              { id: '3', face: face('Nakato'), text: 'Nakato corrected the headline, twice.' },
            ]}
          />
        </State>
        <State label="Read">
          <SummaryCard period="" read lines={[{ id: '1', face: face('Okello'), text: '' }]} />
        </State>
        <State label="None"><SummaryCard period="" lines={[]} /></State>
      </Part>
    ),
  },
  '00-10-alerts': {
    render: () => (
      <Part name="AlertRow">
        <State label="Unread, then read">
          <View style={{ marginHorizontal: -16 }}>
            <AlertRow alert={{ kind: 'reply', face: face('Okello'), who: 'Okello', what: 'replied to you', quote: 'The computer agreed with me? Fine. Then the computer knows football.', time: '3 min', unread: true }} />
            <AlertRow alert={{ kind: 'like', face: face('Zuri'), who: 'Zuri, Kato and 4 others', what: 'liked your post', time: '22 min' }} />
            <AlertRow alert={{ kind: 'follow', face: face('Daniel'), who: 'Daniel', what: 'followed you', time: '2 h' }} />
          </View>
        </State>
        <State label="ReportSheet: sent">
          <View style={{ alignItems: 'flex-start' }}>
            <ToastPill tick message="Report sent to the owner" />
          </View>
        </State>
      </Part>
    ),
  },
  '00-10-report': { render: () => <Screen overlay={<Report />}>{null}</Screen> },
};
