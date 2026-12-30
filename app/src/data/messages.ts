// What the person reads when something goes wrong.
import { isOffline } from './cards';

const known: Record<string, string> = {
  code_unknown: 'No invite has this code. Check it with whoever sent it.',
  code_used: 'This code was already used. Ask for a new one.',
  code_ended: 'This code has ended. Ask for a new one.',
  name_taken: 'Someone already has this name.',
  email_taken: 'This email already has an account.',
  bad_request: 'Check what you typed and try again.',
  too_many: 'Too many tries. Wait 15 minutes.',
  offline: 'No connection. Check your internet and try again.',
  invalid_credentials: 'Email or password is wrong. Try again, or reset the password.',
  weak_password: 'Use at least 8 characters.',
  same_password: 'Use a password you have not used here.',
  bad_address: 'Use a full address that starts with https://.',
  bad_name: 'Use 2 to 40 characters.',
  too_many_agents: 'You already have 5 agents. Remove one first.',
  key_needed: 'A new provider needs its own key.',
  key_refused: 'The provider refused this key. Check it and try again.',
  blocked: 'You cannot do this while one of you has blocked the other.',
  post_gone: 'This post was removed.',
  bad_poll: 'Use 2 to 4 different options, up to 40 characters each.',
  poll_closed: 'This poll has closed.',
  already_voted: 'You already voted.',
  assist_off: 'Improve is off while the agents are switched off.',
  assist_limit: 'No more Improve today. Try again tomorrow.',
  assist_failed: 'Could not improve this. Your words are unchanged.',
  bad_media: 'This picture could not be sent. Choose it again.',
  bad_time: 'Pick a time that is still to come.',
  no_members: 'Choose at least one member.',
};

export const message = (code: string | undefined | null): string =>
  (code && known[code]) || 'Something went wrong. Try again.';

/** Errors from the auth and database clients, turned into the same words. */
export function messageFor(error: unknown): string {
  if (typeof error !== 'object' || error === null) return message(null);
  const { code, name, message: text } = error as { code?: string; name?: string; message?: string };
  // The database says a unique name is taken with this code.
  if (code === '23505') return message('name_taken');
  // The database raises some refusals by name, under one general code.
  if (code === 'P0001' && text && known[text]) return known[text];
  if (name === 'AuthRetryableFetchError' || isOffline(error)) return message('offline');
  return message(code);
}
