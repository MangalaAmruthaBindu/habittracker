import { LinearGradient } from "expo-linear-gradient";
import { Award, BarChart3, Flame, Target } from "lucide-react-native";
import { styled } from "nativewind";
import React, { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";

// Enable NativeWind on LinearGradient
const G = styled(LinearGradient);

// Types (subset required by this component)
export type HabitColor = "blue" | "green" | "orange" | "purple";
export type Habit = {
  id: string;
  title: string;
  color: HabitColor;
  streak: number;
  dailyHistory: boolean[]; // last 30 days, false/true
};

const colorMap: Record<HabitColor, string> = {
  blue: "#60A5FA",
  green: "#4ADE80",
  orange: "#FB923C",
  purple: "#C084FC",
};

const tintMap: Record<
  HabitColor,
  { bg: string; border: string; text: string }
> = {
  blue: { bg: "rgba(59,130,246,0.10)", border: "rgba(59,130,246,0.30)", text: "#93C5FD" },
  green: { bg: "rgba(16,185,129,0.10)", border: "rgba(16,185,129,0.30)", text: "#86EFAC" },
  orange: { bg: "rgba(249,115,22,0.10)", border: "rgba(249,115,22,0.30)", text: "#FDBA74" },
  purple: { bg: "rgba(168,85,247,0.10)", border: "rgba(168,85,247,0.30)", text: "#D8B4FE" },
};

export default function StatisticsDashboard({ habits }: { habits: Habit[] }) {
  // Weekly data for past 4 weeks (using first 28 entries of dailyHistory)
  const weeklyData = useMemo(() => {
    const weeks = Array.from({ length: 4 }, (_, weekIndex) => {
      const weekStart = weekIndex * 7;
      const weekEnd = weekStart + 7;
      const completedInWeek = habits.reduce((total, habit) => {
        const weekHabits = habit.dailyHistory.slice(weekStart, weekEnd);
        return total + weekHabits.filter(Boolean).length;
      }, 0);
      const possibleInWeek = habits.length * 7;
      const percentage =
        possibleInWeek === 0 ? 0 : Math.round((completedInWeek / possibleInWeek) * 100);
      return {
        week: `Week ${4 - weekIndex}`,
        completed: completedInWeek,
        total: possibleInWeek,
        percentage,
      };
    }).reverse();
    return weeks;
  }, [habits]);

  // Habit completion percentages (30 days)
  const habitStats = useMemo(
    () =>
      habits.map((habit) => {
        const len = habit.dailyHistory.length || 1;
        const completion = Math.round(
          (habit.dailyHistory.filter(Boolean).length / len) * 100
        );
        return { name: habit.title, completion, color: habit.color };
      }),
    [habits]
  );

  // Best streaks (top 3)
  const bestStreaks = useMemo(
    () => habits.slice().sort((a, b) => b.streak - a.streak).slice(0, 3),
    [habits]
  );

  // Overall stats
  const { totalCompleted, overallCompletion, bestOverallStreak } = useMemo(() => {
    const totalCompleted = habits.reduce(
      (sum, habit) => sum + habit.dailyHistory.filter(Boolean).length,
      0
    );
    const totalPossible = habits.length * 30 || 1;
    const overallCompletion = Math.round((totalCompleted / totalPossible) * 100);
    const bestOverallStreak = Math.max(0, ...habits.map((h) => h.streak));
    return { totalCompleted, overallCompletion, bestOverallStreak };
  }, [habits]);

  // Daily progress last 30 days (per day how many habits completed)
  const dailyData = useMemo(() => {
    const days = 30;
    return Array.from({ length: days }, (_, i) => {
      const completed = habits.reduce((sum, habit) => sum + (habit.dailyHistory[i] ? 1 : 0), 0);
      return { day: i + 1, completed, max: habits.length };
    });
  }, [habits]);

  const maxDaily = useMemo(
    () => Math.max(1, ...dailyData.map((d) => d.completed)),
    [dailyData]
  );

  return (
    <View className="px-6 pt-8 pb-24 gap-8">
      {/* Stats Overview */}
      <View className="gap-4">
        {/* Overall Completion */}
        <G
          colors={["rgba(51,65,85,0.5)", "rgba(31,41,55,0.6)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="rounded-2xl p-6"
          style={{
            borderWidth: 1,
            borderColor: "rgba(59,130,246,0.20)", // blue-500/20
          }}
        >
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-sm font-light text-slate-400 uppercase tracking-wider">
                Overall Completion
              </Text>
              <Text className="text-3xl font-bold mt-2" style={{ color: "#93C5FD" }}>
                {overallCompletion}%
              </Text>
            </View>
            <Target size={40} color="rgba(96,165,250,0.3)" />
          </View>
        </G>

        {/* Total Completed */}
        <G
          colors={["rgba(51,65,85,0.5)", "rgba(31,41,55,0.6)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="rounded-2xl p-6"
          style={{
            borderWidth: 1,
            borderColor: "rgba(16,185,129,0.20)", // green-500/20
          }}
        >
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-sm font-light text-slate-400 uppercase tracking-wider">
                Total Completed
              </Text>
              <Text className="text-3xl font-bold mt-2" style={{ color: "#86EFAC" }}>
                {totalCompleted}
              </Text>
            </View>
            <Award size={40} color="rgba(52,211,153,0.3)" />
          </View>
        </G>

        {/* Best Streak */}
        <G
          colors={["rgba(51,65,85,0.5)", "rgba(31,41,55,0.6)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="rounded-2xl p-6"
          style={{
            borderWidth: 1,
            borderColor: "rgba(234,179,8,0.20)", // yellow-500/20
          }}
        >
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-sm font-light text-slate-400 uppercase tracking-wider">
                Best Streak
              </Text>
              <Text className="text-3xl font-bold mt-2" style={{ color: "#FDE68A" }}>
                {bestOverallStreak} days
              </Text>
            </View>
            <Flame size={40} color="rgba(250,204,21,0.3)" />
          </View>
        </G>
      </View>

      {/* Weekly Progress (Last 4 Weeks) */}
      <G
        colors={["rgba(51,65,85,0.5)", "rgba(31,41,55,0.6)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="rounded-2xl p-6"
        style={{ borderWidth: 1, borderColor: "rgba(51,65,85,0.5)" }}
      >
        <View className="flex-row items-center gap-2 mb-6">
          <BarChart3 size={20} color="#F59E0B" />
          <Text className="text-lg font-semibold text-slate-100">
            Weekly Progress (Last 4 Weeks)
          </Text>
        </View>

        <View className="gap-4">
          {weeklyData.map((week, idx) => (
            <View key={`${week.week}-${idx}`} className="gap-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-medium text-slate-300">{week.week}</Text>
                <Text className="text-sm font-bold" style={{ color: "#F59E0B" }}>
                  {week.percentage}%
                </Text>
              </View>

              <View className="w-full rounded-full h-3 overflow-hidden" style={{ borderWidth: 1, borderColor: "rgba(71,85,105,0.5)", backgroundColor: "rgba(51,65,85,0.6)" }}>
                <View style={{ width: `${week.percentage}%` }} className="h-full rounded-full overflow-hidden">
                  <G colors={["#F59E0B", "#FB923C"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="h-full" />
                </View>
              </View>

              <Text className="text-xs text-slate-400">
                {week.completed} of {week.total} habits completed
              </Text>
            </View>
          ))}
        </View>
      </G>

      {/* Habit Completion Rates */}
      <G
        colors={["rgba(51,65,85,0.5)", "rgba(31,41,55,0.6)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="rounded-2xl p-6"
        style={{ borderWidth: 1, borderColor: "rgba(51,65,85,0.5)" }}
      >
        <Text className="text-lg font-semibold mb-6 text-slate-100">
          Habit Completion Rates
        </Text>
        <View className="gap-4">
          {habitStats.map((habit, index) => (
            <View key={`${habit.name}-${index}`} className="gap-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-medium text-slate-300">{habit.name}</Text>
                <Text className="text-sm font-bold text-slate-200">{habit.completion}%</Text>
              </View>
              <View
                className="w-full rounded-full h-2.5 overflow-hidden"
                style={{ borderWidth: 1, borderColor: "rgba(71,85,105,0.5)", backgroundColor: "rgba(51,65,85,0.6)" }}
              >
                <View
                  className="h-full rounded-full"
                  style={{ backgroundColor: colorMap[habit.color], width: `${habit.completion}%` }}
                />
              </View>
            </View>
          ))}
        </View>
      </G>

      {/* Top Streaks */}
      <G
        colors={["rgba(51,65,85,0.5)", "rgba(31,41,55,0.6)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="rounded-2xl p-6"
        style={{ borderWidth: 1, borderColor: "rgba(51,65,85,0.5)" }}
      >
        <View className="flex-row items-center gap-2 mb-6">
          <Flame size={20} color="#F59E0B" />
          <Text className="text-lg font-semibold text-slate-100">Top Streaks</Text>
        </View>

        <View className="gap-3">
          {bestStreaks.length > 0 ? (
            bestStreaks.map((habit, index) => {
              const tint = tintMap[habit.color];
              return (
                <View
                  key={habit.id}
                  className="flex-row items-center justify-between p-4 rounded-xl"
                  style={{ backgroundColor: tint.bg, borderWidth: 1, borderColor: tint.border }}
                >
                  <View className="flex-row items-center gap-3">
                    <Text className="text-2xl">
                      {index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉"}
                    </Text>
                    <View>
                      <Text className="font-medium text-sm" style={{ color: tint.text }}>
                        {habit.title}
                      </Text>
                      <Text className="text-xs" style={{ color: "rgba(226,232,240,0.7)" }}>
                        Rank #{index + 1}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <Text className="text-2xl font-bold" style={{ color: tint.text }}>
                      {habit.streak}
                    </Text>
                    <Text className="text-lg">🔥</Text>
                  </View>
                </View>
              );
            })
          ) : (
            <Text className="text-center text-slate-400 py-4">No streaks yet</Text>
          )}
        </View>
      </G>

      {/* Daily Progress (Last 30 Days) */}
      <G
        colors={["rgba(51,65,85,0.5)", "rgba(31,41,55,0.6)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="rounded-2xl p-6"
        style={{ borderWidth: 1, borderColor: "rgba(51,65,85,0.5)" }}
      >
        <Text className="text-lg font-semibold mb-6 text-slate-100">
          Daily Progress (30 Days)
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="pb-2">
          <View className="flex-row gap-1 min-w-min">
            {dailyData.map((day, idx) => (
              <View key={`day-${idx}`} className="items-center gap-2">
                {/* Column of segments, bottom-aligned */}
                <View
                  style={{ height: 128, flexDirection: "column-reverse" }}
                  className="gap-[2px]"
                >
                  {Array.from({ length: maxDaily }).map((_, barIdx) => {
                    const active = barIdx < day.completed;
                    return (
                      <View
                        key={`seg-${idx}-${barIdx}`}
                        className="w-6 rounded-t-sm"
                        style={{
                          height: 4,
                          backgroundColor: active ? "#FB923C" : "rgba(51,65,85,0.5)",
                        }}
                      />
                    );
                  })}
                </View>
                <Text className="text-xs text-slate-400 font-medium">
                  {String(day.day).padStart(2, "0")}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>

        <Text className="text-xs text-slate-400 mt-4">
          Each bar represents one day. Height shows how many habits were completed that day.
        </Text>
      </G>
    </View>
  );
}