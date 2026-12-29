import { Redirect, useLocalSearchParams } from 'expo-router';

/** Development only: shows one design board frame with its sample data, for the screen check. */
export default function Preview() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  if (!__DEV__) return <Redirect href="/" />;
  // Required only in development, so sample data stays out of a release build.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { PreviewFrame } = require('../../features/preview/samples') as typeof import('../../features/preview/samples');
  return <PreviewFrame key={slug} slug={slug} />;
}
