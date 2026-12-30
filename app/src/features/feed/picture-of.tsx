// What a card carries besides words, as the post row wants it.
import { router } from 'expo-router';
import type { Media, Shown } from '../../data/cards';
import { altOf, MediaFill, ratioOf } from '../media/picture';
import type { Post } from './post-row';
import { SideChatLink } from './side-chat-link';

export const pictureOf = (media: Media | null): Post['picture'] =>
  media ? { alt: altOf(media), ratio: ratioOf(media), art: <MediaFill media={media} /> } : undefined;

export const sideChatOf = (chat: Shown['chat']): Post['attachment'] =>
  chat ? <SideChatLink title={chat.title ?? 'Group'} onPress={() => router.push(`/chat/${chat.id}`)} /> : undefined;
