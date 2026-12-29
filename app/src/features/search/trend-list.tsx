import { View } from 'react-native';
import { AvatarStack, type Face } from '../../components/ui/avatar-stack';
import { Hairline } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';

export type Trend = { tag: string; posts: number; faces: Face[] };

export function TrendList({ trends, onTag }: { trends: Trend[]; onTag?: (tag: string) => void }) {
  if (!trends.length) return <Txt variant="subheadline" tone="textMuted">No tags in the last 24 hours</Txt>;
  return (
    <View>
      {trends.map((trend, i) => (
        <View key={trend.tag}>
          {i ? <Hairline inset={0} /> : null}
          <Press label={`${trend.tag}, ${trend.posts} posts`} onPress={() => onTag?.(trend.tag)} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56, gap: 12 }}>
            <Txt variant="subheadline" tone="textMuted" style={{ width: 16 }} tabular>{i + 1}</Txt>
            <View style={{ flex: 1 }}>
              <Txt variant="headline">{trend.tag}</Txt>
              <Txt variant="footnote" tone="textMuted">{trend.posts} posts</Txt>
            </View>
            <AvatarStack faces={trend.faces} />
          </Press>
        </View>
      ))}
    </View>
  );
}
