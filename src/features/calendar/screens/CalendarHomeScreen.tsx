import { LinearGradient } from "expo-linear-gradient";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "@core/providers/ThemeProvider";
import { getPriorityColor, getPriorityGradient } from "@features/todo/model/todo-priority";
import { parseDueAt } from "@features/todo/model/todo-time";
import { useTodoStore } from "@features/todo/model/todo.store";

const lightBackground = ["#FFFFFF", "#EFF1F5"] as const;
const darkBackground = ["#171930", "#171930"] as const;
const purple = ["#654EA3", "#EAAFC8"] as const;
const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function CalendarHomeScreen() {
  const { mode, theme } = useAppTheme();
  const { tasks } = useTodoStore();
  const isDark = mode === "dark";
  const ink = isDark ? "#FFFFFF" : "#171930";
  const muted = isDark ? "rgba(255,255,255,0.45)" : "rgba(23,25,48,0.42)";
  const card = isDark ? "#1E203B" : "#FFFFFF";
  const today = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(today));
  const [selectedDate, setSelectedDate] = useState(today);

  const datedTasks = useMemo(
    () =>
      tasks
        .map((task) => {
          const dueDate = parseDueAt(task.dueAt);
          return dueDate ? { task, dueDate } : undefined;
        })
        .filter(Boolean) as Array<{ task: (typeof tasks)[number]; dueDate: Date }>,
    [tasks],
  );

  const monthDays = useMemo(() => buildCalendarDays(currentMonth), [currentMonth]);
  const selectedDayTasks = useMemo(
    () =>
      datedTasks
        .filter(({ dueDate }) => isSameDay(dueDate, selectedDate))
        .sort((left, right) => left.dueDate.getTime() - right.dueDate.getTime()),
    [datedTasks, selectedDate],
  );

  return (
    <LinearGradient colors={isDark ? darkBackground : lightBackground} style={styles.gradient}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: ink }]}>Calendar</Text>
          <View style={styles.headerActions}>
            <Text style={[styles.headerIcon, { color: ink }]}>⌕</Text>
            <Text style={[styles.headerIcon, { color: ink }]}>+</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={[styles.calendarCard, { backgroundColor: card, shadowOpacity: isDark ? 0 : 0.05 }]}>
            <View style={styles.monthHeader}>
              <Pressable onPress={() => setCurrentMonth((value) => addMonths(value, -1))} style={styles.monthAction}>
                <Text style={[styles.monthActionText, { color: muted }]}>‹</Text>
              </Pressable>
              <Text style={[styles.monthTitle, { color: ink }]}>
                {currentMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
              </Text>
              <Pressable onPress={() => setCurrentMonth((value) => addMonths(value, 1))} style={styles.monthAction}>
                <Text style={[styles.monthActionText, { color: muted }]}>›</Text>
              </Pressable>
            </View>

            <View style={styles.weekHeader}>
              {weekDays.map((day) => (
                <Text key={day} style={[styles.weekLabel, { color: muted }]}>
                  {day}
                </Text>
              ))}
            </View>

            <View style={styles.grid}>
              {monthDays.map((day) => {
                const dayTasks = datedTasks.filter(({ dueDate }) => isSameDay(dueDate, day.date));
                const count = dayTasks.length;
                const isSelected = isSameDay(day.date, selectedDate);
                const dayMarkerColor = getDayMarkerColor(dayTasks);

                return (
                  <Pressable
                    key={day.key}
                    onPress={() => setSelectedDate(day.date)}
                    style={styles.dayCell}
                  >
                    <View style={styles.dayCellInner}>
                      {isSelected ? <LinearGradient colors={purple} style={styles.selectedDay} /> : null}
                      <Text
                        style={[
                          styles.dayNumber,
                          {
                            color: isSelected ? "#FFFFFF" : day.isCurrentMonth ? ink : muted,
                          },
                        ]}
                      >
                        {day.date.getDate()}
                      </Text>
                      {count > 0 ? (
                        <View
                          style={[
                            styles.dayMarker,
                            {
                              backgroundColor: isSelected ? "#FFFFFF" : dayMarkerColor,
                            },
                          ]}
                        />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: isDark ? "rgba(255,255,255,0.07)" : "rgba(23,25,48,0.07)" }]} />

          <View style={styles.taskHeader}>
            <View>
              <Text style={[styles.taskHeaderTitle, { color: ink }]}>
                {selectedDate.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
              </Text>
              <Text style={[styles.taskHeaderSubtitle, { color: muted }]}>
                {selectedDayTasks.length} task{selectedDayTasks.length === 1 ? "" : "s"}
              </Text>
            </View>
          </View>

          <View style={styles.taskList}>
            {selectedDayTasks.length > 0 ? (
              selectedDayTasks.map(({ dueDate, task }, index) => (
                <View
                  key={task.id}
                  style={[styles.taskCard, { backgroundColor: card, shadowOpacity: isDark ? 0 : 0.05 }]}
                >
                  <LinearGradient
                    colors={getPriorityGradient(task.priority)}
                    style={styles.taskCardRail}
                  />
                  <View style={styles.taskCardCopy}>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.taskCardTitle,
                        { color: task.isDone ? muted : ink },
                        { textDecorationLine: task.isDone ? "line-through" : "none" },
                      ]}
                    >
                      {task.title}
                    </Text>
                    <Text numberOfLines={1} style={[styles.taskCardMeta, { color: muted }]}>
                      {task.description || `${task.priority} priority`}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.taskCardTimePill,
                      { backgroundColor: getPriorityColor(task.priority, task.isDone) },
                    ]}
                  >
                    <Text style={styles.taskCardTime}>{formatTimeRange(dueDate)}</Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={[styles.emptyState, { backgroundColor: card, shadowOpacity: isDark ? 0 : 0.04 }]}>
                <Text style={[styles.emptyTitle, { color: ink }]}>No tasks on this day</Text>
                <Text style={[styles.emptyDescription, { color: muted }]}>
                  Add a deadline to a task and it will appear here.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function buildCalendarDays(month: Date) {
  const start = startOfMonth(month);
  const firstWeekDay = (start.getDay() + 6) % 7;
  const gridStart = new Date(start);
  gridStart.setDate(start.getDate() - firstWeekDay);

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);

    return {
      key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
      date,
      isCurrentMonth: date.getMonth() === month.getMonth(),
    };
  });
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, value: number) {
  return new Date(date.getFullYear(), date.getMonth() + value, 1);
}

function isSameDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

function formatTimeRange(date: Date) {
  const end = new Date(date);
  end.setMinutes(end.getMinutes() + 60);

  return `${formatTime(date)} - ${formatTime(end)}`;
}

function formatTime(date: Date) {
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getDayMarkerColor(dayTasks: Array<{ task: { priority: "low" | "medium" | "high"; isDone: boolean } }>) {
  if (dayTasks.length === 0) {
    return "#EAAFC8";
  }

  const priorityOrder = { high: 3, medium: 2, low: 1 } as const;
  const topTask = [...dayTasks].sort((left, right) => {
    const leftScore = left.task.isDone ? 0 : priorityOrder[left.task.priority];
    const rightScore = right.task.isDone ? 0 : priorityOrder[right.task.priority];

    return rightScore - leftScore;
  })[0];

  return getPriorityColor(topTask.task.priority, topTask.task.isDone);
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  title: {
    fontSize: 31,
    fontWeight: "900",
    letterSpacing: 0,
  },
  headerActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 18,
  },
  headerIcon: {
    fontSize: 28,
    fontWeight: "300",
    lineHeight: 30,
  },
  content: {
    paddingBottom: 26,
    paddingTop: 24,
  },
  calendarCard: {
    borderRadius: 12,
    marginHorizontal: 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 18,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 12,
  },
  monthHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  monthAction: {
    alignItems: "center",
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  monthActionText: {
    fontSize: 28,
    fontWeight: "300",
    lineHeight: 28,
  },
  monthTitle: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0,
  },
  weekHeader: {
    flexDirection: "row",
    marginBottom: 10,
  },
  weekLabel: {
    flex: 1,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0,
    textAlign: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.2857%",
  },
  dayCellInner: {
    alignItems: "center",
    height: 48,
    justifyContent: "center",
    position: "relative",
  },
  selectedDay: {
    borderRadius: 14,
    bottom: 5,
    left: 5,
    position: "absolute",
    right: 5,
    top: 5,
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0,
  },
  dayMarker: {
    borderRadius: 3,
    height: 6,
    marginTop: 4,
    width: 6,
  },
  divider: {
    height: 1,
    marginHorizontal: 20,
    marginTop: 24,
  },
  taskHeader: {
    marginHorizontal: 20,
    marginTop: 22,
  },
  taskHeaderTitle: {
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 0,
  },
  taskHeaderSubtitle: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0,
    marginTop: 3,
  },
  taskList: {
    gap: 12,
    marginHorizontal: 20,
    marginTop: 14,
  },
  taskCard: {
    borderRadius: 11,
    minHeight: 72,
    overflow: "hidden",
    paddingBottom: 14,
    paddingLeft: 18,
    paddingRight: 14,
    paddingTop: 14,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 6,
  },
  taskCardRail: {
    bottom: 0,
    left: 0,
    position: "absolute",
    top: 0,
    width: 3,
  },
  taskCardCopy: {
    paddingRight: 100,
  },
  taskCardTitle: {
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 0,
  },
  taskCardMeta: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0,
    marginTop: 4,
  },
  taskCardTime: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  taskCardTimePill: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    position: "absolute",
    right: 14,
    top: 14,
  },
  emptyState: {
    borderRadius: 11,
    paddingHorizontal: 16,
    paddingVertical: 18,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0,
  },
  emptyDescription: {
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 18,
    marginTop: 6,
  },
});
