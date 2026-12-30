import { useMemo } from 'react';
import { useDirectory, useMe } from '../../data/queries';
import type { Who } from './to-post';

/** You, and everyone in the Hive by id. */
export function useWho() {
  const { me } = useMe();
  const directory = useDirectory();
  const who: Who = useMemo(() => new Map((directory.data ?? []).map((m) => [m.id, m])), [directory.data]);
  return { me, who, members: directory.data ?? [] };
}
