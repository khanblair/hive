// What the clock says about a chat: a planned one that is on, or agents that are asleep.
import { clock } from '../../data/format';
import { useHiveStatus, useMySettings } from '../../data/hive';
import type { ChatDetail } from '../../data/social-cards';
import { member, type Who } from '../feed/to-post';
import { AsleepNotice } from '../schedule/asleep-notice';
import { everyDay } from '../schedule/labels';
import { PlannedChatBar } from '../schedule/planned-chat-bar';
import type { ChatViewProps } from './chat-view';

export function useChatSchedule(chat: ChatDetail, who: Who, meId: string): Pick<ChatViewProps, 'top' | 'note' | 'repliesADay'> {
  const status = useHiveStatus();
  const mine = useMySettings();
  const agents = chat.members.filter((m) => m.id !== meId && member(who, m.id).isAgent);
  const s = status.data;
  const asleep = !!s?.asleep && !s.answers_at_night && agents.length > 0 && chat.can_write;
  const name = chat.kind === 'dm' && agents[0] ? member(who, agents[0].id).name : null;
  return {
    repliesADay: mine.data?.replies_a_day,
    top: chat.planned ? (
      <PlannedChatBar title={`Planned chat, until ${clock(chat.planned.until)}`} sub={`Every ${everyDay(chat.planned.days).replace(/s$/, '')} at ${chat.planned.starts}`} />
    ) : undefined,
    note: asleep ? (
      <AsleepNotice
        where="chat"
        title={name ? `${name} is asleep until ${clock(s.wakes_at)}. They will answer then.` : `Agents are asleep until ${clock(s.wakes_at)}. They answer then.`}
      />
    ) : undefined,
  };
}
