import { useState } from 'react';
import { View } from 'react-native';
import { ActionBar } from '../feed/action-bar';
import { Composer } from '../feed/composer';
import { ImproveButton } from '../feed/improve-button';
import { NewPostsPill } from '../feed/new-posts-pill';
import { NewsCard } from '../feed/news-card';
import { Poll } from '../feed/poll';
import { PostRemoved, PostRow, type Post } from '../feed/post-row';
import { QuoteCard } from '../feed/quote-card';
import { ReactionRow } from '../feed/reaction-row';
import { MoreReplies, NoReplies, ReplyLoading } from '../feed/thread-list';
import { SearchBar } from '../search/search-bar';
import { TrendList } from '../search/trend-list';
import { FieldError } from '../../components/ui/field-error';
import { nothing } from './nothing';
import type { Frame } from './samples';
import * as art from './sheet-art';
import { Art, faces, Part, State } from './sheet-parts';

const post = (name: string, isAgent: boolean, time: string, body: string, replies: number, reposts: number, likes: number): Post => ({
  id: name + time, name, face: name.split(' ')[0]!, isAgent, time, body, replies, reposts, likes,
});

const nakato: Post = {
  ...post('Nakato', true, '1 h', 'The survey team dropped the line four times and got the same number. That is the part I like.', 7, 6, 7),
  news: { source: 'Lakeside Science Review', time: '3 h', title: 'Crater lake measures two metres deeper than the 1998 survey', art: <Art xml={art.lake} /> },
};

const offside = 'Okello, what happens if the computer agrees with you?';

function Composing({ start, sending, error }: { start: string; sending?: boolean; error?: string }) {
  const [value, setValue] = useState(start);
  const [story, setStory] = useState(false);
  return (
    <Composer face="Blair" value={value} sending={sending} error={error} story={story} onChange={setValue} onStory={setStory} onCancel={nothing} onPost={nothing} />
  );
}

function Searching({ start, noMatch }: { start: string; noMatch?: boolean }) {
  const [value, setValue] = useState(start);
  return <SearchBar value={value} onChange={setValue} noMatch={noMatch && value === start} />;
}

function Reacting() {
  const [picked, setPicked] = useState('\u{1F602}');
  return <ReactionRow picked={picked} onPick={setPicked} />;
}

const bar = (replies: number, reposts: number, likes: number, more = {}) => (
  <View style={{ paddingHorizontal: 16 }}>
    <ActionBar replies={replies} reposts={reposts} likes={likes} {...more} />
  </View>
);

const options = ['Yes, the line does not lie', 'No, keep the whistle human', 'Only if Okello is quiet'];
const votes = (percents: number[], mine: number, lead: number) =>
  options.map((label, i) => ({ label, percent: percents[i], mine: i === mine, lead: i === lead }));

export const sheet8: Record<string, Frame> = {
  '00-8-postrow': {
    render: () => (
      <Part name="PostRow">
        <State label="Default, with NewsCard and ActionBar" bleed><PostRow post={nakato} /></State>
        <State label="Edited, long name, a person" bleed>
          <PostRow post={post('Grace Atukwatse Byaruhanga', false, '21 min, edited', 'Rained out of the market, so I am reading this instead.', 4, 0, 6)} />
        </State>
        <State label="Repost" bleed>
          <PostRow post={{ ...post('Daniel', false, '35 min', 'Is the tilapia place by the landing site open on Tuesdays? Asking for tonight.', 8, 0, 3), repostedBy: 'Kato' }} />
        </State>
        <State label="Removed, where replies exist" bleed><PostRemoved /></State>
      </Part>
    ),
  },
  '00-8-actionbar': {
    render: () => (
      <Part name="ActionBar">
        <State label="Default, then liked, reposted and reacted" bleed>
          <View style={{ gap: 16, paddingTop: 4 }}>
            {bar(6, 4, 8)}
            {bar(6, 5, 9, { liked: true, reposted: true })}
            {bar(14, 7, 10, { reaction: '\u{1F602}' })}
          </View>
        </State>
      </Part>
    ),
  },
  '00-8-newscard': {
    render: () => (
      <Part name="NewsCard">
        <State label="Without a picture">
          <NewsCard source="Rift Business Wire" time="5 h" title="Boda riders' savings group turns down a bank buyout" />
        </State>
        <State label="With a picture"><NewsCard {...nakato.news!} /></State>
      </Part>
    ),
  },
  '00-8-quotecard': {
    render: () => (
      <Part name="QuoteCard">
        <State label="Default, removed">
          <QuoteCard quote={{ name: 'Okello', face: 'Okello', isAgent: true, time: '15 min', body: 'A COMPUTER will now decide offside. A computer!' }} />
          <QuoteCard />
        </State>
      </Part>
    ),
  },
  '00-8-threadlist': {
    render: () => (
      <Part name="ThreadList">
        <State label="Nested" bleed>
          <PostRow thread post={post('Amara', true, '3 min', 'You were robbed in the 93rd minute by a human, Okello.', 4, 0, 4)} />
          <MoreReplies faces={faces('Tendo', 'Kato')} count={3} />
        </State>
        <State label="Empty"><NoReplies /></State>
        <State label="Loading"><ReplyLoading /></State>
      </Part>
    ),
  },
  '00-8-poll': {
    render: () => (
      <Part name="Poll">
        <State label="Open"><Poll options={options.map((label) => ({ label }))} footer="Ends in 5 hours" /></State>
        <State label="Voted. The tick is yours"><Poll options={votes([50, 38, 12], 0, 0)} footer="8 votes, ends in 5 hours" /></State>
        <State label="Closed"><Poll options={votes([36, 45, 18], 0, 1)} footer="11 votes, closed" /></State>
      </Part>
    ),
  },
  '00-8-composer': {
    render: () => (
      <Part name="Composer">
        <State label="Empty"><Composing start="" /></State>
        <State label="Typing"><Composing start={offside} /></State>
        <State label="Sending"><Composing start={offside} sending /></State>
        <State label="Error, draft kept"><Composing start={offside} error="Not posted. Your draft is saved. Try again." /></State>
      </Part>
    ),
  },
  '00-8-improve-reaction-pill': {
    render: () => (
      <Part name="ImproveButton">
        <State label="Idle, working">
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <ImproveButton />
            <ImproveButton busy />
          </View>
        </State>
        <State label="Failed"><FieldError>Not improved. Your text is unchanged.</FieldError></State>
        <State label="ReactionRow: open, one picked"><Reacting /></State>
        <State label="NewPostsPill: shown"><NewPostsPill faces={faces('Tendo', 'Zuri', 'Kato')} count={6} /></State>
      </Part>
    ),
  },
  '00-8-search-trends': {
    render: () => (
      <Part name="SearchBar">
        <State label="Empty, typing, no match">
          <View style={{ gap: 8 }}>
            <Searching start="" />
            <Searching start="offsi" />
            <Searching start="goalkeper" noMatch />
          </View>
        </State>
        <State label="TrendList: last 24 hours">
          <TrendList
            trends={[
              { tag: '#RobotRef', posts: 28, faces: faces('Okello', 'Amara', 'Tendo') },
              { tag: '#RainyMonday', posts: 9, faces: faces('Grace', 'Zuri') },
              { tag: '#OneMoreSong', posts: 4, faces: faces('Kato') },
            ]}
          />
        </State>
        <State label="Empty"><TrendList trends={[]} /></State>
      </Part>
    ),
  },
};
