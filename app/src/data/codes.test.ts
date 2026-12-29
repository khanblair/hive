import { codeShape, normaliseCode } from './codes';

test('spaces and small letters do not matter', () => {
  expect(normaliseCode(' hive-7q2k ')).toBe('HIVE-7Q2K');
  expect(codeShape(' hive-7q2k ')).toBe('ask');
});

test('the server is not asked about a half typed code', () => {
  expect(codeShape('')).toBe('wait');
  expect(codeShape('HIVE-7Q2')).toBe('wait');
});

test('a full length code of the wrong form is wrong without asking', () => {
  expect(codeShape('HIVE7Q2KK')).toBe('wrong');
  expect(codeShape('HIVE-7Q2KX')).toBe('wrong');
});
