import { Flag, Share, UserPlus } from 'lucide-react-native';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { Group, GroupLabel, Row } from '../../components/ui/group';
import { IconButton } from '../../components/ui/icon-button';
import { Screen } from '../../components/ui/screen';
import { Toast } from '../../components/ui/toast';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { InviteSheet } from './invite-sheet';

export type PersonRow = { id: string; name: string; face?: string | null; uri?: string | null; sub: string; you: boolean };
export type CodeRow = { code: string; sub: string; unused: boolean };

type Props = {
  people: PersonRow[];
  codes: CodeRow[];
  reports?: string | null;
  busy?: boolean;
  /** The code just made, shown in the invite sheet. */
  invite?: { code: string; ends: string } | null;
  toast?: string | null;
  onToastDone: () => void;
  onBack: () => void;
  onPerson: (id: string) => void;
  onInvite: () => void;
  onShare: (code: string) => void;
  onCopy: (code: string) => void;
  onCloseInvite: () => void;
  onReports: () => void;
};

function CodeList({ codes, onShare }: { codes: CodeRow[]; onShare: (code: string) => void }) {
  const t = useTheme();
  if (!codes.length) return <Txt variant="subheadline" tone="textMuted" style={{ paddingHorizontal: 16 }}>No one invited yet</Txt>;
  return (
    <Group>
      {codes.map((code) => (
        <View
          key={code.code}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: t.v(8), paddingLeft: 16, paddingRight: 6, minHeight: 62 }}
        >
          <View style={{ flex: 1 }}>
            <Txt variant="headline">{code.code}</Txt>
            <Txt variant="footnote" tone="textMuted">{code.sub}</Txt>
          </View>
          {code.unused ? <IconButton icon={Share} label={`Share code ${code.code}`} onPress={() => onShare(code.code)} size={20} /> : null}
        </View>
      ))}
    </Group>
  );
}

export function PeopleView(props: Props) {
  const t = useTheme();
  const { people, codes, invite } = props;
  return (
    <Screen
      tab="Me"
      nav={{ title: 'People', back: 'Settings', onBack: props.onBack }}
      overlay={
        <>
          {invite ? (
            <InviteSheet
              code={invite.code}
              ends={invite.ends}
              onShare={() => props.onShare(invite.code)}
              onCopy={() => props.onCopy(invite.code)}
              onClose={props.onCloseInvite}
            />
          ) : null}
          {props.toast ? <Toast message={props.toast} onDone={props.onToastDone} /> : null}
        </>
      }
    >
      <View style={{ paddingTop: t.v(16), paddingHorizontal: 16, paddingBottom: 16 }}>
        <GroupLabel>{people.length === 1 ? '1 person' : `${people.length} people`}</GroupLabel>
        <Group>
          {people.map((person) => (
            <Row
              key={person.id}
              title={person.name}
              titleWeight="600"
              sub={person.sub}
              minHeight={64}
              leading={<Avatar name={person.name} face={person.face} uri={person.uri} size={44} />}
              value={person.you ? 'You' : undefined}
              valueSize="subheadline"
              chevron
              onPress={() => props.onPerson(person.id)}
            />
          ))}
        </Group>
        <View style={{ height: t.v(16) }} />
        <GroupLabel>Invite codes</GroupLabel>
        <CodeList codes={codes} onShare={props.onShare} />
        {props.reports ? (
          <>
            <View style={{ height: t.v(16) }} />
            <Group>
              <Row
                title="Reports"
                value={props.reports}
                valueTone="warning"
                minHeight={56}
                chevron
                leading={<Flag size={20 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />}
                onPress={props.onReports}
              />
            </Group>
          </>
        ) : null}
        <View style={{ height: t.v(16) }} />
        <Button label="Invite someone" icon={UserPlus} busy={props.busy} onPress={props.onInvite} />
      </View>
    </Screen>
  );
}
