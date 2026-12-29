import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { brand } from '../../theme/palettes';
import { useTheme } from '../../theme/theme';
import { art } from './art';

/** The logo tips once as the app opens. */
export function SplashView() {
  const t = useTheme();
  const tilt = useSharedValue(0);
  useEffect(() => {
    if (t.reduceMotion) return;
    tilt.value = withDelay(
      400,
      withSequence(withTiming(-7, { duration: 280 }), withTiming(3, { duration: 280 }), withTiming(0, { duration: 250 })),
    );
  }, [t.reduceMotion, tilt]);
  const tipping = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.value}deg` }] }));

  const ink = t.dark ? brand.inkOnNight : brand.ink;
  return (
    <View style={{ flex: 1, backgroundColor: t.dark ? t.c.bg : brand.honey }}>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: 268, alignItems: 'center', gap: 26 }}>
        <Animated.View style={[{ transformOrigin: '20% 90%' }, tipping]}>
          <SvgXml xml={t.dark ? art.logoLit : art.logoSolid} width={132} height={132} color={ink} accessibilityLabel="Hive logo" />
        </Animated.View>
        <SvgXml xml={art.wordmark} width={128.06} height={49.09} color={ink} accessibilityLabel="Hive" />
      </View>
    </View>
  );
}
