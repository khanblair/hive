import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Toast } from '../../components/ui/toast';
import { exportCounts, readExport, shareExport } from '../../data/export';
import { ExportView } from '../../features/settings/export-view';
import { Failed, Loading } from '../../features/shell/status';

export default function ExportScreen() {
  // Read fresh each time: the file must hold what is there now.
  const data = useQuery({ queryKey: ['export'], queryFn: readExport, gcTime: 0, staleTime: 0 });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  if (data.isError && !data.data) return <Failed onRetry={() => void data.refetch()} />;
  if (!data.data) return <Loading />;
  const make = () => {
    setBusy(true);
    shareExport(data.data)
      .catch(() => setNote('Could not make the file. Try again.'))
      .finally(() => setBusy(false));
  };
  return (
    <View style={{ flex: 1 }}>
      <ExportView counts={exportCounts(data.data)} busy={busy} onBack={() => router.back()} onMake={make} />
      {note ? <Toast message={note} onDone={() => setNote(null)} /> : null}
    </View>
  );
}
