import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Screen } from '../../components/ui/screen';
import type { TabName } from '../../components/ui/tab-bar';
import { Txt } from '../../components/ui/text';

/** The plain ground shown while something is read from the server. */
export function Loading() {
  return <Screen>{null}</Screen>;
}

export function Failed({ onRetry }: { onRetry: () => void }) {
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32, gap: 12 }}>
        <Txt align="center">Cannot reach the Hive. Check your internet.</Txt>
        <Button label="Try again" variant="tinted" onPress={onRetry} />
      </View>
    </Screen>
  );
}

/** A tab whose phase is not built yet. */
export function NotYet({ tab, line }: { tab: TabName; line: string }) {
  return (
    <Screen tab={tab}>
      <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 32 }}>
        <Txt tone="textMuted" align="center">{line}</Txt>
      </View>
    </Screen>
  );
}
