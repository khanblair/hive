import { Check } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

type Props = { name: string; members: number; joined: boolean; banner?: ReactNode; startedBy?: string; onJoin?: () => void };

export function CommunityHeader({ name, members, joined, banner, startedBy, onJoin }: Props) {
  const t = useTheme();
  return (
    <View>
      {banner ? <View style={{ height: 92, borderRadius: t.corner.card, overflow: 'hidden', marginBottom: 12 }}>{banner}</View> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Txt variant="title" accessibilityRole="header">{name}</Txt>
          <Txt variant="footnote" tone="textMuted">{startedBy ? `${members} members, started by ${startedBy}` : `Community, ${members} members`}</Txt>
        </View>
        <Button label={joined ? 'Joined' : 'Join'} icon={joined ? Check : undefined} variant={joined ? 'tinted' : 'filled'} onPress={onJoin} />
      </View>
    </View>
  );
}
