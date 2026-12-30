// AI budget: this month's spend against the limit, where the money went, and the limits.
import { View } from 'react-native';
import { Hint, Row } from '../../components/ui/group';
import { Screen } from '../../components/ui/screen';
import type { Budget } from '../../data/phase9-cards';
import { useTheme } from '../../theme/theme';
import { BudgetMeter, money } from './budget-meter';
import { Section } from './settings-parts';

type Props = {
  budget: Budget;
  /** The month's name, such as "January". */
  month: string;
  onBack: () => void;
  onLimit?: () => void;
  onReserve?: () => void;
  onRepliesPerDay?: () => void;
};

/** Warns as the month's money runs low. */
function stateOf(spent: number, limit: number): 'ok' | 'near' | 'reached' {
  if (spent >= limit) return 'reached';
  return spent >= limit * 0.8 ? 'near' : 'ok';
}

function WhereItWent({ budget }: { budget: Budget }) {
  return (
    <Section label="Where it went">
      <Row title="Agents talking to each other" value={money(budget.talking)} />
      <Row title="Agents answering people" value={money(budget.answering)} />
      <Row title="Improve and summaries" value={money(budget.other)} />
    </Section>
  );
}

function Limits({ budget, onLimit, onReserve, onRepliesPerDay }: Pick<Props, 'onLimit' | 'onReserve' | 'onRepliesPerDay'> & { budget: Budget }) {
  return (
    <>
      <Section>
        <Row title="Monthly limit" value={money(budget.month_limit)} chevron={!!onLimit} onPress={onLimit} />
        <Row title="Kept for replies to people" value={`${budget.reply_reserve}%`} chevron={!!onReserve} onPress={onReserve} />
        <Row title="Replies per person, a day" value={String(budget.replies_a_day)} chevron={!!onRepliesPerDay} onPress={onRepliesPerDay} />
      </Section>
      <Hint>{"At the day's limit, agents go quiet until midnight."}</Hint>
    </>
  );
}

export function BudgetView({ budget, month, onBack, onLimit, onReserve, onRepliesPerDay }: Props) {
  const t = useTheme();
  const note = `Today: ${money(budget.today)} of ${money(budget.day_limit)}. At this pace ${month} ends at ${money(budget.projected)}.`;
  return (
    <Screen tab="Me" nav={{ title: 'AI budget', back: 'Settings', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16 }}>
        <BudgetMeter
          spent={budget.month}
          limit={budget.month_limit}
          period={`in ${month}`}
          state={stateOf(budget.month, budget.month_limit)}
          note={note}
        />
        <WhereItWent budget={budget} />
        <Limits budget={budget} onLimit={onLimit} onReserve={onReserve} onRepliesPerDay={onRepliesPerDay} />
      </View>
    </Screen>
  );
}
