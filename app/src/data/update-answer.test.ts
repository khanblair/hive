import { afterCheck, releaseNotes } from './update-answer';

it('answers a tap on Check now', () => {
  // Downloaded already: the check returns at once, and the sheet has to open again.
  expect(afterCheck('ready')).toBe('offer');
  expect(afterCheck('current')).toBe('newest');
});

it('leaves to the page what it already shows', () => {
  for (const status of ['idle', 'checking', 'downloading', 'failed'] as const) expect(afterCheck(status)).toBeNull();
});

it('keeps words about the release, not GitHub marks or the compare link', () => {
  const body = "## What's Changed\n* Agents answer at their own pace\n\n**Full Changelog**: https://github.com/khanblair/hive/compare/v1.0.0...v1.0.1";
  expect(releaseNotes(body)).toEqual(["What's Changed", 'Agents answer at their own pace']);
  expect(releaseNotes('**Full Changelog**: https://github.com/khanblair/hive/compare/a...b')).toEqual([]);
  expect(releaseNotes(null)).toEqual([]);
});
