import { Check } from 'lucide-react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { Button } from './button';

type Props = { following: boolean; busy?: boolean; plain?: boolean; slim?: boolean; onPress?: () => void; style?: StyleProp<ViewStyle> };

export function FollowButton({ following, busy, plain, slim, onPress, style }: Props) {
  const label = following ? 'Following' : 'Follow';
  return (
    <Button
      label={label}
      busy={busy}
      busyLabel={label}
      icon={following && !plain ? Check : undefined}
      variant={following ? 'tinted' : 'filled'}
      onPress={onPress}
      slim={slim}
      style={style}
    />
  );
}
