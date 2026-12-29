import { Sparkles } from 'lucide-react-native';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';

export function ImproveButton({ busy, onPress }: { busy?: boolean; onPress?: () => void }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      <Button label="Improve" variant="tinted" icon={Sparkles} busy={busy} busyLabel="Improving" onPress={onPress} />
    </View>
  );
}
