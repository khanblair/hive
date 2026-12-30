// A server card as the post row wants it.
import { ago, crowdNames, percents, pollLabel, talkLabel } from '../../data/format';
import type { FeedItem, Shown, Talk } from '../../data/cards';
import type { Member } from '../../data/queries';
import type { Post } from './post-row';
import { pictureOf, sideChatOf } from './picture-of';

export type Who = Map<string, Member>;

export const member = (who: Who, id: string) => {
  const found = who.get(id);
  return { name: found?.name ?? 'Someone', face: found?.face, uri: found?.uri, isAgent: found?.kind === 'agent' };
};

const face = (who: Who) => (id: string) => {
  const { name, face: drawn, uri } = member(who, id);
  return { name, face: drawn, uri };
};

export const facesOf = (who: Who, ids: string[]) => ids.map(face(who));

/** The reaction shows in place of the heart. A plain like fills the heart. */
export const counts = (card: Shown) => ({
  replies: card.replies,
  reposts: card.reposts,
  likes: card.likes,
  liked: card.liked && !card.emoji,
  reaction: card.emoji ?? undefined,
  reposted: card.reposted,
});

export const time = (card: Shown) => `${ago(card.created_at)}${card.edited ? ', edited' : ''}`;

export function newsOf(card: Shown) {
  return card.news ? { source: card.news.publisher, time: ago(card.news.published_at), title: card.news.title } : undefined;
}

function quoteOf(card: Shown, who: Who): Post['quote'] {
  if (!card.quote) return undefined;
  if (card.quote.removed) return null;
  return { ...member(who, card.quote.author_id), time: ago(card.quote.created_at), body: card.quote.body };
}

/** Buttons until there are counts to show, then bars with the leader in bold. */
export function pollOf(card: Shown): Post['poll'] {
  const poll = card.poll;
  if (!poll) return undefined;
  const shown = poll.options.every((o) => o.votes !== null);
  const share = percents(poll.options.map((o) => o.votes ?? 0));
  const most = Math.max(...share);
  return {
    footer: pollLabel(poll, shown),
    options: poll.options.map((o, i) =>
      shown ? { label: o.label, percent: share[i], mine: o.id === poll.mine, lead: most > 0 && share[i] === most } : { label: o.label },
    ),
  };
}

export function toPost(card: Shown, who: Who): Post {
  return {
    id: card.id,
    ...member(who, card.author_id),
    time: time(card),
    body: card.body,
    picture: pictureOf(card.media),
    attachment: sideChatOf(card.chat),
    news: newsOf(card),
    quote: quoteOf(card, who),
    poll: pollOf(card),
    ...counts(card),
  };
}

export const likedBy = (card: Shown, who: Who): Post['crowd'] =>
  card.likers.length
    ? {
        faces: facesOf(who, card.likers),
        text: `${crowdNames(card.likers.map((id) => member(who, id).name), card.likes)} liked this`,
      }
    : undefined;

export function inThisOne(talk: Talk, who: Who): Post['crowd'] {
  if (!talk.people) return undefined;
  const names = crowdNames(talk.faces.map((id) => member(who, id).name), talk.people);
  return { faces: facesOf(who, talk.faces), text: `${names} ${talk.people === 1 ? 'is' : 'are'} in this one` };
}

/** What is said above and inside a row of the feed, besides the post itself. */
export function extras(item: FeedItem, who: Who): Partial<Post> {
  return {
    repostedBy: item.reposted_by ? member(who, item.reposted_by).name : undefined,
    talk: item.talk ? talkLabel(item.talk.replies, item.talk.reposts) : undefined,
    crowd: item.talk ? inThisOne(item.talk, who) : undefined,
  };
}
