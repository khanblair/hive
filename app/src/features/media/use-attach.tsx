// Choosing one picture to send: from the phone, or from the library.
import { Image } from 'expo-image';
import { useState, type ReactNode } from 'react';
import { Keyboard } from 'react-native';
import { pickPhoto, type Attach, type PickedPhoto } from '../../data/media';
import { MediaPicker, type PickerTab } from './media-picker';
import { altOf, libraryItems, MediaFill, ratioOf } from './picture';

export type Attached = { attach: Attach; art: ReactNode; alt: string; ratio: number };

type Choice = { library: string } | { photo: PickedPhoto };

const describe = (choice: Choice): Attached => {
  if ('library' in choice) {
    const media = { library: choice.library, path: null, width: null, height: null, caption: '' };
    return { attach: choice, art: <MediaFill media={media} />, alt: altOf(media), ratio: ratioOf(media) };
  }
  const { uri, width, height } = choice.photo;
  return {
    attach: choice,
    art: <Image source={{ uri }} style={{ flex: 1 }} contentFit="cover" />,
    alt: 'A photo from your phone',
    ratio: ratioOf({ library: null, width, height }),
  };
};

const tiles = (tab: PickerTab) =>
  libraryItems
    .filter((item) => (tab === 'Stickers' ? item.kind === 'sticker' : item.kind !== 'sticker'))
    .map((item) => ({ id: item.id, alt: item.alt, art: <MediaFill media={{ library: item.id, path: null }} /> }));

export function useAttach() {
  const [attached, setAttached] = useState<Attached | null>(null);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<PickerTab>('Phone');
  const [choice, setChoice] = useState<Choice | null>(null);

  const browse = async () => {
    const photo = await pickPhoto();
    if (photo) setChoice({ photo });
  };
  const chosen = choice ? ('library' in choice ? choice.library : 'phone') : undefined;
  const phone = choice && 'photo' in choice
    ? [{ id: 'phone', alt: 'The photo you chose', art: describe(choice).art }]
    : [];

  const sheet = open ? (
    <MediaPicker
      tab={tab}
      photos={tab === 'Phone' ? phone : tiles(tab)}
      chosen={chosen}
      onTab={setTab}
      onPhoto={(id) => id !== 'phone' && setChoice({ library: id })}
      onBrowse={() => void browse()}
      onAdd={() => {
        if (choice) setAttached(describe(choice));
        setOpen(false);
      }}
      onClose={() => setOpen(false)}
    />
  ) : null;

  return {
    attached,
    sheet,
    open: () => {
      Keyboard.dismiss();
      setChoice(null);
      setOpen(true);
    },
    clear: () => setAttached(null),
  };
}
