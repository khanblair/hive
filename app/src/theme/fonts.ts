// Each weight is imported by its own path so unused weights stay out of the app.
import { AtkinsonHyperlegible_400Regular } from '@expo-google-fonts/atkinson-hyperlegible/400Regular';
import { AtkinsonHyperlegible_700Bold } from '@expo-google-fonts/atkinson-hyperlegible/700Bold';
import { BricolageGrotesque_400Regular } from '@expo-google-fonts/bricolage-grotesque/400Regular';
import { BricolageGrotesque_500Medium } from '@expo-google-fonts/bricolage-grotesque/500Medium';
import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { JetBrainsMono_400Regular } from '@expo-google-fonts/jetbrains-mono/400Regular';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium';
import { JetBrainsMono_600SemiBold } from '@expo-google-fonts/jetbrains-mono/600SemiBold';
import { JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono/700Bold';
import { Lora_400Regular } from '@expo-google-fonts/lora/400Regular';
import { Lora_500Medium } from '@expo-google-fonts/lora/500Medium';
import { Lora_600SemiBold } from '@expo-google-fonts/lora/600SemiBold';
import { Lora_700Bold } from '@expo-google-fonts/lora/700Bold';
import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular';
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_500Medium } from '@expo-google-fonts/nunito/500Medium';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { SpaceGrotesk_400Regular } from '@expo-google-fonts/space-grotesk/400Regular';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import type { Weight } from './scale';

type Family = Record<Weight, string>;
type Sources = Record<string, number>;

const family = (files: [Sources, Sources, Sources, Sources]) => {
  const names = files.map((file) => Object.keys(file)[0] ?? '') as [string, string, string, string];
  return {
    names: { '400': names[0], '500': names[1], '600': names[2], '700': names[3] } as Family,
    sources: Object.assign({}, ...files) as Sources,
  };
};

// Atkinson Hyperlegible ships two weights only.
const atkinson = {
  names: {
    '400': 'AtkinsonHyperlegible_400Regular',
    '500': 'AtkinsonHyperlegible_400Regular',
    '600': 'AtkinsonHyperlegible_700Bold',
    '700': 'AtkinsonHyperlegible_700Bold',
  } as Family,
  sources: { AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold } as Sources,
};

export const fonts = {
  inter: family([{ Inter_400Regular }, { Inter_500Medium }, { Inter_600SemiBold }, { Inter_700Bold }]),
  dmSans: family([{ DMSans_400Regular }, { DMSans_500Medium }, { DMSans_600SemiBold }, { DMSans_700Bold }]),
  manrope: family([{ Manrope_400Regular }, { Manrope_500Medium }, { Manrope_600SemiBold }, { Manrope_700Bold }]),
  nunito: family([{ Nunito_400Regular }, { Nunito_500Medium }, { Nunito_600SemiBold }, { Nunito_700Bold }]),
  spaceGrotesk: family([
    { SpaceGrotesk_400Regular }, { SpaceGrotesk_500Medium }, { SpaceGrotesk_600SemiBold }, { SpaceGrotesk_700Bold },
  ]),
  bricolage: family([
    { BricolageGrotesque_400Regular }, { BricolageGrotesque_500Medium },
    { BricolageGrotesque_600SemiBold }, { BricolageGrotesque_700Bold },
  ]),
  lora: family([{ Lora_400Regular }, { Lora_500Medium }, { Lora_600SemiBold }, { Lora_700Bold }]),
  atkinson,
  jetbrainsMono: family([
    { JetBrainsMono_400Regular }, { JetBrainsMono_500Medium },
    { JetBrainsMono_600SemiBold }, { JetBrainsMono_700Bold },
  ]),
};

export type FontName = keyof typeof fonts | 'phone';
