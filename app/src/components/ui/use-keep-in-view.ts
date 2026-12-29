import { useCallback, useEffect, useRef, type ComponentRef } from 'react';
import { Keyboard, TextInput, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollView } from 'react-native';

/** Room left under the typing box: enough for its error line and the next button. */
const room = 128;
/** Less is needed when the button is pinned above the keyboard. */
const beside = 24;

/**
 * Scrolls so the box being typed in is never under the keyboard.
 * `cover` is the height of any bar pinned above the keyboard.
 */
export function useKeepInView(cover = 0) {
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const keyboardTop = useRef<number>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const reveal = useCallback(() => {
    clearTimeout(timer.current);
    // Wait for the screen to make room first.
    timer.current = setTimeout(() => {
      const top = keyboardTop.current;
      if (top === undefined) return;
      TextInput.State.currentlyFocusedInput()?.measureInWindow((_x, y, _width, height) => {
        const hidden = y + height + (cover ? beside + cover : room) - top;
        if (hidden > 0) scroller.current?.scrollTo({ y: offset.current + hidden, animated: true });
      });
    }, 80);
  }, [cover]);

  useEffect(() => {
    // This fires again when an open keyboard grows, as it does for a password.
    const shown = Keyboard.addListener('keyboardDidShow', (event) => {
      keyboardTop.current = event.endCoordinates.screenY;
      reveal();
    });
    const hidden = Keyboard.addListener('keyboardDidHide', () => {
      keyboardTop.current = undefined;
    });
    return () => {
      clearTimeout(timer.current);
      shown.remove();
      hidden.remove();
    };
  }, [reveal]);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    offset.current = event.nativeEvent.contentOffset.y;
  };
  // Focus events bubble up from the boxes, so moving between them is seen too.
  return { ref: scroller, onScroll, onFocus: reveal, scrollEventThrottle: 16 };
}
