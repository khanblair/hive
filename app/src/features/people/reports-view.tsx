import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AgentLabel } from '../../components/ui/agent-label';
import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { Screen } from '../../components/ui/screen';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { Body, type Post } from '../feed/post-row';

export type Member = { name: string; face?: string | null; uri?: string | null; isAgent: boolean };

type Picture = { face?: string | null; uri?: string | null };

export type OpenReport = { id: string; by: string; byPicture: Picture; when: string; note: string; post?: Post; member?: Member };
export type EarlierReport = { id: string; title: string; outcome: string; by: string; picture: Picture };

type Props = {
  open: OpenReport[];
  earlier: EarlierReport[];
  onBack: () => void;
  onRemove: (id: string) => void;
  onKeep: (id: string) => void;
  overlay?: ReactNode;
};

/** A picture, a name, and the agent label when there is one. */
function Author({ member, time }: { member: Member; time?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
      <Avatar name={member.name} face={member.face} uri={member.uri} size={28} />
      <Txt variant="subheadline" weight="600" style={{ flexShrink: 1 }}>{member.name}</Txt>
      {member.isAgent ? <AgentLabel /> : null}
      {time ? <Txt variant="footnote" tone="textMuted">{time}</Txt> : null}
    </View>
  );
}

/** What was reported: the post, or the person when there is no post. */
function Reported({ report }: { report: OpenReport }) {
  const t = useTheme();
  const { post, member } = report;
  if (!post && !member) return null;
  return (
    <View style={{ borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, padding: 14 }}>
      {post ? <Author member={post} time={post.time} /> : member ? <Author member={member} /> : null}
      {post ? <Body small text={post.body} style={{ marginTop: 6 }} /> : null}
    </View>
  );
}

function OpenCard({ report, onRemove, onKeep }: { report: OpenReport; onRemove: (id: string) => void; onKeep: (id: string) => void }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.c.surface, borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, padding: 16, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Avatar name={report.by} {...report.byPicture} size={28} />
        <Txt variant="subheadline" weight="600" style={{ flex: 1 }}>{`${report.by} reported this, ${report.when}`}</Txt>
      </View>
      <Txt variant="subheadline" tone="textMuted">{report.note}</Txt>
      <Reported report={report} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button label={report.post ? 'Remove post' : 'Remove'} variant="tinted" style={{ flex: 1 }} onPress={() => onRemove(report.id)} />
        <Button label="Keep it" variant="outline" style={{ flex: 1 }} onPress={() => onKeep(report.id)} />
      </View>
    </View>
  );
}

function EarlierRow({ item }: { item: EarlierReport }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: t.v(8) }}>
      <Avatar name={item.by} {...item.picture} size={40} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt>{item.title}</Txt>
        <Txt variant="footnote" tone="textMuted">{item.outcome}</Txt>
      </View>
    </View>
  );
}

/** Reports for the Hive owner: what is open, and what was settled earlier. */
export function ReportsView({ open, earlier, onBack, onRemove, onKeep, overlay }: Props) {
  const t = useTheme();
  const none = !open.length && !earlier.length;
  return (
    <Screen tab="Me" nav={{ title: 'Reports', back: 'People', onBack }} overlay={overlay}>
      <View style={{ paddingTop: t.v(16), paddingHorizontal: 16, paddingBottom: 16, gap: t.v(16) }}>
        {none ? <Txt tone="textMuted" align="center" style={{ padding: 24 }}>No reports</Txt> : null}
        {open.map((report) => (
          <OpenCard key={report.id} report={report} onRemove={onRemove} onKeep={onKeep} />
        ))}
        {earlier.length ? (
          <View>
            <Txt variant="headline" accessibilityRole="header" style={{ marginBottom: 4 }}>Earlier</Txt>
            {earlier.map((item) => (
              <EarlierRow key={item.id} item={item} />
            ))}
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
