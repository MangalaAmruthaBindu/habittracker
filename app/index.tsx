import HabitTracker from "@/components/habit-tracker";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { styled } from "nativewind";
import React, { useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

// Enable NativeWind on LinearGradient
const G = styled(LinearGradient);

export default function Index() {
  const insets = useSafeAreaInsets();

  const today = useMemo(() => {
    const now = new Date();
    return now.toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="dark" />

      {/* Gradient header (safe-area aware for iPhone 14 Pro) */}
      <G
        colors={["#A1C4FD", "#C2E9FB"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="px-5 pt-3 pb-6"
      >
        <Text className="text-2xl font-extrabold text-slate-900">
          Habit Tracker — Build Better Habits
        </Text>
        <Text className="text-slate-500 mt-1">{today}</Text>
      </G>

      {/* Content */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 96 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 mt-4">
          {/* Same logic as your Next.js page */}
          <HabitTracker />
        </View>
      </ScrollView>

      {/* Floating + button, placed above home indicator on iPhone 14 Pro */}
      <Pressable
        onPress={() => {
          // TODO: open add-habit modal or navigate
        }}
        className="absolute right-5 rounded-full bg-indigo-500 shadow-lg"
        style={{
          bottom: insets.bottom + 20,
          width: 60,
          height: 60,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <LinearGradient
          colors={["#A78BFA", "#60A5FA"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            borderRadius: 9999,
          }}
        />
        <Text className="text-white text-3xl font-extrabold">+</Text>
      </Pressable>
    </SafeAreaView>
  );
}