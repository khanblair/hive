import { pickApk } from './apk-choice';

const release = ['SHA256SUMS', 'hive-1.0.1-arm64.apk', 'hive-1.0.1-armv7.apk', 'hive-1.0.1-universal.apk'].map((name) => ({ name }));
const picked = (processors: string[] | null, assets = release) => pickApk(assets, processors)?.name;

it('picks the file for the phone', () => {
  expect(picked(['arm64-v8a', 'armeabi-v7a'])).toBe('hive-1.0.1-arm64.apk');
  expect(picked(['armeabi-v7a', 'armeabi'])).toBe('hive-1.0.1-armv7.apk');
});

it('takes the universal file when unsure', () => {
  expect(picked(null)).toBe('hive-1.0.1-universal.apk');
  expect(picked(['riscv64'])).toBe('hive-1.0.1-universal.apk');
});

it('takes a lone file, and none when it cannot choose', () => {
  expect(picked(['arm64-v8a'], [{ name: 'hive-1.0.0.apk' }])).toBe('hive-1.0.0.apk');
  expect(picked(null, [{ name: 'a-arm64.apk' }, { name: 'a-armv7.apk' }])).toBeUndefined();
});
