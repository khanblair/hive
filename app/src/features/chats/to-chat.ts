// What the server says about chats, as the list and the chat screen draw it.
import { chatTime, clock, dayHeading, memberLine } from '../../data/format';
import type { ChatDetail, ChatItem, ChatMessage } from '../../data/social-cards';
import { facesOf, member, type Who } from '../feed/to-post';
import type { Chat } from './chat-row';
import type { ChatHeader, ChatLine } from './chat-view';
import type { Message } from './message-bubble';

const first = (name: string) => name.split(' ')[0]!;

function previewOf(chat: ChatItem, who: Who, meId: string): string {
  const { last } = chat;
  if (!last) return 'No messages yet';
  if (last.body === null) return 'Message removed';
  if (last.system) return last.body;
  const words = last.body || (last.picture ? 'sent a picture' : last.post ? 'sent a post' : '');
  if (last.author_id === meId) return chat.read ? words : `You: ${words}`;
  return chat.kind === 'group' ? `${first(member(who, last.author_id).name)}: ${words}` : words;
}

/** Who the chat is with: the other person, or the group by its title. */
function identityOf(chat: ChatItem, who: Who) {
  const other = chat.kind === 'dm' ? member(who, chat.member_ids[0] ?? '') : null;
  return {
    name: other?.name ?? chat.title ?? 'Chat',
    faces: facesOf(who, chat.member_ids.slice(0, chat.kind === 'dm' ? 1 : 2)),
    isAgent: other?.isAgent,
  };
}

export function toRow(chat: ChatItem, who: Who, meId: string, now = new Date()): Chat {
  const mine = !!chat.last && !chat.last.system && chat.last.author_id === meId;
  return {
    id: chat.id,
    ...identityOf(chat, who),
    online: chat.online,
    time: chatTime(chat.at, now),
    preview: previewOf(chat, who, meId),
    unread: chat.unread || undefined,
    typing: chat.typing.length > 0,
    pinned: chat.pinned,
    muted: chat.muted,
    read: mine && !!chat.read,
    sent: mine && !chat.read,
  };
}

/** The line under a name in a chat between two. */
function presenceOf(chat: ChatDetail, isAgent: boolean | undefined, online: boolean | undefined): string {
  if (chat.typing.length) return 'typing';
  if (chat.limit_reached && isAgent) return 'back at midnight';
  return online ? 'online' : 'offline';
}

export function headerOf(chat: ChatDetail, who: Who, meId: string): ChatHeader {
  const others = chat.members.filter((m) => m.id !== meId);
  if (chat.kind === 'dm') {
    const other = others[0];
    const found = member(who, other?.id ?? '');
    const subtitle = presenceOf(chat, found.isAgent, other?.online);
    return { title: found.name, subtitle, faces: facesOf(who, other ? [other.id] : []), isAgent: found.isAgent, online: false };
  }
  const readers = chat.members.filter((m) => m.role !== 'admin').length;
  return {
    title: chat.title ?? 'Chat',
    subtitle:
      chat.kind === 'channel'
        ? `Channel, ${readers} ${readers === 1 ? 'reader' : 'readers'}`
        : memberLine(others.map((m) => first(member(who, m.id).name)), chat.members.length),
    faces: facesOf(who, others.slice(0, chat.kind === 'channel' ? 1 : 3).map((m) => m.id)),
  };
}

export type LineActions = {
  picture: (media: NonNullable<Extract<ChatMessage, { deleted: false }>['media']>) => Message['picture'];
  post: (post: NonNullable<Extract<ChatMessage, { deleted: false }>['post']>) => Message['post'];
  onLongPress: (message: Extract<ChatMessage, { deleted: false }>, shown: Message) => void;
  onRetry: (message: string) => void;
};

/** Read once everyone else in it has looked since it was written. */
export const readByAll = (chat: ChatDetail, meId: string, at: string): boolean => {
  const others = chat.members.filter((m) => m.id !== meId);
  return others.length > 0 && others.every((m) => Date.parse(m.read_at) >= Date.parse(at));
};

/** What every line of one chat is drawn from. */
export type Drawing = { chat: ChatDetail; who: Who; meId: string; actions: LineActions };

/** The words a message answers: an earlier message, or a story. */
function quoteOf(message: Extract<ChatMessage, { deleted: false }>, who: Who): Message['quote'] {
  const { reply, story } = message;
  if (reply) return { name: first(member(who, reply.author_id).name), body: reply.body ?? 'Message removed' };
  if (story) return { name: `${first(member(who, story.author_id).name)}'s story`, body: story.body ?? 'This story has ended.' };
  return undefined;
}

export function bubbleOf({ chat, who, meId, actions }: Drawing, message: ChatMessage): Message {
  const yours = message.author_id === meId;
  const author = member(who, message.author_id);
  const base = {
    time: clock(message.at),
    yours,
    from: !yours && chat.kind === 'group' ? { ...author, name: first(author.name) } : undefined,
  };
  if (message.deleted) return { ...base, body: '', removed: true };
  return {
    ...base,
    body: message.body,
    state: yours ? (readByAll(chat, meId, message.at) ? 'read' : 'sent') : undefined,
    quote: quoteOf(message, who),
    reaction: message.reactions.map((r) => `${r.emoji} ${r.count}`).join('  ') || undefined,
    forwarded: message.forwarded,
    picture: message.media ? actions.picture(message.media) : undefined,
    post: message.post ? actions.post(message.post) : undefined,
    inlineReactions: chat.kind === 'channel',
  };
}

/** What a chat between two people says at the top, and what an agent that wrote first says. */
function noteFor({ chat, who, meId }: Drawing, message: ChatMessage, at: number): string | null {
  const other = chat.members.find((m) => m.id !== meId);
  if (chat.kind !== 'dm' || !other) return null;
  const found = member(who, other.id);
  if (!message.deleted && message.opened) return `${first(found.name)} wrote to you first. You can mute them from the menu.`;
  return at === 0 && !found.isAgent ? `Only you and ${first(found.name)} are here. Nothing goes to the AI.` : null;
}

function messageLine(drawing: Drawing, message: ChatMessage): ChatLine {
  const { chat, actions } = drawing;
  const shown = bubbleOf(drawing, message);
  return {
    kind: 'message',
    key: message.id,
    message: shown,
    onLongPress: message.deleted || !chat.role ? undefined : () => actions.onLongPress(message, shown),
    onRetry: !message.deleted && message.failed ? () => actions.onRetry(message.id) : undefined,
  };
}

export function linesOf(drawing: Drawing, now = new Date()): ChatLine[] {
  const lines: ChatLine[] = [];
  let heading = '';
  drawing.chat.messages.forEach((message, at) => {
    if (message.system) {
      lines.push({ kind: 'note', key: message.id, text: message.deleted ? 'Message removed' : message.body });
      return;
    }
    const today = dayHeading(message.at, now);
    if (today !== heading) {
      heading = today;
      lines.push({ kind: 'day', key: `day-${message.id}`, label: today });
    }
    const note = noteFor(drawing, message, at);
    if (note) lines.push({ kind: 'note', key: `note-${message.id}`, text: note });
    lines.push(messageLine(drawing, message));
  });
  return lines;
}
