import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ActionSheet } from '../../components/ui/action-sheet';
import { saveHive, testAi, useAiStatus, useHiveChange, useHiveSettings } from '../../data/hive';
import type { AiStatus, AiTest, HiveSettings } from '../../data/phase9-cards';
import { ModelView } from '../../features/settings/model-view';
import { Failed, Loading } from '../../features/shell/status';

type Open = 'provider' | 'model' | null;

function Model({ settings, ai }: { settings: HiveSettings; ai: AiStatus }) {
  const change = useHiveChange();
  const cache = useQueryClient();
  const [test, setTest] = useState<'none' | 'testing' | AiTest>('none');
  const [open, setOpen] = useState<Open>(null);
  const provider = ai.providers.find((p) => p.id === settings.provider);
  const save = (patch: { provider?: string; model?: string }) => {
    setOpen(null);
    setTest('none');
    change.mutate(saveHive(patch), { onSuccess: () => void cache.invalidateQueries({ queryKey: ['ai-status'] }) });
  };
  const actions =
    open === 'provider'
      ? ai.providers.map((p) => ({ label: p.name, onPress: () => save({ provider: p.id, model: p.models[0] }) }))
      : (provider?.models ?? []).map((model) => ({ label: model, onPress: () => save({ model }) }));
  return (
    <View style={{ flex: 1 }}>
      <ModelView
        info={{ provider: provider?.name ?? settings.provider, model: settings.model, keyEnds: ai.keyEnds ?? '', readsPictures: ai.readsPictures }}
        test={test}
        onBack={() => router.back()}
        onTest={() => {
          setTest('testing');
          void testAi().then(setTest);
        }}
        onProvider={() => setOpen('provider')}
        onModel={() => setOpen('model')}
      />
      {open ? <ActionSheet title={open === 'provider' ? 'Provider' : 'Model'} onClose={() => setOpen(null)} actions={actions} /> : null}
    </View>
  );
}

export default function ModelScreen() {
  const settings = useHiveSettings();
  const ai = useAiStatus();
  if (settings.isError || ai.isError) return <Failed onRetry={() => void Promise.all([settings.refetch(), ai.refetch()])} />;
  if (!settings.data || !ai.data) return <Loading />;
  return <Model settings={settings.data} ai={ai.data} />;
}
