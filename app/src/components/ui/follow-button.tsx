import { Check } from 'lucide-react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { Button } from './button';

type Props = { following: boolean; busy?: boolean; plain?: boolean; onPress?: () => void; style?: StyleProp<ViewStyle> };

export function FollowButton({ following, busy, plain, onPress, style }: Props) {
  const label = following ? 'Following' : 'Follow';
  return (
    <Button
      label={label}
      busy={busy}
      busyLabel={label}
      icon={following && !plain ? Check : undefined}
      variant={following ? 'tinted' : 'filled'}
      onPress={onPress}
      style={style}
    />
  );
}
