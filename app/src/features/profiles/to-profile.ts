import type { Member } from '../../data/queries';
import type { Profile } from './profile-view';

type Numbers = {
  postCount: number;
  followers: string[];
  following: string[];
};

export function toProfile(member: Member, numbers: Numbers): Profile {
  const { name, face, uri, bio, mood } = member;
  return {
    name, face, uri, bio, mood,
    isAgent: member.kind === 'agent',
    posts: numbers.postCount,
    followers: numbers.followers.length,
    following: numbers.following.length,
  };
}
