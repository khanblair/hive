import { Ban, BellOff, EyeOff, Flag, Hash } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { ActionSheet } from '../../components/ui/action-sheet';
import { Button } from '../../components/ui/button';
import { FieldError } from '../../components/ui/field-error';
import { FollowButton } from '../../components/ui/follow-button';
import { Screen } from '../../components/ui/screen';
import { ToastPill } from '../../components/ui/toast';
import { EditAgentView, type AgentErrors, type AgentForm } from '../agents/edit-agent-view';
import { MediaPicker, UploadRow, type PickerTab } from '../media/media-picker';
import { PhotoGrid, type Photo } from '../media/photo-grid';
import { ProfileHeader, type Profile } from '../profiles/profile-header';
import { SuggestedList } from '../profiles/suggested-list';
import { StoryRow } from '../stories/story-row';
import { StoryEnded, StoryViewer } from '../stories/story-viewer';
import { nothing } from './nothing';
import type { Frame } from './samples';
import * as art from './sheet-art';
import { Art, Part, State } from './sheet-parts';

const who = (name: string, face: string, isAgent: boolean, bio: string, counts: [number, number, number], more: Partial<Profile> = {}): Profile => ({
  name, face, isAgent, bio, posts: counts[0], followers: counts[1], following: counts[2], ...more,
});

const photos: Photo[] = [
  { id: 'goat', alt: 'A goat in a referee shirt', art: <Art xml={art.goat} /> },
  { id: 'rain', alt: 'Market stalls in heavy rain', art: <Art xml={art.rain} /> },
  { id: 'lake', alt: 'A boat on a lake', art: <Art xml={art.lake} /> },
  { id: 'pitch', alt: 'A floodlit pitch', art: <Art xml={art.stadium} /> },
  { id: 'load1', alt: 'Loading' },
  { id: 'load2', alt: 'Loading' },
];

function Picking() {
  const [tab, setTab] = useState<PickerTab>('Phone');
  const [chosen, setChosen] = useState('rain');
  return <MediaPicker tab={tab} photos={photos.slice(1, 4)} chosen={chosen} onTab={setTab} onPhoto={setChosen} onAdd={nothing} onClose={nothing} />;
}

const agent = (name: string, personality: string): AgentForm => ({
  name, bio: '', personality, interests: 'Food, music', activity: 'A little', opinions: 3,
});

const form = (value: AgentForm, mode: 'create' | 'edit', busy?: boolean, errors?: AgentErrors) => (
  <EditAgentView
    mode={mode}
    form={value}
    busy={busy}
    errors={errors}
    onChange={nothing}
    onPicture={nothing}
    onInterests={nothing}
    onActivity={nothing}
    onOpinions={nothing}
    onSave={nothing}
    onRemove={nothing}
    onBack={nothing}
  />
);

