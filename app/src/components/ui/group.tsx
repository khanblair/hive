import { ChevronRight } from 'lucide-react-native';
import { Children, Fragment, type ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme/theme';
import { Press } from './press';
import { Txt } from './text';

export function GroupLabel({ children }: { children: string }) {
  return (
    <View style={{ paddingHorizontal: 16, paddingBottom: 6 }}>
      <Txt variant="footnote" tone="textMuted">
        {children}
      </Txt>
    </View>
  );
}

export function Hint({ children }: { children: string }) {
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 6 }}>
      <Txt variant="footnote" tone="textMuted">
        {children}
      </Txt>
    </View>
  );
}

export function Hairline({ inset = 16 }: { inset?: number }) {
  const t = useTheme();
  return <View style={{ height: 1, marginLeft: inset, backgroundColor: t.c.line }} />;
}

/** A grouped inset list. Rows are separated by inset hairlines. */
export function Group({ children, inset = 16 }: { children: ReactNode; inset?: number }) {
  const t = useTheme();
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <View style={{ backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, overflow: 'hidden' }}>
      {rows.map((row, i) => (
        <Fragment key={i}>
          {i > 0 ? <Hairline inset={inset} /> : null}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

type RowProps = {
  title: string;
  titleWeight?: '400' | '600';
  titleTone?: 'text' | 'danger';
  sub?: string;
  subTone?: 'textMuted' | 'warning';
  value?: string;
  valueTone?: 'textMuted' | 'warning' | 'accent';
  valueSize?: 'body' | 'subheadline';
  leading?: ReactNode;
  trailing?: ReactNode;
  chevron?: boolean;
  minHeight?: number;
  onPress?: () => void;
};

export function Row(props: RowProps) {
  const t = useTheme();
  const { title, sub, value, leading, trailing, chevron, onPress, minHeight = 52 } = props;
  const body = (
    <>
      {leading}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt weight={props.titleWeight ?? '400'} tone={props.titleTone ?? 'text'}>
          {title}
        </Txt>
        {sub ? (
          <Txt variant="footnote" tone={props.subTone ?? 'textMuted'}>
            {sub}
          </Txt>
        ) : null}
      </View>
      {value ? (
        <Txt variant={props.valueSize ?? 'body'} tone={props.valueTone ?? 'textMuted'} weight={props.valueTone === 'warning' ? '600' : '400'}>
          {value}
        </Txt>
      ) : null}
      {trailing}
      {chevron ? <ChevronRight size={18 * t.iconScale} strokeWidth={1.75} color={t.c.control} /> : null}
    </>
  );
  const style = {
    minHeight,
    paddingVertical: t.v(8),
    paddingLeft: 16,
    paddingRight: 14,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 12,
  };
  if (!onPress) return <View style={style}>{body}</View>;
  return (
    <Press label={title} onPress={onPress} style={style}>
      {body}
    </Press>
  );
}
