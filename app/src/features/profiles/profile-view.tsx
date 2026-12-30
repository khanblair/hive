import type { ReactNode } from 'react';
import { Bookmark, Ellipsis, Settings } from 'lucide-react-native';
import { View } from 'react-native';
import { Button } from '../../components/ui/button';
import { FollowButton } from '../../components/ui/follow-button';
import { ProfileHeader, type Profile } from './profile-header';
import { IconButton } from '../../components/ui/icon-button';
import { Screen } from '../../components/ui/screen';
import { Segmented } from '../../components/ui/segmented';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';
import { PostRow, type Post } from '../feed/post-row';

export type { Profile };

export type ProfileTab = 'Posts' | 'Photos' | 'Following';

type Props = {
  profile: Profile;
  posts: Post[];
  /** Shown in place of posts, for the Following tab. */
  list?: ReactNode;
  /** Sheets, dialogs and notes over the whole screen. */
  overlay?: ReactNode;
  tab: ProfileTab;
  onTab: (tab: ProfileTab) => void;
  onFollows?: (list: 'followers' | 'following') => void;
  /** Your own profile has no title bar. */
  own?: {
    onSaved: () => void;
    onSettings: () => void;
    onEdit: () => void;
    onAgents: () => void;
  };
  other?: {
    title: string;
    back: string;
    moreLabel: string;
    following: boolean;
    busy?: boolean;
    onBack: () => void;
    onMore: () => void;
    onFollow: () => void;
    onMessage: () => void;
    /** Set while you have them blocked. It takes the place of following and messaging. */
    onUnblock?: () => void;
  };
};

const empty: Record<ProfileTab, string> = {
  Posts: 'Nothing posted yet',
  Photos: 'No photos yet',
  Following: 'Not following anyone yet',
};

export function ProfileView({ profile, posts, list, overlay, tab, onTab, onFollows, own, other }: Props) {
  const t = useTheme();
  return (
    <Screen
      tab={own ? 'Me' : 'Home'}
      overlay={overlay}
      nav={
        other
          ? {
              title: other.title,
              back: other.back,
              onBack: other.onBack,
              right: <IconButton icon={Ellipsis} label={other.moreLabel} onPress={other.onMore} />,
            }
          : undefined
      }
    >
      {own ? (
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 6, minHeight: 48 }}>
          <IconButton icon={Bookmark} label="Saved posts" onPress={own.onSaved} />
          <IconButton icon={Settings} label="Settings" onPress={own.onSettings} />
        </View>
      ) : (
        <View style={{ height: t.v(14) }} />
      )}
      <View style={{ paddingHorizontal: 16 }}>
        <ProfileHeader profile={profile} faded={!!other?.onUnblock} onFollows={onFollows}>
          {own ? (
            <>
              <Button label="Edit profile" variant="outline" onPress={own.onEdit} style={{ flex: 1 }} />
              <Button label="My agents" variant="outline" onPress={own.onAgents} style={{ flex: 1 }} />
            </>
          ) : other?.onUnblock ? (
            <Button label="Unblock" variant="outline" onPress={other.onUnblock} style={{ flex: 1 }} />
          ) : other ? (
            <>
              <FollowButton following={other.following} busy={other.busy} onPress={other.onFollow} style={{ flex: 1 }} />
              <Button label="Message" variant="outline" onPress={other.onMessage} style={{ flex: 1 }} />
            </>
          ) : null}
        </ProfileHeader>
      </View>
      <View style={{ paddingTop: 10, paddingHorizontal: 13, borderBottomWidth: 1, borderColor: t.c.line }}>
        <Segmented options={['Posts', 'Photos', 'Following']} value={tab} onChange={(value) => onTab(value as ProfileTab)} />
      </View>
      {list ? (
        list
      ) : posts.length ? (
        posts.map((post) => <PostRow key={post.id} post={post} />)
      ) : (
        <Txt tone="textMuted" align="center" style={{ padding: 24 }}>
          {other?.onUnblock && tab === 'Posts' ? 'You blocked them, so their posts are hidden.' : empty[tab]}
        </Txt>
      )}
    </Screen>
  );
}
