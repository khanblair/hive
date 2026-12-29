import { Heart, MessageCircle, Repeat2, Share, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type Counts = {
  replies: number;
  reposts: number;
  likes: number;
  liked?: boolean;
  reposted?: boolean;
  /** The reaction you picked, shown in place of the heart. */
  reaction?: string;
};

type ActionProps = { icon?: LucideIcon; emoji?: string; count?: number; label: string; on?: boolean; filled?: boolean; end?: boolean };

function Action({ icon: Icon, emoji, count, label, on, filled, end }: ActionProps) {
  const t = useTheme();
  const color = on ? t.c.accent : t.c.textMuted;
  return (
    <Press
      label={label}
      accessibilityState={{ selected: !!on }}
      style={{ minWidth: 48, height: 48, flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: end ? 'flex-end' : 'flex-start' }}
    >
      {emoji ? (
        <Txt size={17} line={20}>{emoji}</Txt>
      ) : Icon ? (
        <Icon size={20 * t.textSize} strokeWidth={1.75} color={color} fill={filled ? color : 'none'} />
      ) : null}
      {count ? (
        <Txt variant="caption" weight={on ? '600' : '500'} color={color} tabular>{count}</Txt>
      ) : null}
    </Press>
  );
}

export function ActionBar({ replies, reposts, likes, liked, reposted, reaction }: Counts) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: -4, marginBottom: -10, marginLeft: -2 }}>
      <Action icon={MessageCircle} count={replies} label={`Reply, ${replies} replies`} />
      <Action icon={Repeat2} count={reposts} on={reposted} label={`Repost, ${reposts} reposts`} />
      <Action icon={Heart} emoji={reaction} count={likes} on={liked || !!reaction} filled={liked} label={`Like, ${likes} likes`} />
      <Action icon={Share} label="Share" end />
    </View>
  );
}
