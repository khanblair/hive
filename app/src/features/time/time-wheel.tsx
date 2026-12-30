// Hours and minutes on two wheels, five minutes a step.
import { useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

const row = 40;
const two = (n: number) => String(n).padStart(2, '0');
const hours = Array.from({ length: 24 }, (_, i) => two(i));
const minutes = Array.from({ length: 12 }, (_, i) => two(i * 5));

type ColumnProps = { values: string[]; value: string; label: string; onPick: (value: string) => void };

/** The list is three times over, and stays on the middle one, so it goes round. */
function Column({ values, value, label, onPick }: ColumnProps) {
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const middle = values.length + Math.max(0, values.indexOf(value));
  const go = (index: number, animated: boolean) => list.current?.scrollTo({ y: index * row, animated });
  const settle = (offset: number) => {
    const index = Math.round(offset / row);
    const picked = values[index % values.length] ?? value;
    go(values.length + (index % values.length), false);
    onPick(picked);
  };
  return (
    <ScrollView
      ref={list}
      accessibilityLabel={label}
      nestedScrollEnabled
      showsVerticalScrollIndicator={false}
      overScrollMode="never"
      snapToInterval={row}
      decelerationRate="fast"
      // Android ignores a starting offset until the list has its height.
      onContentSizeChange={() => go(middle, false)}
      onMomentumScrollEnd={({ nativeEvent }) => settle(nativeEvent.contentOffset.y)}
      contentContainerStyle={{ paddingVertical: row * 2 }}
      style={{ height: row * 5, flex: 1 }}
    >
      {[0, 1, 2].flatMap((turn) =>
        values.map((item) => (
          <Press
            key={`${turn}-${item}`}
            // Only the middle turn is read aloud.
            accessible={turn === 1}
            label={`${label} ${item}`}
            accessibilityState={{ selected: item === value }}
            onPress={() => {
              go(values.length + values.indexOf(item), true);
              onPick(item);
            }}
            style={{ height: row, alignItems: 'center', justifyContent: 'center' }}
          >
            <Txt variant="headline" weight={item === value ? '600' : '400'} tone={item === value ? 'text' : 'textMuted'} tabular>
              {item}
            </Txt>
          </Press>
        )),
      )}
    </ScrollView>
  );
}

/** `value` is "22:00". */
export function TimeWheel({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const t = useTheme();
  const [hour = '00', minute = '00'] = value.split(':');
  return (
    <View>
      <View
        pointerEvents="none"
        style={{ position: 'absolute', left: 0, right: 0, top: row * 2, height: row, borderRadius: t.corner.input, backgroundColor: t.c.tile }}
      />
      <View style={{ flexDirection: 'row' }}>
        <Column label="Hour" values={hours} value={hour} onPick={(next) => onChange(`${next}:${minute}`)} />
        <Column label="Minute" values={minutes} value={minute} onPick={(next) => onChange(`${hour}:${next}`)} />
      </View>
    </View>
  );
}
