import { CircleX, Search } from 'lucide-react-native';
import { TextInput, View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { type } from '../../theme/scale';
import { useTheme } from '../../theme/theme';

type Props = { value: string; onChange: (value: string) => void; noMatch?: boolean; placeholder?: string };

export function SearchBar({ value, onChange, noMatch, placeholder = 'Search' }: Props) {
  const t = useTheme();
  return (
    <View>
      <View style={{ minHeight: 48, borderRadius: t.corner.input, backgroundColor: t.c.tile, borderWidth: 1, borderColor: t.c.line, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11 }}>
        <Search size={18 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
        <TextInput
          accessibilityLabel={placeholder}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={t.c.textMuted}
          cursorColor={t.c.accent}
          style={{ flex: 1, ...t.face('400'), fontSize: type.body.size * t.textSize, color: t.c.text, padding: 0, includeFontPadding: false }}
        />
        {value ? (
          <Press label="Clear search" hitSlop={14} onPress={() => onChange('')}>
            <CircleX size={18 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
          </Press>
        ) : null}
      </View>
      {noMatch ? (
        <Txt variant="subheadline" tone="textMuted" style={{ paddingTop: 10, paddingHorizontal: 12 }}>{`No matches for "${value}"`}</Txt>
      ) : null}
    </View>
  );
}
