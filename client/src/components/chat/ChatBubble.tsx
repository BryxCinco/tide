import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Pressable } from '../ui/SoundPressable';

import { useThemeColors } from '../../hooks/useThemeColors';
import type { ChatAction, ChatMessage } from '../../types/chat';
import { hexToRgba } from '../../utils/color';
import { formatTime } from '../../utils/formatDate';
import { gradientDirections } from '../../utils/gradients';
import { colors, ocean } from '../../utils/theme';
import { useThemeStore } from '../../store/themeStore';
import { FadeInView, Icon, Text, type IconName } from '../ui';
import { AIAvatar } from './AIAvatar';

// The user's own bubble and the coach card's edge rail: lagoon into open water.
const USER_BUBBLE_GRADIENT = [ocean.lagoon, '#0891B2'] as const;

// Frosted coach card over OceanBackdrop (web only — native has no backdrop-filter).
const BUBBLE_BLUR: ViewStyle =
  Platform.OS === 'web' ? ({ backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' } as unknown as ViewStyle) : {};

/** A receipt for something the coach actually did (added a task, started a timer, read your
 * Wave Stats…): a "Done" mark, what happened as the headline, and a button to the screen
 * where it shows up. No transition-colors (it gets caught mid-way by the theme toggle). */
function ChatActionCard({ action }: { action: ChatAction }) {
  const themeColors = useThemeColors();
  const teal = themeColors.brand.tideTeal;

  return (
    <View
      className="mt-2.5 flex-row items-center gap-3 self-stretch rounded-2xl border px-3 py-2.5"
      style={{ backgroundColor: hexToRgba(teal, 0.07), borderColor: hexToRgba(teal, 0.22) }}
    >
      <View className="h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: hexToRgba(teal, 0.16) }}>
        <Icon name={(action.icon as IconName) ?? 'Sparkles'} size={16} color={teal} />
      </View>
      <View className="flex-1" style={{ minWidth: 0 }}>
        <View className="flex-row items-center gap-1">
          <Icon name="CircleCheck" size={11} color={teal} />
          <Text variant="label" className="text-[10px]" style={{ color: teal, letterSpacing: 0.8 }}>
            Done
          </Text>
        </View>
        <Text variant="body" color="primary" className="text-[13.5px] font-semibold leading-[18px]" numberOfLines={2}>
          {action.summary || action.label}
        </Text>
      </View>
      <Pressable
        onPress={() => router.push(action.route as never)}
        accessibilityRole="button"
        accessibilityLabel={action.label}
        className="flex-row items-center gap-1 rounded-full px-3 py-1.5"
        style={{ backgroundColor: teal }}
      >
        <Text variant="body" className="text-[12px] font-semibold" style={{ color: '#FFFFFF' }}>
          {action.label.replace(/^View in |^View |^Open /, '')}
        </Text>
        <Icon name="ArrowUpRight" size={13} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

export interface ChatBubbleProps {
  message: ChatMessage;
  /** True only for the one assistant message currently being revealed (chatStore's
   * revealMessage) — shows the blinking cursor at the end of its text. */
  isStreamingCursor?: boolean;
  /** True for a message created live during this session (not restored from persisted
   * history) — only these get the entrance fade, so opening the screen doesn't animate the
   * whole history at once. */
  isNewMessage?: boolean;
}

/** Blinking teal bar at the end of streaming text. */
function StreamingCursor() {
  const opacity = useSharedValue(1);

  // Runs once on mount — the parent re-renders on every revealed word, which would otherwise
  // restart this loop constantly and make it look frozen instead of blinking.
  useEffect(() => {
    opacity.value = withRepeat(withTiming(0, { duration: 500, easing: Easing.linear }), -1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return <Animated.View style={[{ width: 2, height: 16, marginLeft: 2, borderRadius: 1, backgroundColor: colors.brand.tideTeal }, style]} />;
}

/**
 * User messages: a compact aurora bubble on the right. Assistant replies: a card on the left
 * with a thin aurora rail down its edge and a small "TIDE Coach · time" header — readable for
 * long answers, and unmistakably the coach at a glance. Only messages created in this session
 * fade in; restored history appears instantly.
 */
export function ChatBubble({ message, isStreamingCursor, isNewMessage }: ChatBubbleProps) {
  const isUser = message.role === 'user';
  const time = message.timestamp ? formatTime(message.timestamp) : '';
  const isDark = useThemeStore((s) => s.theme === 'dark');

  if (isUser) {
    return (
      <FadeInView animate={Boolean(isNewMessage)} className="px-3 md:px-6">
        <View className="items-end">
          <View className="max-w-[82%] overflow-hidden rounded-[18px] rounded-br-md md:max-w-[70%]">
            <LinearGradient
              colors={[...USER_BUBBLE_GRADIENT]}
              {...gradientDirections.diagonal}
              style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
            />
            <Text variant="body" color="inverse" className="px-3.5 py-2 text-[14px] leading-[20px]" selectable>
              {message.content}
            </Text>
          </View>
          {time ? (
            <Text variant="body" color="muted" className="mr-1 mt-1 text-[11px]">
              {time}
            </Text>
          ) : null}
        </View>
      </FadeInView>
    );
  }

  return (
    <FadeInView animate={Boolean(isNewMessage)} className="px-3 md:px-6">
      <View className="flex-row items-center gap-1.5">
        <AIAvatar size={20} />
        <Text variant="body" color="primary" className="text-[12px] font-semibold">
          TIDE Coach
        </Text>
        {time ? (
          <Text variant="body" color="muted" className="text-[11px]">
            · {time}
          </Text>
        ) : null}
      </View>

      <View
        className="ml-2.5 mt-1.5 max-w-[92%] flex-row overflow-hidden rounded-[18px] rounded-tl-md border md:max-w-[85%]"
        style={{
          backgroundColor: isDark ? 'rgba(12, 30, 36, 0.62)' : 'rgba(255, 255, 255, 0.78)',
          borderColor: isDark ? 'rgba(94, 234, 212, 0.09)' : 'rgba(5, 42, 48, 0.07)',
          ...BUBBLE_BLUR,
        }}
      >
        <LinearGradient colors={[...USER_BUBBLE_GRADIENT]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={{ width: 3 }} />
        <View className="flex-1 px-3.5 py-2.5" style={{ minWidth: 0 }}>
          <View className="flex-row flex-wrap items-end">
            <Text variant="body" color="secondary" className="text-[14px] leading-[21px]" selectable>
              {message.content}
            </Text>
            {isStreamingCursor && <StreamingCursor />}
          </View>

          {message.actions?.map((action, index) => (
            <FadeInView key={`${action.route}-${index}`} index={index + 2}>
              <ChatActionCard action={action} />
            </FadeInView>
          ))}
        </View>
      </View>
    </FadeInView>
  );
}
