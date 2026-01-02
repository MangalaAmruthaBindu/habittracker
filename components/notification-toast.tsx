import { Bell, X } from "lucide-react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Animated,
    Pressable,
    Text,
    useWindowDimensions,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Types
export type ToastType = "reminder" | "success";

export type Toast = {
  id: string;
  habitTitle: string;
  message: string;
  type: ToastType;
};

// ID generator
let toastSeq = 0;

// Hook: useNotifications
export function useNotifications() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const removeToast = (id: string) => {
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    timers.current.delete(id);
    setToasts((prev) => prev.filter((x) => x.id !== id));
  };

  const showNotification = (
    habitTitle: string,
    message: string,
    type: ToastType = "reminder"
  ) => {
    const id = `toast-${toastSeq++}`;
    const toast: Toast = { id, habitTitle, message, type };
    setToasts((prev) => [...prev, toast]);

    const timeout = setTimeout(() => {
      removeToast(id);
    }, 5000);
    timers.current.set(id, timeout);
  };

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      timers.current.forEach((t) => clearTimeout(t));
      timers.current.clear();
    };
  }, []);

  return { toasts, showNotification, removeToast };
}

// Component: NotificationToasts
export function NotificationToasts({
  toasts,
  removeToast,
}: {
  toasts: Toast[];
  removeToast: (id: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const maxWidth = Math.min(width - 32, 340); // responsive max width

  return (
    <View
      pointerEvents="box-none"
      className="absolute z-40"
      style={{
        right: 16,
        bottom: insets.bottom + 20, // clears iPhone 14 Pro Max home indicator
      }}
    >
      {toasts.map((t, i) => (
        <ToastItem
          // Position newest closer to bottom (same as web)
          key={t.id}
          toast={t}
          onClose={() => removeToast(t.id)}
          style={{ marginTop: i === 0 ? 0 : 10, maxWidth }}
        />
      ))}
    </View>
  );
}

// Single Toast item with enter/exit animation
function ToastItem({
  toast,
  onClose,
  style,
}: {
  toast: Toast;
  onClose: () => void;
  style?: any;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 160, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 18, stiffness: 180 }),
    ]).start();
  }, []);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 140, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 10, duration: 140, useNativeDriver: true }),
    ]).start(onClose);
  };

  const scheme = useMemo(() => getScheme(toast.type), [toast.type]);

  return (
    <Animated.View
      style={[
        { opacity, transform: [{ translateY }] },
        style,
        {
          borderRadius: 12,
          borderWidth: 1,
          borderColor: scheme.border,
          backgroundColor: scheme.bg,
          padding: 12,
        },
      ]}
    >
      <View className="flex-row items-start">
        {/* Icon */}
        <View
          className="rounded-lg"
          style={{ backgroundColor: scheme.iconBg, padding: 8, marginRight: 12 }}
        >
          <Bell size={20} color={scheme.iconColor} />
        </View>

        {/* Text */}
        <View style={{ flex: 1 }}>
          <Text
            className="font-semibold text-sm"
            numberOfLines={1}
            style={{ color: scheme.title }}
          >
            {toast.habitTitle}
          </Text>
          <Text
            className="text-xs mt-1"
            numberOfLines={3}
            style={{ color: scheme.text }}
          >
            {toast.message}
          </Text>
        </View>

        {/* Close */}
        <Pressable
          onPress={handleClose}
          className="rounded"
          style={({ pressed }) => ({
            padding: 4,
            marginLeft: 8,
            opacity: pressed ? 0.7 : 1,
            minWidth: 28,
            minHeight: 28,
            alignItems: "center",
            justifyContent: "center",
          })}
          android_ripple={{ color: "rgba(0,0,0,0.08)", borderless: true }}
          accessibilityRole="button"
          accessibilityLabel="Dismiss notification"
        >
          <X size={16} color={scheme.close} />
        </Pressable>
      </View>
    </Animated.View>
  );
}

// Color schemes (dark-friendly, subtle tints)
function getScheme(type: ToastType) {
  if (type === "reminder") {
    return {
      bg: "rgba(59,130,246,0.12)", // blue-500/12
      border: "rgba(59,130,246,0.35)",
      iconBg: "rgba(59,130,246,0.18)",
      iconColor: "#60A5FA", // blue-400
      title: "#E2E8F0", // slate-200
      text: "#CBD5E1", // slate-300
      close: "#94A3B8", // slate-400
    };
  }
  // success
  return {
    bg: "rgba(16,185,129,0.12)", // emerald-500/12
    border: "rgba(16,185,129,0.35)",
    iconBg: "rgba(16,185,129,0.18)",
    iconColor: "#34D399", // emerald-400
    title: "#E2E8F0",
    text: "#CBD5E1",
    close: "#94A3B8",
  };
}