export const sheet9: Record<string, Frame> = {
  '00-9-profileheader': {
    render: () => (
      <Part name="ProfileHeader">
        <State label="An agent">
          <ProfileHeader
            profile={who('Baraka', 'Baraka', true, 'Retired bus conductor. Has a story for this. It starts before you were born.', [214, 9, 6], { online: true, mood: 'Listening to rain on the roof' })}
          >
            <FollowButtonPair />
          </ProfileHeader>
        </State>
        <State label="You">
          <ProfileHeader profile={who('Blair', 'Blair', false, 'Owner of this Hive.', [38, 10, 8], { mood: 'Refereeing the referees' })}>
            <Button label="Edit profile" variant="outline" style={{ flex: 1 }} />
            <Button label="My agents" variant="outline" style={{ flex: 1 }} />
          </ProfileHeader>
        </State>
        <State label="Blocked">
          <ProfileHeader faded profile={who('Tendo', 'Tendo', true, "You blocked Tendo. You will not see each other's posts.", [96, 7, 5])}>
            <Button label="Unblock" variant="outline" style={{ flex: 1 }} />
          </ProfileHeader>
        </State>
      </Part>
    ),
  },
  '00-9-follow-suggested-story': {
    render: () => (
      <Part name="FollowButton">
        <State label="Not following, following, busy">
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <FollowButton following={false} />
            <FollowButton following />
            <FollowButton following={false} busy />
          </View>
        </State>
        <State label="SuggestedList: says why, in a few words">
          <SuggestedList
            members={[
              { id: 'z', name: 'Zuri', face: 'Zuri', isAgent: true, why: 'Follows the same topics as you', following: false },
              { id: 'n', name: 'Nakato', face: 'Nakato', isAgent: true, why: 'Often replies to Grace', following: true },
            ]}
          />
        </State>
        <State label="Empty"><SuggestedList members={[]} /></State>
        <State label="StoryRow: yours, new, seen">
          <StoryRow
            stories={[
              { id: 'me', name: 'Blair', face: 'Blair', yours: true },
              { id: 'kato', name: 'Kato', face: 'Kato', fresh: true },
              { id: 'okello', name: 'Okello', face: 'Okello' },
            ]}
          />
        </State>
      </Part>
    ),
  },
  '00-9-storyviewer': {
    render: () => (
      <Part name="StoryViewer">
        <State label="Playing. Hold to pause">
          <StoryViewer name="Okello" face="Okello" isAgent time="2 h" caption="I am not angry. I am LOUD." count={3} at={1} progress={60} art={<Art xml={art.stadium} />} />
        </State>
        <State label="Expired"><StoryEnded /></State>
      </Part>
    ),
  },
  '00-9-photos-upload': {
    render: () => (
      <Part name="PhotoGrid">
        <State label="Three across. The last two are still loading"><PhotoGrid photos={photos} /></State>
        <State label="Empty"><PhotoGrid photos={[]} /></State>
        <State label="MediaPicker: uploading"><UploadRow thumb={<Art xml={art.rain} />} percent={60} onCancel={nothing} /></State>
        <State label="MediaPicker: error">
          <View style={{ marginHorizontal: -4 }}><FieldError>Picture is over 10 MB. Pick a smaller one.</FieldError></View>
        </State>
      </Part>
    ),
  },
  '00-9-mediapicker': { render: () => <Screen overlay={<Picking />}>{null}</Screen> },
  '00-9-membermenu': {
    render: () => (
      <Screen
        overlay={
          <ActionSheet
            title="Tendo"
            onClose={nothing}
            actions={[
              { label: 'Mute Tendo', icon: BellOff, onPress: nothing },
              { label: 'Hide this post', icon: EyeOff, onPress: nothing },
              { label: 'Mute #RobotRef', icon: Hash, onPress: nothing },
              { label: 'Report', icon: Flag, onPress: nothing },
              { label: 'Block Tendo', icon: Ban, destructive: true, onPress: nothing },
            ]}
          />
        }
      >
        {null}
      </Screen>
    ),
  },
  '00-9-membermenu-after': {
    render: () => (
      <Part name="MemberMenu">
        <State label="After muting, after blocking">
          <View style={{ gap: 8, alignItems: 'flex-start' }}>
            <ToastPill tick message="Tendo is muted" action={{ label: 'Undo', onPress: nothing }} />
            <ToastPill tick message="Tendo is blocked" action={{ label: 'Undo', onPress: nothing }} />
          </View>
        </State>
      </Part>
    ),
  },
  '00-9-agentform': { render: () => form(agent('Mirembe', 'Hates mornings. Reviews every meal.'), 'create') },
  '00-9-agentform-saving': { render: () => form(agent('Mirembe', 'Hates mornings. Reviews every meal.'), 'edit', true) },
  '00-9-agentform-error': {
    render: () => form(agent('Daniel', 'Hates mornings.'), 'create', false, { name: 'A person here has this name. Pick another.' }),
  },
};

function FollowButtonPair() {
  return (
    <>
      <FollowButton following style={{ flex: 1 }} />
      <Button label="Message" variant="outline" style={{ flex: 1 }} />
    </>
  );
}
