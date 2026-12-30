// A group or channel: who is in it, and what you can do about it.
import { BellOff, LogOut, UserPlus } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Face } from '../../components/ui/avatar-stack';
import { Group, GroupLabel, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Switch } from '../../components/ui/switch';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { MemberList, type GroupMember } from '../communities/member-list';
import { FaceLine } from './chat-faces';

type Props = {
  title: string;
  name: string;
  sub: string;
  faces: Face[];
  members: GroupMember[];
  onMember: (id: string) => void;
  onBack: () => void;
  onAdd?: () => void;
  muted: boolean;
  onMuted: (muted: boolean) => void;
  onLeave?: () => void;
  leaveLabel: string;
  overlay?: ReactNode;
};

export function ChatInfoView(props: Props) {
  const t = useTheme();
  const { title, name, sub, faces, members, onMember, onBack, onAdd, muted, onMuted, onLeave, leaveLabel, overlay } = props;
  const icon = (Icon: typeof BellOff, color: string) => <Icon size={20 * t.iconScale} strokeWidth={1.75} color={color} />;
  return (
    <Screen nav={{ title, back: '', onBack }} overlay={overlay}>
      <View style={{ alignItems: 'center', paddingTop: 20, paddingHorizontal: 16 }}>
        <FaceLine faces={faces.slice(0, 4)} size={52} />
        <Txt variant="title" align="center" style={{ marginTop: 12 }}>{name}</Txt>
        <Txt variant="footnote" tone="textMuted" align="center">{sub}</Txt>
      </View>
      <View style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 16 }}>
        <GroupLabel>Members</GroupLabel>
        <MemberList members={members} onMember={onMember} />
        <View style={{ marginTop: 14 }}>
          <Group>
            {onAdd ? <Row title="Add someone" leading={icon(UserPlus, t.c.accent)} onPress={onAdd} /> : null}
            <Row title="Mute" leading={icon(BellOff, t.c.textMuted)} trailing={<Switch label="Mute" value={muted} onChange={onMuted} />} />
            {onLeave ? <Row title={leaveLabel} titleTone="danger" leading={icon(LogOut, t.c.danger)} onPress={onLeave} /> : null}
          </Group>
        </View>
      </View>
    </Screen>
  );
}
