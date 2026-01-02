import { LinearGradient } from "expo-linear-gradient";
import { Bell, BellOff, CheckCircle2, Circle, Zap } from "lucide-react-native";
import { styled } from "nativewind";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Animated,
    LayoutChangeEvent,
    Platform,
    Pressable,
    Text,
    View,
} from "react-native";
import ReminderModal from "./reminder-modal";

const G = styled(LinearGradient);

export type HabitColor = "blue" | "green" | "orange" | "purple";

export type Habit = {
  id: string;
  title: string;
  description: string;
  progress: number; // 0..100
  color: HabitColor;
  completed: boolean;
  streak: number;
  reminder?: {
    time: string;
    enabled: boolean;
  };
};

type Props = {
  habit: Habit;
  onToggle: () => void;
  onReminderUpdate?: (habitId: string, reminder: { time: string; enabled: boolean }) => void;
};

const colorSchemes: Record<
  HabitColor,
  {
    gradient: [string, string];
    accentColor: string;
  }
> = {
  blue:   { gradient: ["#60A5FA", "#22D3EE"], accentColor: "#60A5FA" },
  green:  { gradient: ["#34D399", "#10B981"], accentColor: "#34D399" },
  orange: { gradient: ["#FB923C", "#F59E0B"], accentColor: "#FB923C" },
  purple: { gradient: ["#A78BFA", "#EC4899"], accentColor: "#A78BFA" },
};

function hexToRgba(hex: string, alpha: number) {
  const v = hex.replace("#", "");
  const r = parseInt(v.substring(0, 2), 16);
  const g = parseInt(v.substring(2, 4), 16);
  const b = parseInt(v.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function HabitCard({ habit, onToggle, onReminderUpdate }: Props) {
  const scheme = colorSchemes[habit.color];

  // Progress overlay animation across the full card
  const [cardW, setCardW] = useState(0);
  const overlayW = useRef(new Animated.Value(0)).current;

  // Progress bar animation (small bar)
  const [trackW, setTrackW] = useState(0);
  const barW = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (cardW > 0) {
      Animated.timing(overlayW, {
        toValue: (habit.progress / 100) * cardW,
        duration: 500,
        useNativeDriver: false,
      }).start();
    }
  }, [habit.progress, cardW]);

  useEffect(() => {
    if (trackW > 0) {
      Animated.timing(barW, {
        toValue: (habit.progress / 100) * trackW,
        duration: 500,
        useNativeDriver: false,
      }).start();
    }
  }, [habit.progress, trackW]);

  const onCardLayout = (e: LayoutChangeEvent) => {
    setCardW(e.nativeEvent.layout.width);
  };
  const onTrackLayout = (e: LayoutChangeEvent) => {
    setTrackW(e.nativeEvent.layout.width);
  };

  const [isReminderModalOpen, setReminderOpen] = useState(false);

  const badgeStyles = useMemo(() => {
    const bg = hexToRgba(scheme.accentColor, 0.18);
    const border = hexToRgba(scheme.accentColor, 0.35);
    const text = hexToRgba(scheme.accentColor, 0.95);
    return { bg, border, text };
  }, [scheme.accentColor]);

  return (
    <View
      onLayout={onCardLayout}
      className="relative overflow-hidden rounded-2xl border border-slate-600/40 bg-slate-800/40"
      style={{
        ...(Platform.OS === "ios"
          ? {
              shadowColor: "#000",
              shadowOpacity: 0.3,
              shadowRadius: 18,
              shadowOffset: { width: 0, height: 10 },
            }
          : { elevation: 6 }),
      }}
    >
      {/* Subtle hover-like sheen layer (always visible subtly) */}
      <View className="absolute inset-0">
        <G
          colors={["rgba(30,41,59,0.15)", "rgba(30,41,59,0.0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="absolute inset-0"
        />
      </View>

      {/* Progress gradient overlay across the card */}
      <Animated.View style={{ width: overlayW }} className="absolute top-0 bottom-0 left-0 opacity-10">
        <G colors={scheme.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="flex-1" />
      </Animated.View>

      {/* Content row */}
      <View className="relative p-4 flex-row items-start justify-between">
        {/* Left area */}
        <View className="flex-1 flex-row items-start gap-3">
          {/* Toggle completion */}
          <Pressable
            onPress={onToggle}
            accessibilityRole="button"
            accessibilityLabel={habit.completed ? "Mark as incomplete" : "Mark as complete"}
            className="mt-1"
            style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.96 : 1 }] }]}
          >
            {habit.completed ? (
              <View className="rounded-full p-1" style={{ shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 6 }}>
                <G colors={scheme.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="rounded-full p-1">
                  <CheckCircle2 size={22} color="#0F172A" />
                </G>
              </View>
            ) : (
              <Circle size={24} color="#64748B" />
            )}
          </Pressable>

          {/* Text info */}
          <View className="flex-1">
            <Text
              className={`font-semibold text-sm ${
                habit.completed ? "text-slate-500 line-through" : "text-slate-100"
              }`}
              numberOfLines={1}
            >
              {habit.title}
            </Text>
            <Text className="text-xs text-slate-400 mt-0.5" numberOfLines={2}>
              {habit.description}
            </Text>

            {/* Reminder display */}
            {habit.reminder?.enabled && (
              <View className="flex-row items-center gap-1.5 mt-2">
                <Bell size={14} color="#F59E0B" />
                <Text className="text-[12px] text-yellow-400/80">Reminder at {habit.reminder.time}</Text>
              </View>
            )}

            {/* Progress bar */}
            <View className="mt-2.5 space-y-1">
              <View
                onLayout={onTrackLayout}
                className="w-full rounded-full h-1.5 overflow-hidden border border-slate-600/50 bg-slate-700/60"
              >
                <Animated.View style={{ width: barW }} className="h-full">
                  <G colors={scheme.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="h-full" />
                </Animated.View>
              </View>
              <Text className="text-xs text-slate-400">{Math.round(habit.progress)}% complete</Text>
            </View>
          </View>
        </View>

        {/* Right area */}
        <View className="ml-2 items-end gap-2">
          {/* Streak badge */}
          <View
            className="px-2.5 py-1 rounded-full flex-row items-center gap-1"
            style={{
              backgroundColor: badgeStyles.bg,
              borderWidth: 1,
              borderColor: badgeStyles.border,
              minHeight: 26,
            }}
          >
            <Zap size={13} color={badgeStyles.text} />
            <Text style={{ color: badgeStyles.text }} className="text-[12px] font-semibold">
              {habit.streak}
            </Text>
          </View>

          {/* Reminder button */}
          <Pressable
            onPress={() => setReminderOpen(true)}
            className="rounded-lg p-2 border border-slate-600/30 bg-slate-700/30"
            accessibilityRole="button"
            accessibilityLabel="Set reminder"
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1, minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" }]}
            android_ripple={{ color: "rgba(148,163,184,0.2)", borderless: false }}
          >
            {habit.reminder?.enabled ? (
              <Bell size={18} color="#F59E0B" />
            ) : (
              <BellOff size={18} color="#94A3B8" />
            )}
          </Pressable>
        </View>
      </View>

      {/* Reminder Modal (expects RN version with matching props) */}
      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => setReminderOpen(false)}
        habitTitle={habit.title}
        currentReminder={habit.reminder}
        onSave={(reminder) => {
          onReminderUpdate?.(habit.id, reminder);
          setReminderOpen(false);
        }}
      />
    </View>
  );
}