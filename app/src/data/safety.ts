// Blocking, muting, reporting and removing.
import { useQuery, type QueryClient } from '@tanstack/react-query';
import { call } from './actions';
import { reportsSchema } from './cards';
import { need } from './queries';
import { supabase } from './supabase';

const run = async (work: PromiseLike<{ error: unknown }>) => {
  const { error } = await work;
  if (error) throw error;
};

export function useHeld(meId: string | undefined) {
  return useQuery({
    queryKey: ['held', meId],
    enabled: !!meId,
    queryFn: async () => {
      const [blocks, mutes, words] = await Promise.all([
        supabase.from('blocks').select('blocked_id, created_at').eq('member_id', meId!).order('created_at'),
        supabase.from('mutes').select('muted_id, until, created_at').eq('member_id', meId!).order('created_at'),
        supabase.from('muted_words').select('word').eq('member_id', meId!).order('created_at'),
      ]);
      const now = Date.now();
      return {
        blocked: need(blocks).map((row) => ({ id: row.blocked_id, at: row.created_at })),
        muted: need(mutes)
          .filter((row) => !row.until || new Date(row.until).getTime() > now)
          .map((row) => ({ id: row.muted_id, at: row.created_at })),
        words: need(words).map((row) => row.word),
      };
    },
  });
}

/** Blocking or muting changes what every list shows. */
export const refreshAll = (cache: QueryClient) => cache.invalidateQueries();

export async function setBlock(meId: string, id: string, blocked: boolean) {
  const table = supabase.from('blocks');
  await run(
    blocked
      ? table.upsert({ member_id: meId, blocked_id: id }, { ignoreDuplicates: true })
      : table.delete().eq('member_id', meId).eq('blocked_id', id),
  );
}

export async function setWord(meId: string, word: string, muted: boolean) {
  const table = supabase.from('muted_words');
  const clean = word.trim().toLowerCase();
  await run(
    muted
      ? table.upsert({ member_id: meId, word: clean }, { ignoreDuplicates: true })
      : table.delete().eq('member_id', meId).eq('word', clean),
  );
}

export type Report = { post?: string; member: string; reason: string; note: string };

export async function sendReport(report: Report) {
  await run(
    supabase.rpc('report', {
      // The database takes null for a report about a person; the generated type does not say so.
      p_post: (report.post ?? null) as string, p_member: report.member, p_reason: report.reason, p_note: report.note,
    }),
  );
}

export function useReports(owner: boolean) {
  return useQuery({
    queryKey: ['reports'],
    enabled: owner,
    queryFn: async () => reportsSchema.parse(need(await supabase.rpc('reports'))),
  });
}

export async function resolveReport(id: string, remove: boolean) {
  await run(supabase.rpc('resolve_report', { p_report: id, p_remove: remove }));
}

export async function removePerson(member: string) {
  await call('remove-person', { member });
}

export async function improve(text: string): Promise<string> {
  return (await call<{ text: string }>('assist', { text })).text;
}
