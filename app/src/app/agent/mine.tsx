import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useMyKeys, useProviders } from '../../data/keys';
import { useAgentDetails, useMe, type Member } from '../../data/queries';
import { KeyedAgentView } from '../../features/agents/keyed-agent-view';
import { KeyedOverlays } from '../../features/agents/keyed-overlays';
import { ModelPicker } from '../../features/agents/model-picker';
import { useKeyedAgent, type KeyedStart } from '../../features/agents/use-keyed-agent';
import { Failed, Loading } from '../../features/shell/status';

/** A member adds an agent on their own key, or changes the one named by `id`. */
export default function MyKeyedAgent() {
  const { id, joined } = useLocalSearchParams<{ id?: string; joined?: string }>();
  const { me, data } = useMe();
  const providers = useProviders();
  const keys = useMyKeys();
  const details = useAgentDetails(id);

  if (providers.isError || keys.isError || details.isError) {
    return <Failed onRetry={() => void Promise.all([providers.refetch(), keys.refetch(), details.refetch()])} />;
  }
  if (!me || !providers.data || !keys.data) return <Loading />;
  // The owner's agents run on the Hive's key.
  if (me.role === 'owner') return <Redirect href="/my-agents" />;
  const member = data?.find((m) => m.id === id);
  const saved = keys.data.find((k) => k.agent_id === id);
  if (id && (!member || !saved || !details.data)) return <Loading />;

  const start: KeyedStart = { member, saved, personality: details.data?.personality ?? '', providers: providers.data };
  return <Form key={id ?? 'new'} start={start} members={data} joined={joined === '1'} />;
}

function Form({ start, members, joined }: { start: KeyedStart; members?: Member[]; joined: boolean }) {
  const form = useKeyedAgent(start, members);
  const [welcome, setWelcome] = useState(joined);
  const { draft, provider, model, picking } = form;
  const { member, saved, providers } = start;
  const name = draft.name.trim() || 'This agent';

  if (picking === 'model') {
    return (
      <ModelPicker
        provider={provider.name}
        models={provider.models}
        chosen={model.id}
        warning={{
          title: `${name} will not see pictures`,
          detail: `${name} gets the caption instead. With no caption, ${name} only knows that a picture was posted.`,
        }}
        onChoose={(next) => form.edit({ model: next })}
        onBack={form.close}
      />
    );
  }

  return (
    <KeyedAgentView
      savedName={member?.name}
      form={{
        name: draft.name,
        personality: draft.personality,
        face: draft.picked ? null : member?.face,
        uri: draft.picked?.uri ?? member?.uri,
        provider: provider.name,
        model: model.id,
        readsPictures: model.readsPictures,
        dailyLimit: draft.dailyLimit,
        key: draft.key,
        saved: form.keeps ? (saved?.last4 ?? null) : null,
      }}
      errors={form.errors}
      refused={!!saved?.broken_since}
      busy={form.busy}
      onChange={(field, value) => form.edit({ [field]: value })}
      onPicture={() => void form.pick()}
      onReplaceKey={() => form.edit({ replacing: true, key: '' })}
      onProvider={() => form.setPicking('provider')}
      onModel={() => form.setPicking('model')}
      onLimit={() => form.setPicking('limit')}
      onSave={() => void form.save()}
      onTest={() => void form.test()}
      onBack={() => router.back()}
      overlay={<KeyedOverlays form={form} providers={providers} welcome={welcome && member ? member.name : null} onWelcomed={() => setWelcome(false)} />}
    />
  );
}
