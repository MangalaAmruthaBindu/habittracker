import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Bell, X } from "lucide-react-native";
import { styled } from "nativewind";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Animated,
    Modal,
    Platform,
    Pressable,
    Switch,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const G = styled(LinearGradient);
const AView = Animated.createAnimatedComponent(View);

export type Reminder = { time: string; enabled: boolean };

type ReminderModalProps = {
  isOpen: boolean;
  onClose: () => void;
  habitTitle: string;
  currentReminder?: Reminder;
  onSave: (reminder: Reminder) => void;
};

// Helpers
function parseTimeToDate(time: string | undefined, fallback = "09:00") {
  const [h, m] = (time ?? fallback).split(":").map((n) => parseInt(n, 10));
  const d = new Date();
  d.setHours(isNaN(h) ? 9 : h, isNaN(m) ? 0 : m, 0, 0);
  return d;
}

function format24Hr(d: Date) {
  const hr = `${d.getHours()}`.padStart(2, "0");
  const min = `${d.getMinutes()}`.padStart(2, "0");
  return `${hr}:${min}`;
}

export default function ReminderModal({
  isOpen,
  onClose,
  habitTitle,
  currentReminder,
  onSave,
}: ReminderModalProps) {
  const insets = useSafeAreaInsets();

  const [enabled, setEnabled] = useState<boolean>(currentReminder?.enabled ?? false);
  const [timeDate, setTimeDate] = useState<Date>(() => parseTimeToDate(currentReminder?.time));

  // Animate in/out
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    if (isOpen) {
      // Reset state from props when opening
      setEnabled(currentReminder?.enabled ?? false);
      setTimeDate(parseTimeToDate(currentReminder?.time));

      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 160, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 18, stiffness: 180 }),
      ]).start();
    } else {
      opacity.setValue(0);
      translateY.setValue(18);
    }
  }, [isOpen]);

  const save = () => {
    onSave({ time: format24Hr(timeDate), enabled });
    close();
  };

  const close = () => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 140, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 18, duration: 140, useNativeDriver: true }),
    ]).start(onClose);
  };

  const onTimeChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === "android") {
      if (event.type === "dismissed") return;
      if (date) setTimeDate(date);
    } else {
      if (date) setTimeDate(date);
    }
  };

  const infoText = useMemo(
    () =>
      enabled
        ? `You'll get a notification at ${format24Hr(timeDate)} every day for this habit.`
        : "Enable notifications to receive reminders for this habit.",
    [enabled, timeDate]
  );

  if (!isOpen) return null;

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="none"
      onRequestClose={close}
      statusBarTranslucent
    >
      {/* Backdrop with blur */}
      <Pressable onPress={close} className="absolute inset-0" accessibilityRole="button" accessibilityLabel="Close">
        <BlurView intensity={40} tint="dark" style={{ flex: 1 }}>
          <Animated.View
            style={{
              flex: 1,
              backgroundColor: opacity.interpolate({
                inputRange: [0, 1],
                outputRange: ["rgba(0,0,0,0)", "rgba(0,0,0,0.55)"],
              }),
            }}
          />
        </BlurView>
      </Pressable>

      {/* Centered card */}
      <View className="flex-1 items-center justify-center px-4">
        <AView
          style={{ opacity, transform: [{ translateY }] }}
          className="w-full max-w-[420px]"
        >
          <G
            colors={["#0F172A", "#0B1220"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="rounded-3xl p-5 border border-slate-700/40"
            style={{
              paddingBottom: Math.max(insets.bottom, 16),
            }}
          >
            {/* Header */}
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-3">
                <View className="p-2.5 rounded-lg" style={{ backgroundColor: "rgba(245,158,11,0.15)" }}>
                  <Bell size={20} color="#F59E0B" />
                </View>
                <View>
                  <Text className="font-bold text-slate-100">Set Reminder</Text>
                  <Text className="text-sm text-slate-400">{habitTitle}</Text>
                </View>
              </View>

              <Pressable onPress={close} className="p-2 rounded-full" accessibilityRole="button" accessibilityLabel="Close">
                <X size={20} color="#94A3B8" />
              </Pressable>
            </View>

            {/* Toggle */}
            <View className="mt-5 flex-row items-center justify-between">
              <Text className="font-medium text-slate-100">{enabled ? "Enabled" : "Disabled"}</Text>
              <Switch
                value={enabled}
                onValueChange={setEnabled}
                thumbColor={"#ffffff"}
                trackColor={{ false: "#CBD5E1", true: "#F59E0B" }}
              />
            </View>

            {/* Time Picker */}
            {enabled && (
              <View className="mt-5">
                <Text className="text-sm font-medium text-slate-100 mb-2">Reminder Time</Text>
                <View className="rounded-2xl border border-slate-700 bg-slate-800/60 p-2">
                  <DateTimePicker
                    value={timeDate}
                    mode="time"
                    onChange={onTimeChange}
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    // 24-hour display preference
                    is24Hour
                  />
                </View>
              </View>
            )}

            {/* Info */}
            <View className="mt-5 rounded-xl p-4 border" style={{ backgroundColor: "rgba(59,130,246,0.12)", borderColor: "rgba(59,130,246,0.35)" }}>
              <Text className="text-sm" style={{ color: "#E2E8F0" }}>
                {infoText}
              </Text>
            </View>

            {/* Buttons */}
            <View className="flex-row gap-3 pt-5">
              <Pressable
                onPress={close}
                className="flex-1 px-4 py-3 rounded-xl border border-slate-600 bg-slate-800/40"
              >
                <Text className="text-center text-slate-200 font-medium">Cancel</Text>
              </Pressable>

              <Pressable onPress={save} className="flex-1 rounded-xl overflow-hidden">
                <G
                  colors={["#F59E0B", "#FB923C"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  className="px-4 py-3 rounded-xl"
                  style={{
                    shadowColor: "#F59E0B",
                    shadowOpacity: 0.25,
                    shadowRadius: 12,
                    shadowOffset: { width: 0, height: 4 },
                    elevation: 6,
                  }}
                >
                  <Text className="text-center text-slate-900 font-semibold">Save</Text>
                </G>
              </Pressable>
            </View>
          </G>
        </AView>
      </View>
    </Modal>
  );
}