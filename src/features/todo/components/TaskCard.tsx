import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "@core/providers/ThemeProvider";
import { getPriorityColor } from "../model/todo-priority";
import { formatDueCountdown, getDueState } from "../model/todo-time";
import { TodoTask } from "../model/todo.types";

type TaskCardProps = {
  task: TodoTask;
  onPress?: () => void;
  onToggleDone: () => void;
};

export function TaskCard({ task, onPress, onToggleDone }: TaskCardProps) {
  const { mode, theme } = useAppTheme();
  const isDark = mode === "dark";
  const dueState = getDueState(task.dueAt);
  const pillText = task.isDone ? "Task done" : formatDueCountdown(task.dueAt);
  const pillColor = task.isDone
    ? "#8F96A8"
    : dueState === "overdue"
      ? "#E5484D"
      : getPriorityColor(task.priority, false);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.root,
        {
          backgroundColor: isDark ? "#1E203B" : "#FFFFFF",
          opacity: pressed ? 0.82 : 1,
          shadowOpacity: isDark ? 0 : 0.05,
        },
      ]}
    >
      <Pressable
        accessibilityLabel={task.isDone ? "Mark task active" : "Mark task complete"}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.isDone }}
        onPress={onToggleDone}
        style={[
          styles.check,
          {
            backgroundColor: task.isDone ? theme.colors.text : "transparent",
            borderColor: task.isDone ? theme.colors.text : theme.colors.textMuted,
          },
        ]}
      >
        {task.isDone ? <Text style={styles.checkLabel}>✓</Text> : null}
      </Pressable>

      <View style={styles.copy}>
        <Text
          numberOfLines={2}
          style={[
            styles.title,
            {
              color: task.isDone ? theme.colors.textMuted : theme.colors.text,
              textDecorationLine: task.isDone ? "line-through" : "none",
            },
          ]}
        >
          {task.title}
        </Text>
        <Text style={[styles.meta, { color: theme.colors.textMuted }]}>
          {task.description || `${task.priority} priority`}
        </Text>
      </View>

      <View
        style={[
          styles.timePill,
          {
            backgroundColor: pillColor,
          },
        ]}
      >
        <Text style={styles.timeText}>{pillText}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    borderRadius: 11,
    flexDirection: "row",
    gap: 10,
    height: 55,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 6,
  },
  check: {
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    height: 20,
    justifyContent: "center",
    width: 20,
  },
  checkLabel: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 14,
    fontWeight: "800",
  },
  meta: {
    fontSize: 11,
    marginTop: 3,
    textTransform: "capitalize",
  },
  timePill: {
    borderRadius: 5,
    paddingHorizontal: 7,
    paddingVertical: 5,
  },
  timeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
});
