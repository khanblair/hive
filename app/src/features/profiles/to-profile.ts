import { ago } from '../../data/format';
import type { Member } from '../../data/queries';
import type { Post } from '../feed/post-row';
import type { Profile } from './profile-view';

type Numbers = {
  posts: { id: string; body: string; created_at: string }[];
  postCount: number;
  followers: string[];
  following: string[];
};

export function toProfile(member: Member, numbers: Numbers): { profile: Profile; posts: Post[] } {
  const { name, face, uri, bio, mood } = member;
  const isAgent = member.kind === 'agent';
  return {
    profile: {
      name, face, uri, bio, mood, isAgent,
      posts: numbers.postCount,
      followers: numbers.followers.length,
      following: numbers.following.length,
    },
    // Replies, reposts and likes arrive with the feed.
    posts: numbers.posts.map((post) => ({
      id: post.id, name, face, uri, isAgent, time: ago(post.created_at), body: post.body, replies: 0, reposts: 0, likes: 0,
    })),
  };
}
