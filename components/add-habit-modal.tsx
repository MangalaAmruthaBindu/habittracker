import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Sparkles, X } from "lucide-react-native";
import { styled } from "nativewind";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Animated,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const G = styled(LinearGradient);
const AView = Animated.createAnimatedComponent(View);

export type HabitColor = "blue" | "green" | "orange" | "purple";
export type Habit = {
  title: string;
  description: string;
  progress: number;
  color: HabitColor;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (habit: Habit) => void;
};

// Gradients for color swatches
const colorOptions: Array<{
  value: HabitColor;
  label: string;
  colors: [string, string];
}> = [
  { value: "blue", label: "Blue", colors: ["#60A5FA", "#22D3EE"] },     // from-blue-400 to-cyan-400
  { value: "green", label: "Green", colors: ["#34D399", "#10B981"] },   // from-green-400 to-emerald-400
  { value: "orange", label: "Orange", colors: ["#FB923C", "#F59E0B"] }, // from-orange-400 to-amber-400
  { value: "purple", label: "Purple", colors: ["#A78BFA", "#EC4899"] }, // from-purple-400 to-pink-400
];

export default function AddHabitModal({ isOpen, onClose, onAdd }: Props) {
  const insets = useSafeAreaInsets();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<HabitColor>("blue");

  // Animations for fade + slide up
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    if (isOpen) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 160, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 18, stiffness: 180 }),
      ]).start();
    } else {
      opacity.setValue(0);
      translateY.setValue(24);
    }
  }, [isOpen]);

  const handleCreate = () => {
    if (title.trim()) {
      onAdd({ title: title.trim(), description: description.trim(), progress: 0, color });
      setTitle("");
      setDescription("");
      setColor("blue");
      onClose();
    }
  };

  const handleClose = () => {
    // Animate out, then close
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 140, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 24, duration: 140, useNativeDriver: true }),
    ]).start(onClose);
  };

  const sheetPaddingBottom = useMemo(() => Math.max(insets.bottom, 16), [insets.bottom]);

  return (
    <Modal visible={isOpen} animationType="none" transparent onRequestClose={handleClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        {/* Backdrop with blur + tap to close */}
        <Pressable onPress={handleClose} className="absolute inset-0" accessible={false}>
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

        {/* Bottom sheet container */}
        <AView
          style={{
            transform: [{ translateY }],
          }}
          className="mt-auto w-full px-3"
        >
          <G
            colors={["#0F172A", "#0B1220"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="w-full rounded-t-3xl p-5 border border-slate-700/40"
            style={{
              paddingBottom: sheetPaddingBottom,
            }}
          >
            {/* Header */}
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Sparkles size={20} color="#F59E0B" />
                <Text className="text-xl font-bold text-slate-100">Create Habit</Text>
              </View>

              <Pressable
                onPress={handleClose}
                className="p-2 rounded-full"
                android_ripple={{ color: "rgba(148,163,184,0.2)", borderless: true }}
              >
                <X size={20} color="#94A3B8" />
              </Pressable>
            </View>

            {/* Inputs */}
            <View className="mt-5">
              <Text className="text-sm font-medium text-slate-300 mb-2">Habit Name</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Morning Run"
                placeholderTextColor="#64748B"
                autoFocus
                returnKeyType="next"
                className="w-full px-4 py-3 rounded-xl border border-slate-600/50 bg-slate-800/60 text-slate-100"
              />
            </View>

            <View className="mt-4">
              <Text className="text-sm font-medium text-slate-300 mb-2">Description</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="e.g., 5 km run in the park"
                placeholderTextColor="#64748B"
                returnKeyType="done"
                className="w-full px-4 py-3 rounded-xl border border-slate-600/50 bg-slate-800/60 text-slate-100"
              />
            </View>

            {/* Color picker */}
            <View className="mt-5">
              <Text className="text-sm font-medium text-slate-300 mb-3">Choose Color</Text>
              <View className="flex-row gap-3">
                {colorOptions.map((option) => (
                  <Pressable
                    key={option.value}
                    onPress={() => setColor(option.value)}
                    style={({ pressed }) => ({
                      transform: [{ scale: pressed ? 1.08 : color === option.value ? 1.08 : 1 }],
                    })}
                    className="w-12 h-12 rounded-full"
                    accessibilityRole="button"
                    accessibilityLabel={`Select ${option.label} color`}
                  >
                    <G
                      colors={option.colors}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      className="flex-1 rounded-full"
                      style={{
                        borderWidth: color === option.value ? 2 : 1,
                        borderColor: color === option.value ? "#FFFFFF" : "rgba(100,116,139,0.3)",
                        shadowColor: "#F59E0B",
                        shadowOpacity: color === option.value ? 0.3 : 0,
                        shadowRadius: 8,
                        shadowOffset: { width: 0, height: 2 },
                        elevation: color === option.value ? 6 : 0,
                      }}
                    />
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Actions */}
            <View className="flex-row gap-3 pt-5">
              <Pressable
                onPress={handleClose}
                className="flex-1 px-4 py-3 rounded-xl border border-slate-600/50 bg-slate-800/40"
              >
                <Text className="text-center text-slate-300 font-medium">Cancel</Text>
              </Pressable>

              <Pressable onPress={handleCreate} className="flex-1 rounded-xl overflow-hidden">
                <G
                  colors={["#F59E0B", "#FB923C"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  className="px-4 py-3 rounded-xl"
                  style={{
                    shadowColor: "#F59E0B",
                    shadowOpacity: 0.3,
                    shadowRadius: 12,
                    shadowOffset: { width: 0, height: 4 },
                    elevation: 6,
                  }}
                >
                  <Text className="text-center text-slate-900 font-extrabold">Create</Text>
                </G>
              </Pressable>
            </View>
          </G>
        </AView>
      </KeyboardAvoidingView>
    </Modal>
  );
}