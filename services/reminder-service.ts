import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Types
export type Reminder = {
  habitId: string;
  habitTitle: string;
  time: string;   // "HH:mm"
  enabled: boolean;
};

// Internal state
let initialized = false;
let currentRunToken = 0;
let receivedSub: Notifications.Subscription | null = null;
let responseSub: Notifications.Subscription | null = null;

// Track IDs we schedule so we can cancel only ours
const scheduledByHabit = new Map<string, string>(); // habitId -> notificationId

// Setup notifications once
export async function ensureNotificationSetup() {
  if (initialized) return;
  initialized = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

// Ask for permissions if needed
export async function requestPermissions(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") {
    const req = await Notifications.requestPermissionsAsync();
    return req.status === "granted";
  }
  return true;
}

// Public: start reminder service (schedules daily notifications)
// Returns a cleanup function (call this when dependencies change or on unmount)
export function startReminderService(
  reminders: Reminder[],
  onReminder: (habitTitle: string) => void
) {
  const runToken = ++currentRunToken;

  (async () => {
    await ensureNotificationSetup();
    const ok = await requestPermissions();
    if (!ok || runToken !== currentRunToken) return;

    // Cancel previously scheduled notifications for our last run
    await cancelAllTracked();

    // Schedule current reminders
    for (const r of reminders) {
      if (!r.enabled) continue;
      const { hour, minute } = parseHHMM(r.time);
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: `Reminder: ${r.habitTitle}`,
          body: "Time to complete this habit!",
          data: { habitId: r.habitId, habitTitle: r.habitTitle },
        },
        trigger: { hour, minute, repeats: true }, // daily
      });
      // If a newer run started while awaiting, cancel this one
      if (runToken !== currentRunToken) {
        await Notifications.cancelScheduledNotificationAsync(id);
        return;
      }
      scheduledByHabit.set(r.habitId, id);
    }

    // Foreground listener -> trigger in-app toast
    if (receivedSub) receivedSub.remove();
    receivedSub = Notifications.addNotificationReceivedListener((n) => {
      const title =
        (n.request.content.data?.habitTitle as string) ||
        n.request.content.title ||
        "Habit Reminder";
      onReminder(title);
    });

    // Optional: user taps on notification (app opened)
    if (responseSub) responseSub.remove();
    responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as any;
      // You could deep link to the habit detail if you add navigation here.
      // onReminder(data?.habitTitle ?? "Habit Reminder");
    });
  })();

  // Cleanup similar to your web setInterval cleanup
  return () => {
    // Only stop the current active run
    if (runToken === currentRunToken) {
      stopReminderService();
    }
  };
}

// Public: stop reminder service (remove listeners and cancel our scheduled)
export async function stopReminderService() {
  if (receivedSub) {
    receivedSub.remove();
    receivedSub = null;
  }
  if (responseSub) {
    responseSub.remove();
    responseSub = null;
  }
  await cancelAllTracked();
}

// Optional helpers (used elsewhere in your app)
export async function scheduleDailyReminder(
  title: string,
  hour: number,
  minute: number,
  data?: Record<string, any>
) {
  await ensureNotificationSetup();
  const ok = await requestPermissions();
  if (!ok) throw new Error("Notification permission not granted");
  return Notifications.scheduleNotificationAsync({
    content: { title: `Reminder: ${title}`, body: `Time to ${title.toLowerCase()}.`, data },
    trigger: { hour, minute, repeats: true },
  });
}

export async function cancelReminder(notificationId: string) {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {}
}

// Internal utils
function parseHHMM(time: string) {
  const [h, m] = (time || "09:00").split(":").map((n) => parseInt(n, 10));
  const hour = Number.isFinite(h) ? Math.min(Math.max(h, 0), 23) : 9;
  const minute = Number.isFinite(m) ? Math.min(Math.max(m, 0), 59) : 0;
  return { hour, minute };
}

async function cancelAllTracked() {
  const ids = Array.from(scheduledByHabit.values());
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => {})));
  scheduledByHabit.clear();
}