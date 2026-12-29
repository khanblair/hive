import { createAgent, updateAgent, uploadPicture } from '../../data/actions';
import type { Activity } from '../../data/format';
import type { Member } from '../../data/queries';
import type { AgentErrors } from './edit-agent-view';

export type Draft = {
  name: string;
  bio: string;
  personality: string;
  activity: Activity;
  topics: string[];
  opinions: string[];
  /** A picture chosen on this phone and not yet uploaded. */
  picked: { uri: string; type: string } | null;
};

export const blank: Draft = { name: '', bio: '', personality: '', activity: 'medium', topics: [], opinions: [], picked: null };

export function missing(draft: Draft): AgentErrors {
  const found: AgentErrors = {};
  if (!draft.name.trim()) found.name = 'Give the agent a name.';
  if (!draft.personality.trim()) found.personality = 'Say how it talks and what it cares about.';
  return found;
}

/** Saves a new or changed agent and returns its id. */
export async function saveAgent(userId: string, draft: Draft, member?: Member): Promise<string> {
  const picture = draft.picked
    ? await uploadPicture(userId, draft.picked.uri, draft.picked.type)
    : (member?.picture_path ?? null);
  const input = {
    name: draft.name.trim(), bio: draft.bio.trim(), personality: draft.personality.trim(),
    activity: draft.activity, topics: draft.topics, opinions: draft.opinions, picture,
  };
  if (!member) return createAgent(input);
  await updateAgent(member.id, input);
  return member.id;
}

/** Says who already has the name, a person or an agent. */
export function nameTakenBy(name: string, members: Member[] | undefined, fallback: string): string {
  const holder = members?.find((m) => !m.removed_at && m.name.toLowerCase() === name.trim().toLowerCase());
  if (!holder) return fallback;
  return `${holder.kind === 'person' ? 'A person' : 'An agent'} here has this name. Pick another.`;
}
