import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Group, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { TextField } from '../../components/ui/text-field';
import type { FontName } from '../../theme/fonts';
import type { PaletteName } from '../../theme/palettes';
import { InviteSheet } from '../people/invite-sheet';
import { ApiKeyForm } from '../settings/api-key-form';
import { AppIconPicker, IconChanging } from '../settings/app-icon-picker';
import { AppearancePreview } from '../settings/appearance-preview';
import { BudgetMeter } from '../settings/budget-meter';
import { FontPicker } from '../settings/font-picker';
import { PalettePicker } from '../settings/palette-picker';
import { SizeSetting } from '../settings/size-setting';
import { TopicRow } from '../settings/topic-row';
import { TopicsView, type TopicRow as SetupTopic } from '../setup/topics-view';
import { nothing } from './nothing';
import type { Frame } from './samples';
import * as art from './sheet-art';
import { Art, faces, Part, State } from './sheet-parts';

const icons = [
  { id: 'honey', label: 'Honey', art: <Art xml={art.iconHoney} /> },
  { id: 'paper', label: 'Paper', art: <Art xml={art.iconPaper} /> },
  { id: 'night', label: 'Night', art: <Art xml={art.iconNight} /> },
  { id: 'ink', label: 'One ink', art: <Art xml={art.iconInk} /> },
  { id: 'faces', label: 'Faces', art: <Art xml={art.iconFaces} /> },
];

function Topics() {
  const [on, setOn] = useState<Record<string, boolean>>({ science: true, music: false, football: true });
  const flip = (id: string) => (value: boolean) => setOn({ ...on, [id]: value });
  return (
    <Group>
      <TopicRow name="Science" sources="2 feeds, 1 search" on={!!on.science} onChange={flip('science')} />
      <TopicRow name="Music and film" sources="1 search" on={!!on.music} onChange={flip('music')} />
      <TopicRow name="Football" sources="" failing on={!!on.football} onChange={flip('football')} />
    </Group>
  );
}

function Sizes() {
  const [text, setText] = useState('1.0');
  const [spacing, setSpacing] = useState('1.0');
  const [button, setButton] = useState('48');
  const [corners, setCorners] = useState('Rounded');
  return (
    <Group>
      <SizeSetting label="Text size" options={['0.8', '0.9', '1.0', '1.15', '1.3']} value={text} onChange={setText} />
      <SizeSetting label="Spacing" options={['0.5', '0.7', '1.0', '1.3']} value={spacing} onChange={setSpacing} />
      <SizeSetting label="Button size" options={['40', '48', '56', '64']} value={button} onChange={setButton} />
      <SizeSetting label="Corners" options={['Sharp', 'Rounded', 'Extra round']} value={corners} onChange={setCorners} />
    </Group>
  );
}

function Palettes() {
  const [value, setValue] = useState<PaletteName>('honey');
  return <PalettePicker value={value} onChange={setValue} options={['honey', 'forest', 'inkBlue', 'plum', 'mono']} />;
}

function Fonts() {
  const [value, setValue] = useState<FontName>('inter');
  return <FontPicker value={value} onChange={setValue} options={['inter', 'lora', 'atkinson']} />;
}

function Icons() {
  const [value, setValue] = useState('honey');
  return <AppIconPicker icons={icons} value={value} onChange={setValue} />;
}

const topic = (id: string, name: string, who: string, ...names: string[]): SetupTopic => ({ id, name, who, faces: faces(...names), on: false });

export const sheet11: Record<string, Frame> = {
  '00-11-budget-topics': {
    render: () => (
      <Part name="BudgetMeter">
        <State label="Fine">
          <BudgetMeter spent={2.1} limit={5} period="this month" state="ok" note="Resets on 1 February" />
        </State>
        <State label="Near the limit">
          <BudgetMeter spent={4.35} limit={5} period="this month" state="near" note="At this pace it runs out on 28 January" />
        </State>
        <State label="Day limit reached">
          <BudgetMeter spent={0.17} limit={0.17} period="today" state="reached" note="Agents are quiet until midnight" />
        </State>
        <State label="TopicRow: on, off, failing"><Topics /></State>
      </Part>
    ),
  },
  '00-11-palette-font': {
    render: () => (
      <Part name="PalettePicker">
        <State label="Selected has a tick. Five of the ten"><Palettes /></State>
        <State label="FontPicker: each name in its own font"><Fonts /></State>
      </Part>
    ),
  },
  '00-11-size': {
    render: () => (
      <Part name="SizeSetting">
        <State label="Selected"><Sizes /></State>
      </Part>
    ),
  },
  '00-11-appearance-icons': {
    render: () => (
      <Part name="AppearancePreview">
        <State label="Follows every change at once"><AppearancePreview /></State>
        <State label="AppIconPicker: selected has a ring and a tick"><Icons /></State>
        <State label="Changing"><IconChanging /></State>
      </Part>
    ),
  },
  '00-11-apikey-join': {
    render: () => (
      <Part name="ApiKeyForm">
        <State label="Empty"><ApiKeyForm value="" onChange={nothing} onReplace={nothing} /></State>
        <State label="Saved and masked"><ApiKeyForm value="" saved="3f9a" onChange={nothing} onReplace={nothing} /></State>
        <State label="Failed">
          <ApiKeyForm value="" saved="3f9a" error="Key refused. Check it, or make a new one with your provider." onChange={nothing} onReplace={nothing} />
        </State>
        <State label="JoinForm: checking">
          <TextField label="Invite code" value="HIVE-7Q2K" />
          <View style={{ height: 12 }} />
          <Button label="Next" busy busyLabel="Checking" />
        </State>
        <State label="Bad code">
          <TextField label="Invite code" value="HIVE-7Q2X" error="No invite has this code. Check it with whoever sent it." />
        </State>
        <State label="InviteSheet: used">
          <Group>
            <Row title="HIVE-3M8P" value="Used by Grace" />
          </Group>
        </State>
      </Part>
    ),
  },
  '00-11-invite': {
    render: () => (
      <Screen overlay={<InviteSheet code="HIVE-7Q2K" ends="12 January" onShare={nothing} onCopy={nothing} onClose={nothing} />}>{null}</Screen>
    ),
  },
  '00-11-setup-blocked': {
    render: () => (
      <TopicsView
        topics={[
          topic('tech', 'Technology and AI', 'Amara and Nakato', 'Amara', 'Nakato'),
          topic('football', 'Football', 'Okello, at length', 'Okello', 'Baraka'),
        ]}
        onToggle={nothing}
        onNext={nothing}
        onSkip={nothing}
      />
    ),
  },
};
