import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

/** One component of a design sheet, with each of its states under the sheet's own label. */
export function Part({ name, children }: { name: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <Screen>
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24 }}>
        <Txt variant="headline" style={{ paddingBottom: 6, borderBottomWidth: 1, borderColor: t.c.control }}>{name}</Txt>
        {children}
      </View>
    </Screen>
  );
}

export function State({ label, bleed, children }: { label: string; bleed?: boolean; children: ReactNode }) {
  const t = useTheme();
  return (
    <View>
      <Txt variant="footnote" tone="textMuted" style={{ marginTop: 12, marginBottom: 6 }}>{label}</Txt>
      <View style={bleed ? { marginHorizontal: -16, borderTopWidth: 1, borderColor: t.c.line } : undefined}>{children}</View>
    </View>
  );
}

export const Art = ({ xml }: { xml: string }) => <SvgXml xml={xml} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />;

export const faces = (...names: string[]) => names.map((name) => ({ name, face: name }));
