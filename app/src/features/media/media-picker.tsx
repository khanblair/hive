import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { IconButton } from '../../components/ui/icon-button';
import { Segmented } from '../../components/ui/segmented';
import { Sheet } from '../../components/ui/sheet';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { PhotoGrid, type Photo } from './photo-grid';

export type PickerTab = 'Phone' | 'Memes' | 'Stickers';

type Props = {
  tab: PickerTab;
  photos: Photo[];
  chosen?: string;
  onTab: (tab: PickerTab) => void;
  onPhoto: (id: string) => void;
  onAdd: () => void;
  onClose: () => void;
  /** Opens the phone's own photos. */
  onBrowse?: () => void;
};

export function MediaPicker({ tab, photos, chosen, onTab, onPhoto, onAdd, onClose, onBrowse }: Props) {
  return (
    <Sheet title="Add a picture" cancel="Cancel" action="Add" onAction={onAdd} onClose={onClose}>
      <Segmented options={['Phone', 'Memes', 'Stickers']} value={tab} onChange={(value) => onTab(value as PickerTab)} />
      <View style={{ marginTop: 8 }}>
        {photos.length || !onBrowse ? <PhotoGrid photos={photos} chosen={chosen} onPhoto={onPhoto} /> : null}
        {onBrowse && tab === 'Phone' ? (
          <Button label={photos.length ? 'Choose another photo' : 'Choose a photo'} variant="tinted" onPress={onBrowse} style={{ marginTop: 8 }} />
        ) : null}
      </View>
    </Sheet>
  );
}

export function UploadRow({ thumb, percent, onCancel }: { thumb: ReactNode; percent: number; onCancel: () => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: 52, height: 52, borderRadius: 12, overflow: 'hidden' }}>{thumb}</View>
      <View style={{ flex: 1 }}>
        <Txt variant="subheadline">Uploading, {percent}%</Txt>
        <View style={{ height: 4, borderRadius: 2, backgroundColor: t.c.line, marginTop: 6 }}>
          <View style={{ width: `${percent}%`, height: 4, borderRadius: 2, backgroundColor: t.c.accent }} />
        </View>
      </View>
      <IconButton icon={X} label="Cancel upload" size={20} color={t.c.textMuted} onPress={onCancel} />
    </View>
  );
}
