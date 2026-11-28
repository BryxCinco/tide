import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { gradientDirections, gradients } from '../../utils/gradients';
import Svg, { Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';

/** The coach's mark: TIDE's curling wave (same silhouette as the Tsunami wave and the logo
 * badge) with a small spark for "AI", in white on the aurora gradient. 64×64 artwork. */
const CURL =
  'M6 54 C 9 41, 14 29, 24 21 C 33 14, 46 13, 53 21 C 58 27, 55 35, 47.5 35.5 C 41.5 36, 39 30.5, 42.5 26.5 C 36 27, 32 33, 33.5 40 C 35 47, 43 51, 58 51 L 58 54 Z';
const SPARK = 'M0 -10 C 1.2 -3, 3 -1.2, 10 0 C 3 1.2, 1.2 3, 0 10 C -1.2 3, -3 1.2, -10 0 C -3 -1.2, -1.2 -3, 0 -10 Z';

function CoachMark({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <SvgGradient id="coach-foam" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#CCFBF1" />
        </SvgGradient>
      </Defs>
      <Path d={CURL} fill="url(#coach-foam)" transform="translate(2 4) scale(0.9)" />
      <Path d={SPARK} fill="#FFFFFF" transform="translate(47 15) scale(0.62)" />
    </Svg>
  );
}

export interface AIAvatarProps {
  size?: number;
  /** Slow breathing halo behind the avatar — an opacity-only animation on a separate layer,
   * so the avatar itself (and any text next to it) never moves. */
  pulse?: boolean;
  /** Kept for API compatibility with older call sites; the spin-in was removed because a
   * rotating avatar on every new reply made the conversation feel jumpy. */
  spinOnMount?: boolean;
  /** Rounded-square "app icon" shape instead of a circle — used for the empty-state hero. */
  shape?: 'circle' | 'squircle';
}

/** The AI Coach's identity mark: TIDE's curling wave + a spark on the aurora gradient. */
export function AIAvatar({ size = 32, pulse = false, shape = 'circle' }: AIAvatarProps) {
  const halo = useSharedValue(0);
  const radius = shape === 'circle' ? size / 2 : size * 0.32;

  useEffect(() => {
    if (!pulse) return;
    halo.value = withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [pulse, halo]);

  const haloStyle = useAnimatedStyle(() => ({ opacity: 0.25 + halo.value * 0.35 }));

  return (
    <View style={{ width: size, height: size }}>
      {pulse && (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              top: -size * 0.18,
              left: -size * 0.18,
              width: size * 1.36,
              height: size * 1.36,
              borderRadius: shape === 'circle' ? size : radius * 1.4,
              backgroundColor: 'rgba(20, 184, 166, 0.22)',
            },
            haloStyle,
          ]}
        />
      )}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          overflow: 'hidden',
          shadowColor: '#06B6D4',
          shadowOffset: { width: 0, height: size > 40 ? 10 : 3 },
          shadowOpacity: 0.3,
          shadowRadius: size > 40 ? 20 : 6,
          elevation: 4,
        }}
      >
        <LinearGradient
          colors={[...gradients.aurora]}
          {...gradientDirections.diagonal}
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius }}
        >
          <CoachMark size={size} />
        </LinearGradient>
      </View>
    </View>
  );
}
