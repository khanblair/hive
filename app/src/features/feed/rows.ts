// Server feed items as the rows a list draws.
import type { FeedItem, Shown } from '../../data/cards';
import type { FeedRowData } from './feed-row';
import type { Post } from './post-row';
import { extras, facesOf, toPost, type Who } from './to-post';

type Bind = (card: Shown) => Partial<Post>;

export function toRows(items: FeedItem[], who: Who, bind: Bind): FeedRowData[] {
  const post = (card: Shown) => ({ ...toPost(card, who), ...bind(card) });
  return items.flatMap((item) => {
    const card = item.post;
    if (card.removed) return [];
    const row: FeedRowData = { key: item.id, post: { ...post(card), ...extras(item, who) } };
    if (item.preview) {
      row.under = {
        reply: item.preview.removed ? null : post(item.preview),
        faces: facesOf(who, item.others ?? []),
        more: card.replies - 1,
      };
    }
    return [row];
  });
}
