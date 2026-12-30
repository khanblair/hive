import { Check, Image, ImageOff } from 'lucide-react-native';
import { View } from 'react-native';
import { Group, GroupLabel } from '../../components/ui/group';
import { Press } from '../../components/ui/press';
import { Screen } from '../../components/ui/screen';
import { useBackToClose } from '../../components/ui/sheet';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type ModelChoice = { id: string; readsPictures: boolean };

type Props = {
  provider: string;
  models: ModelChoice[];
  chosen: string;
  /** What happens to pictures with a model that cannot read them. */
  warning: { title: string; detail: string };
  onChoose: (id: string) => void;
  onBack: () => void;
};

function Model({ model, chosen, onPress }: { model: ModelChoice; chosen: boolean; onPress: () => void }) {
  const t = useTheme();
  const Icon = model.readsPictures ? Image : ImageOff;
  const reads = model.readsPictures ? 'Reads pictures' : 'Cannot read pictures';
  return (
    <Press
      label={`${model.id}. ${reads}${chosen ? '. Chosen' : ''}`}
      onPress={onPress}
      style={{ minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: t.v(8), paddingLeft: 16, paddingRight: 14 }}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt>{model.id}</Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <Icon size={14 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
          <Txt variant="footnote" tone="textMuted">{reads}</Txt>
        </View>
      </View>
      {chosen ? <Check size={20 * t.iconScale} strokeWidth={2.2} color={t.c.accent} /> : null}
    </Press>
  );
}

export function ModelPicker({ provider, models, chosen, warning, onChoose, onBack }: Props) {
  const t = useTheme();
  useBackToClose(onBack);
  const blind = models.some((model) => model.id === chosen && !model.readsPictures);
  return (
    <Screen tab="Me" nav={{ title: 'Model', back: '', onBack }}>
      <View style={{ paddingTop: t.v(18), paddingHorizontal: 16, paddingBottom: 16 }}>
        <GroupLabel>{provider}</GroupLabel>
        <Group>
          {models.map((model) => (
            <Model key={model.id} model={model} chosen={model.id === chosen} onPress={() => onChoose(model.id)} />
          ))}
        </Group>
        {blind ? (
          <View
            accessibilityLiveRegion="polite"
            style={{ flexDirection: 'row', gap: 12, marginTop: t.v(16), paddingVertical: 14, paddingHorizontal: 16, borderWidth: 1, borderColor: t.c.line, borderRadius: t.corner.card, backgroundColor: t.c.surface }}
          >
            <ImageOff size={20 * t.iconScale} strokeWidth={1.75} color={t.c.textMuted} />
            <View style={{ flex: 1 }}>
              <Txt weight="600">{warning.title}</Txt>
              <Txt variant="subheadline" style={{ marginTop: 2 }}>{warning.detail}</Txt>
            </View>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
