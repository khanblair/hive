// AI model: the provider and model in use, and a test of the connection. The key never reaches the phone.
import { CircleAlert, CircleCheck, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Hint, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import type { AiTest } from '../../data/phase9-cards';
import { useTheme } from '../../theme/theme';
import { Section } from './settings-parts';

export type ModelInfo = { provider: string; model: string; keyEnds: string | null; readsPictures: boolean };

/** 'none' before any test, 'testing' while one runs, then the server's answer. */
export type TestState = 'none' | 'testing' | AiTest;

type Props = {
  info: ModelInfo;
  test: TestState;
  onBack: () => void;
  onTest: () => void;
  onProvider?: () => void;
  onModel?: () => void;
};

type ErrorCode = Extract<AiTest, { ok: false }>['error'];

const errors: Record<ErrorCode, { title: string; line: string }> = {
  key_refused: { title: 'Key refused', line: 'The provider does not know this key. Replace it on the server, then test again.' },
  no_credit: { title: 'No credit', line: 'The account has no money left. Add credit with the provider.' },
  no_network: { title: 'No connection', line: 'The server could not reach the provider. Try again soon.' },
  provider_down: { title: 'The provider is not answering', line: 'Try again later.' },
  key_missing: { title: 'No key', line: 'Add the key on the server, then test again.' },
};

/** Green with the time when the model answered; red with a title and a line when it did not. */
function Result({ test }: { test: AiTest }) {
  if (test.ok) {
    return <Outcome tone="success" icon={CircleCheck} line={`Connected in ${(test.ms / 1000).toFixed(1)} s. The model answered.`} />;
  }
  const { title, line } = errors[test.error];
  return <Outcome tone="danger" icon={CircleAlert} title={title} line={line} />;
}

type OutcomeProps = { tone: 'success' | 'danger'; icon: LucideIcon; title?: string; line: string };

function Outcome({ tone, icon: Icon, title, line }: OutcomeProps) {
  const t = useTheme();
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 12, marginTop: t.v(16) }}>
      <Icon size={24 * t.iconScale} strokeWidth={1.75} color={t.c[tone]} />
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        {title ? <Txt variant="headline" tone={tone}>{title}</Txt> : null}
        <Txt tone={title ? 'text' : tone}>{line}</Txt>
      </View>
    </View>
  );
}

export function ModelView({ info, test, onBack, onTest, onProvider, onModel }: Props) {
  const t = useTheme();
  return (
    <Screen tab="Me" nav={{ title: 'AI model', back: 'Settings', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16 }}>
        <Section>
          <Row title="Provider" value={info.provider} chevron={!!onProvider} onPress={onProvider} />
          <Row title="Model" value={info.model} chevron={!!onModel} onPress={onModel} />
          <Row title="Key" value={info.keyEnds ? `Ends in ${info.keyEnds}` : 'Not set'} />
          <Row title="Reads pictures" value={info.readsPictures ? 'Yes' : 'No'} />
        </Section>
        <Hint>The key stays on the server. It never reaches this phone.</Hint>
        <View style={{ marginTop: t.v(16) }}>
          <Button variant={test === 'none' ? 'filled' : 'tinted'} label="Test connection" busy={test === 'testing'} busyLabel="Testing" onPress={onTest} />
        </View>
        {test === 'none' || test === 'testing' ? null : <Result test={test} />}
      </View>
    </Screen>
  );
}
