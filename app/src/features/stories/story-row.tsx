import { Plus } from 'lucide-react-native';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/avatar';
import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { useTheme } from '../../theme/theme';

export type StoryHead = { id: string; name: string; face?: string | null; uri?: string | null; yours?: boolean; fresh?: boolean };

/** Yours first, then others: a thick ring for unseen, a thin one for seen. */
export function StoryRow({ stories, onStory }: { stories: StoryHead[]; onStory?: (id: string) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 4, marginLeft: -10 }}>
      {stories.map((story) => (
        <Press
          key={story.id}
          label={story.yours ? 'Your story, add a story' : `${story.name}, ${story.fresh ? 'new story' : 'seen'}`}
          onPress={() => onStory?.(story.id)}
          style={{ width: 76 * Math.max(1, t.textSize), alignItems: 'center' }}
        >
          <View style={{ margin: 6, borderRadius: 99, padding: 3, boxShadow: story.yours ? undefined : story.fresh ? `0 0 0 3px ${t.c.accent}` : `0 0 0 1px ${t.c.control}` }}>
            <Avatar name={story.name} face={story.face} uri={story.uri} size={64} />
            {story.yours ? (
              <View style={{ position: 'absolute', right: 1, bottom: 1, width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: t.c.bg, backgroundColor: t.c.accent, alignItems: 'center', justifyContent: 'center' }}>
                <Plus size={14} strokeWidth={2} color={t.c.onAccent} />
              </View>
            ) : null}
          </View>
          <Txt variant="caption" weight={story.fresh ? '600' : '400'} tone={story.fresh || story.yours ? 'text' : 'textMuted'} numberOfLines={1}>
            {story.yours ? 'Your story' : story.name}
          </Txt>
        </Press>
      ))}
    </View>
  );
}
