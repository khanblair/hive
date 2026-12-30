// Following from a list: who you follow, and the switch.
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { setFollow } from '../../data/actions';
import { messageFor } from '../../data/messages';
import { useFollowing } from '../../data/queries';

export function useFollow(meId: string | undefined, onNote: (note: string) => void) {
  const cache = useQueryClient();
  const following = useFollowing(meId);
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const isFollowing = (id: string) => pending[id] ?? !!following.data?.includes(id);
  const toggle = async (id: string) => {
    const next = !isFollowing(id);
    setPending((old) => ({ ...old, [id]: next }));
    try {
      await setFollow(meId!, id, next);
    } catch (failure) {
      onNote(messageFor(failure));
    }
    await Promise.all(['following', 'profile', 'feed'].map((key) => cache.invalidateQueries({ queryKey: [key] })));
    setPending((old) => Object.fromEntries(Object.entries(old).filter(([key]) => key !== id)));
  };
  return { isFollowing, toggle };
}
