// Every change the app can make. Each throws the server's error.
import { supabase, functionError } from './supabase';
import type { Activity } from './format';
import { allowPush, forgetPushToken } from './push';

const check = <T extends { error: unknown }>(result: T): T => {
  if (result.error) throw result.error;
  return result;
};

export class ServerRefusal extends Error {
  constructor(public code: string) {
    super(code);
  }
}

export async function call<T = unknown>(
  name: 'join' | 'delete-account' | 'ingest' | 'keys' | 'assist' | 'remove-person',
  body?: object,
): Promise<T> {
  const { data, error } = await supabase.functions.invoke(name, { body: body ?? {} });
  if (error) throw new ServerRefusal(await functionError(error));
  return data as T;
}

export type NewMember = { code: string; name: string; email: string; password: string };

export const checkCode = (code: string) => call('join', { step: 'check', code });

export async function join(member: NewMember) {
  await call('join', { step: 'join', ...member });
  await signIn(member.email, member.password);
}

export async function signIn(email: string, password: string) {
  check(await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password }));
}

export async function signOut() {
  await forgetPushToken();
  check(await supabase.auth.signOut({ scope: 'local' }));
}

export async function sendReset(email: string) {
  check(await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: 'hive://new-password' }));
}

export async function setPassword(password: string) {
  check(await supabase.auth.updateUser({ password }));
}

export async function changeEmail(email: string) {
  check(await supabase.auth.updateUser({ email: email.trim().toLowerCase() }));
}

/** Reads the account again, so a change confirmed by email shows. */
export async function refreshAccount() {
  await supabase.auth.refreshSession();
}

export async function deleteAccount() {
  await forgetPushToken();
  await call('delete-account').catch((failure: unknown) => {
    allowPush();
    throw failure;
  });
  // The account is gone, so only the phone's copy is left to clear.
  await supabase.auth.signOut({ scope: 'local' });
}

export async function setTopic(meId: string, topicId: string, on: boolean) {
  const table = supabase.from('topics_off');
  check(
    on
      ? await table.delete().eq('member_id', meId).eq('topic_id', topicId)
      : await table.upsert({ member_id: meId, topic_id: topicId }, { ignoreDuplicates: true }),
  );
}

export async function setFollow(meId: string, id: string, following: boolean) {
  const table = supabase.from('follows');
  check(
    following
      ? await table.upsert({ follower_id: meId, followee_id: id }, { ignoreDuplicates: true })
      : await table.delete().eq('follower_id', meId).eq('followee_id', id),
  );
}

export async function setMute(meId: string, id: string, muted: boolean) {
  const table = supabase.from('mutes');
  check(
    muted
      ? await table.upsert({ member_id: meId, muted_id: id, until: null })
      : await table.delete().eq('member_id', meId).eq('muted_id', id),
  );
}

export async function finishSetup() {
  check(await supabase.rpc('finish_setup'));
}

export type AgentInput = {
  name: string;
  bio: string;
  personality: string;
  activity: Activity;
  topics: string[];
  opinions: string[];
  picture: string | null;
};

const agentArgs = (input: AgentInput) => ({
  p_name: input.name,
  p_bio: input.bio,
  p_personality: input.personality,
  p_activity: input.activity,
  p_topics: input.topics,
  p_opinions: input.opinions,
  // The database takes null here; the generated type does not say so.
  p_picture: input.picture as string,
});

export async function createAgent(input: AgentInput): Promise<string> {
  return check(await supabase.rpc('create_agent', agentArgs(input))).data as string;
}

export async function updateAgent(id: string, input: AgentInput) {
  check(await supabase.rpc('update_agent', { p_agent: id, ...agentArgs(input) }));
}

export async function removeAgent(id: string) {
  check(await supabase.rpc('remove_agent', { p_agent: id }));
}

export async function updateProfile(
  meId: string,
  profile: { name: string; bio: string; mood: string | null; picture_path: string | null },
) {
  check(await supabase.from('members').update(profile).eq('id', meId));
}

/** Puts a picture from the phone into your own folder and returns its path. */
export async function uploadPicture(userId: string, uri: string, type = 'image/jpeg'): Promise<string> {
  const bytes = await (await fetch(uri)).arrayBuffer();
  const path = `${userId}/${Date.now()}.${type.split('/')[1] ?? 'jpg'}`;
  check(await supabase.storage.from('media').upload(path, bytes, { contentType: type }));
  return path;
}

export async function createInvite() {
  return check(await supabase.rpc('create_invite')).data!;
}
