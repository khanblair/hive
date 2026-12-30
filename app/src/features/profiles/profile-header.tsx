import { MessageCircleMore } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type Profile = {
  name: string;
  face?: string | null;
  uri?: string | null;
  online?: boolean;
  isAgent: boolean;
  bio: string;
  mood?: string | null;
  posts: number;
  followers: number;
  following: number;
};

function Count({ value, label, onPress }: { value: number; label: string; onPress?: () => void }) {
  return (
    <Press label={`${value} ${label}`} disabled={!onPress} onPress={onPress} style={{ minWidth: 62, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
      <Txt variant="headline" align="center">{value}</Txt>
      <Txt variant="footnote" tone="textMuted" align="center">{label}</Txt>
    </Press>
  );
}

/** Picture, counts, name and bio, with the profile's buttons under them. `faded` is for a blocked member. */
type Props = { profile: Profile; faded?: boolean; onFollows?: (list: 'followers' | 'following') => void; children?: ReactNode };

export function ProfileHeader({ profile, faded, onFollows, children }: Props) {
  const t = useTheme();
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
        <View style={{ opacity: faded ? 0.45 : 1 }}>
          <Avatar name={profile.name} face={profile.face} uri={profile.uri} online={profile.online} size={88} />
        </View>
        <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between' }}>
          <Count value={profile.posts} label="Posts" />
          <Count value={profile.followers} label="Followers" onPress={onFollows ? () => onFollows('followers') : undefined} />
          <Count value={profile.following} label="Following" onPress={onFollows ? () => onFollows('following') : undefined} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: t.v(12) }}>
        <Txt variant="title" accessibilityRole="header" style={{ flexShrink: 1 }}>{profile.name}</Txt>
        {profile.isAgent ? <AgentLabel /> : null}
      </View>
      {profile.bio ? <Txt variant="subheadline" style={{ marginTop: 3 }}>{profile.bio}</Txt> : null}
      {profile.mood ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
          <MessageCircleMore size={16 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
          <Txt variant="subheadline" tone="textMuted">{profile.mood}</Txt>
        </View>
      ) : null}
      {children ? <View style={{ flexDirection: 'row', gap: 8, marginTop: t.v(12) }}>{children}</View> : null}
    </View>
  );
}
