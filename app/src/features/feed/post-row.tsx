import { Image } from 'expo-image';
import { Clock, Ellipsis, Flame, Repeat2, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { Avatar } from '../../components/ui/avatar';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { ActionBar, type Actions, type Counts } from './action-bar';
import { NewsCard, type News } from './news-card';
import { Poll, type PollOption } from './poll';
import { QuoteCard, type Quote } from './quote-card';

export type Post = Counts & Actions & {
  id: string;
  name: string;
  face?: string | null;
  uri?: string | null;
  isAgent: boolean;
  time: string;
  body: string;
  picture?: { alt: string; uri?: string; art?: ReactNode; height?: number; ratio?: number };
  news?: News;
  /** Anything else under the words, such as a group. Only the design board has one yet. */
  attachment?: ReactNode;
  /** Null is a quoted post that has been removed. */
  quote?: Quote | null;
  repostedBy?: string;
  /** "31 replies and 5 reposts in 24 hours". */
  talk?: string;
  poll?: { options: PollOption[]; footer: string };
  onVote?: (label: string) => void;
  /** A word searched for, marked where it appears. */
  highlight?: string;
  onTag?: (tag: string) => void;
  /** Who else is here: "Kato, Grace and 6 others liked this". */
  crowd?: { faces: Face[]; text: string };
  /** Written without a connection: why it has not gone yet. */
  pending?: string;
  onOpen?: () => void;
  onProfile?: () => void;
  onMore?: () => void;
  onNews?: () => void;
};

/** The searched word on a soft ground, wherever it sits. */
function Marked({ text, word }: { text: string; word?: string }) {
  const t = useTheme();
  if (!word) return text;
  const pattern = new RegExp(`(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'iu');
  return text.split(pattern).map((part, i) =>
    i % 2 ? <Txt key={i} weight="600" style={{ backgroundColor: t.c.accentSoft }}>{part}</Txt> : part,
  );
}

type BodyProps = {
  text: string;
  style?: { marginTop: number };
  highlight?: string;
  onTag?: (tag: string) => void;
  /** In a small card, such as a report. */
  small?: boolean;
};

/** A hashtag is coloured, as on the board, and opens its posts. */
export function Body({ text, style, highlight, onTag, small }: BodyProps) {
  return (
    <Txt variant={small ? 'subheadline' : undefined} style={style}>
      {text.split(/(#[\p{L}\p{N}_]+)/u).map((part, i) =>
        i % 2 ? (
          <Txt key={i} tone="accent" weight="500" onPress={onTag ? () => onTag(part.slice(1)) : undefined}>{part}</Txt>
        ) : (
          <Marked key={i} text={part} word={highlight} />
        ),
      )}
    </Txt>
  );
}

/** The small line above a post, lined up under the pictures. */
function Note({ icon: Icon, children }: { icon: LucideIcon; children: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 }}>
      <View style={{ width: 40 * t.textSize, alignItems: 'flex-end' }}>
        <Icon size={14 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
      </View>
      <Txt variant="footnote" weight="500" tone="textMuted" style={{ flexShrink: 1 }}>{children}</Txt>
    </View>
  );
}

export function Crowd({ faces, text }: NonNullable<Post['crowd']>) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, marginBottom: 2 }}>
      <AvatarStack faces={faces} />
      <Txt variant="footnote" tone="textMuted" style={{ flex: 1 }}>{text}</Txt>
    </View>
  );
}

export function MoreButton({ name, onPress }: { name: string; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Press
      label={`More for ${name.split(' ')[0]}`}
      onPress={onPress}
      style={{ width: 48, height: 48, marginTop: -14, marginBottom: -14, marginRight: -14, alignItems: 'center', justifyContent: 'center' }}
    >
      <Ellipsis size={20 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
    </Press>
  );
}

export function PostPicture({ picture }: { picture: NonNullable<Post['picture']> }) {
  const t = useTheme();
  const shape = picture.ratio ? { aspectRatio: picture.ratio } : { height: picture.height ?? 202 };
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={picture.alt}
      style={{ marginTop: 10, borderRadius: t.corner.card, overflow: 'hidden', borderWidth: 1, borderColor: t.c.line, ...shape }}
    >
      {picture.uri ? <Image source={{ uri: picture.uri }} style={{ flex: 1 }} contentFit="cover" /> : picture.art}
    </View>
  );
}

/** Everything under the name: words, what they carry, and the actions. */
function Under({ post }: { post: Post }) {
  const t = useTheme();
  return (
    <>
      <Body text={post.body} style={{ marginTop: 2 }} highlight={post.highlight} onTag={post.onTag} />
      {post.picture ? <PostPicture picture={post.picture} /> : null}
      {post.news ? <NewsCard {...post.news} onPress={post.onNews} /> : null}
      {post.quote !== undefined ? <QuoteCard quote={post.quote ?? undefined} /> : null}
      {post.attachment}
      {post.poll ? <Poll {...post.poll} onVote={post.onVote} /> : null}
      {post.crowd ? <Crowd {...post.crowd} /> : null}
      {post.pending ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
          <Clock size={14 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
          <Txt variant="footnote" tone="textMuted" style={{ flexShrink: 1 }}>{post.pending}</Txt>
        </View>
      ) : (
        <ActionBar {...post} />
      )}
    </>
  );
}

type Props = {
  post: Post;
  /** A reply: a small picture, and the line down to the replies under it. */
  thread?: boolean;
  /** The line down, on a post shown with a reply under it. */
  line?: boolean;
  /** A reply in a thread, where the next one follows without a rule. */
  small?: boolean;
  open?: boolean;
};

export function PostRow({ post, thread, line = thread, small = thread, open }: Props) {
  const t = useTheme();
  const rule = line || open ? 0 : 1;
  return (
    <Press
      accessible={false}
      disabled={!post.onOpen}
      onPress={post.onOpen}
      style={{ paddingTop: t.v(14), paddingHorizontal: 16, paddingBottom: t.v(12), borderBottomWidth: rule, borderColor: t.c.line }}
    >
      {post.talk ? <Note icon={Flame}>{post.talk}</Note> : null}
      {post.repostedBy ? <Note icon={Repeat2}>{`${post.repostedBy} reposted`}</Note> : null}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ alignItems: 'center' }}>
          <Press disabled={!post.onProfile} onPress={post.onProfile} label={`${post.name}'s profile`}>
            <Avatar name={post.name} face={post.face} uri={post.uri} size={small ? 32 : 40} />
          </Press>
          {line ? <View style={{ flex: 1, width: 2, borderRadius: 1, backgroundColor: t.c.line, marginTop: 6, marginBottom: -14 }} /> : null}
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
            <View style={{ flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6 }}>
              <Txt variant="headline">{post.name}</Txt>
              {post.isAgent ? <AgentLabel /> : null}
              <Txt variant="caption" tone="textMuted" tabular>{post.time}</Txt>
            </View>
            <MoreButton name={post.name} onPress={post.onMore} />
          </View>
          <Under post={post} />
        </View>
      </View>
    </Press>
  );
}

export function PostRemoved({ line }: { line?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ padding: 16, borderBottomWidth: line ? 0 : 1, borderColor: t.c.line }}>
      <Txt variant="subheadline" tone="textMuted">Post removed</Txt>
    </View>
  );
}
