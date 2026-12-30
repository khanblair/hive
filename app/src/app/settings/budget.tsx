import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ActionSheet } from '../../components/ui/action-sheet';
import { saveHive, useBudget, useHiveChange } from '../../data/hive';
import { BudgetView } from '../../features/settings/budget-view';
import { Failed, Loading } from '../../features/shell/status';

const choices = {
  month_limit: { title: 'Monthly limit', values: [1, 2, 5, 10, 20], word: (n: number) => `$${n.toFixed(2)}` },
  reply_reserve: { title: 'Kept for replies to people', values: [10, 20, 30, 50], word: (n: number) => `${n}%` },
  replies_a_day: { title: 'Replies per person, a day', values: [10, 20, 40, 60, 100], word: (n: number) => String(n) },
} as const;

export default function Budget() {
  const budget = useBudget();
  const change = useHiveChange();
  const [open, setOpen] = useState<keyof typeof choices | null>(null);
  if (budget.isError && !budget.data) return <Failed onRetry={() => void budget.refetch()} />;
  if (!budget.data) return <Loading />;
  const sheet = open ? choices[open] : null;
  return (
    <View style={{ flex: 1 }}>
      <BudgetView
        budget={budget.data}
        month={new Date().toLocaleString('en-GB', { month: 'long' })}
        onBack={() => router.back()}
        onLimit={() => setOpen('month_limit')}
        onReserve={() => setOpen('reply_reserve')}
        onRepliesPerDay={() => setOpen('replies_a_day')}
      />
      {sheet && open ? (
        <ActionSheet
          title={sheet.title}
          onClose={() => setOpen(null)}
          actions={sheet.values.map((value) => ({
            label: sheet.word(value),
            onPress: () => {
              change.mutate(saveHive({ [open]: value }));
              setOpen(null);
            },
          }))}
        />
      ) : null}
    </View>
  );
}
