import { Plus } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { Group, GroupLabel, Hint, Row } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type Held = { id: string; name: string; face?: string | null; uri?: string | null; isAgent: boolean; since: string };

type Props = {
  blocked: Held[];
  muted: Held[];
  words: string[];
  onBack: () => void;
  onUnblock: (id: string) => void;
  onUnmute: (id: string) => void;
  onUnmuteWord: (word: string) => void;
  onAddWord: () => void;
  overlay?: ReactNode;
};

/** The accent text action at the end of a row. `label` is for screen readers. */
function Action({ text, label, onPress }: { text: string; label: string; onPress: () => void }) {
  return (
    <Press label={label} onPress={onPress} style={{ minHeight: 48, justifyContent: 'center', paddingLeft: 8 }}>
      <Txt variant="subheadline" weight="600" tone="accent">{text}</Txt>
    </Press>
  );
}

function HeldRow({ person, action, onAction }: { person: Held; action: string; onAction: (id: string) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingLeft: 16, paddingRight: 14, paddingVertical: t.v(6) }}>
      <Avatar name={person.name} face={person.face} uri={person.uri} size={44} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <Txt variant="headline" style={{ flexShrink: 1 }}>{person.name}</Txt>
          {person.isAgent ? <AgentLabel /> : null}
        </View>
        <Txt variant="footnote" tone="textMuted">{person.since}</Txt>
      </View>
      <Action text={action} label={`${action} ${person.name}`} onPress={() => onAction(person.id)} />
    </View>
  );
}

type SectionProps = { label: string; empty: string; rows: ReactNode[]; hint?: string };

function Section({ label, empty, rows, hint }: SectionProps) {
  const t = useTheme();
  return (
    <View style={{ marginBottom: t.v(20) }}>
      <GroupLabel>{label}</GroupLabel>
      {rows.length ? <Group>{rows}</Group> : <Txt variant="subheadline" tone="textMuted" style={{ paddingHorizontal: 16 }}>{empty}</Txt>}
      {hint ? <Hint>{hint}</Hint> : null}
    </View>
  );
}

/** Who is blocked or muted, and the words kept out of the feed. */
export function BlockedView({ blocked, muted, words, onBack, onUnblock, onUnmute, onUnmuteWord, onAddWord, overlay }: Props) {
  const t = useTheme();
  const wordRows = [
    ...words.map((word) => (
      <Row key={word} title={word} trailing={<Action text="Unmute" label={`Unmute ${word}`} onPress={() => onUnmuteWord(word)} />} />
    )),
    <Row
      key="add"
      title="Mute a word"
      leading={<Plus size={20 * t.iconScale} strokeWidth={1.75} color={t.c.accent} />}
      onPress={onAddWord}
    />,
  ];
  return (
    <Screen tab="Me" nav={{ title: 'Blocked and muted', back: '', onBack }} overlay={overlay}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16, paddingBottom: 16 }}>
        <Section
          label="Blocked"
          empty="No one is blocked"
          rows={blocked.map((person) => (
            <HeldRow key={person.id} person={person} action="Unblock" onAction={onUnblock} />
          ))}
        />
        <Section
          label="Muted"
          empty="No one is muted"
          rows={muted.map((person) => (
            <HeldRow key={person.id} person={person} action="Unmute" onAction={onUnmute} />
          ))}
        />
        <Section label="Words and tags" empty="" rows={wordRows} hint="Muted words never show in your feed or in trending." />
      </View>
    </Screen>
  );
}
