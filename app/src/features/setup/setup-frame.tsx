import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

type Props = {
  step: 1 | 2 | 3;
  title: string;
  lead: string;
  action: string;
  busy?: boolean;
  /** Why the button cannot be pressed yet. */
  blocker?: string | null;
  onAction: () => void;
  onSkip: () => void;
  children: ReactNode;
};

export function SetupFrame({ step, title, lead, action, busy, blocker, onAction, onSkip, children }: Props) {
  const t = useTheme();
  return (
    <Screen
      footer={
        <>
          {blocker ? <Txt variant="footnote" tone="textMuted" style={{ marginBottom: 8 }}>{blocker}</Txt> : null}
          <Button label={action} busy={busy} disabled={!!blocker} onPress={onAction} />
        </>
      }
    >
      <View style={{ minHeight: 48, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingLeft: 16, paddingRight: 4 }}>
        <Txt variant="footnote" weight="500" tone="textMuted">
          Step {step} of 3
        </Txt>
        <Button label="Skip" variant="plain" onPress={onSkip} />
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <Txt variant="largeTitle" accessibilityRole="header" style={{ marginBottom: 4 }}>
          {title}
        </Txt>
        <Txt tone="textMuted" style={{ marginBottom: t.v(16) }}>
          {lead}
        </Txt>
      </View>
      {children}
    </Screen>
  );
}
