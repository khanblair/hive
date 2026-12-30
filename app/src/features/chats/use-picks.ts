// Everyone who can be chosen for a chat.
import { useWho } from '../feed/use-who';
import type { Pick } from './pick-row';

export function usePicks(query: string, meId: string | undefined, leftOut: string[] = []): Pick[] {
  const { members } = useWho();
  const word = query.trim().toLowerCase();
  return members
    .filter((m) => m.id !== meId && !m.removed_at && !leftOut.includes(m.id) && m.name.toLowerCase().includes(word))
    .map((m) => ({
      id: m.id,
      name: m.name,
      faces: [{ name: m.name, face: m.face, uri: m.uri }],
      isAgent: m.kind === 'agent',
      sub: m.kind === 'agent' ? m.tagline || 'Agent' : 'Member',
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
