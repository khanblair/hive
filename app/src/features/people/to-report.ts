// A stored report as the reports screen words it.
import type { z } from 'zod';
import type { reportsSchema } from '../../data/cards';
import { ago, day } from '../../data/format';
import { member, type Who } from '../feed/to-post';
import type { EarlierReport, OpenReport } from './reports-view';

type Reports = z.infer<typeof reportsSchema>;

const outcomes = { kept: 'You kept it', removed: 'You removed it', gone: 'The author removed it' };

/** "25 min ago", "just now", "on 3 January". */
const when = (iso: string) => {
  const age = ago(iso);
  if (age === 'Now') return 'just now';
  return /^\d+ (min|h)$/.test(age) ? `${age} ago` : age === 'Yesterday' ? 'yesterday' : `on ${age}`;
};

export function toOpen(report: Reports['open'][number], who: Who): OpenReport {
  const about = member(who, report.member_id);
  const { name: by, face, uri } = member(who, report.reporter_id);
  return {
    id: report.id,
    by,
    byPicture: { face, uri },
    when: when(report.at),
    note: [`${report.reason}.`, report.note].filter(Boolean).join(' '),
    post: report.post
      ? { ...about, id: report.post.id, time: ago(report.post.created_at), body: report.post.body, replies: 0, reposts: 0, likes: 0 }
      : undefined,
    member: report.post ? undefined : about,
  };
}

export function toEarlier(report: Reports['earlier'][number], who: Who): EarlierReport {
  const about = member(who, report.member_id).name;
  const { name: by, face, uri } = member(who, report.reporter_id);
  return {
    id: report.id,
    by,
    picture: { face, uri },
    title: `${by} reported ${report.post ? `a post by ${about}` : about}`,
    outcome: `${day(report.at)}. ${outcomes[report.outcome]}.`,
  };
}
