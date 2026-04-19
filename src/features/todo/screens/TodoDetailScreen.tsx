import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "@shared/components/AppButton";
import { AppHeader } from "@shared/components/AppHeader";
import { Screen } from "@shared/components/Screen";
import { useAppTheme } from "@core/providers/ThemeProvider";
import { TodoStackParamList } from "@core/navigation/types";
import { getPriorityColor } from "../model/todo-priority";
import { formatDeadlineDetail } from "../model/todo-time";
import { useTodoStore } from "../model/todo.store";

type TodoDetailRoute = RouteProp<TodoStackParamList, "TodoDetail">;

export function TodoDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<TodoDetailRoute>();
  const { theme } = useAppTheme();
  const { removeTask, tasks, toggleTask } = useTodoStore();
  const task = tasks.find((item) => item.id === route.params.taskId);

  return (
    <Screen>
      <AppHeader title="Task detail" right={<AppButton variant="secondary" onPress={() => navigation.goBack()}>Back</AppButton>} />
      {task ? (
        <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <View style={styles.priorityBannerRow}>
            <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(task.priority, task.isDone) }]}>
              <Text style={styles.priorityBadgeText}>{task.priority} priority</Text>
            </View>
          </View>
          <Text style={[styles.title, { color: theme.colors.text }]}>{task.title}</Text>
          {task.description ? (
            <Text style={[styles.description, { color: theme.colors.text }]}>{task.description}</Text>
          ) : null}
          <Text style={[styles.meta, { color: theme.colors.textMuted }]}>Deadline: {formatDeadlineDetail(task.dueAt)}</Text>
          <Text style={[styles.meta, { color: theme.colors.textMuted }]}>
            Status: {task.isDone ? "Completed" : "Active"}
          </Text>
          <AppButton onPress={() => toggleTask(task.id)}>{task.isDone ? "Mark active" : "Mark complete"}</AppButton>
          <AppButton variant="secondary" onPress={() => navigation.navigate("TodoEditor", { taskId: task.id })}>
            Edit task
          </AppButton>
          <AppButton
            variant="secondary"
            onPress={() => {
              removeTask(task.id);
              navigation.goBack();
            }}
          >
            Delete task
          </AppButton>
        </View>
      ) : (
        <Text style={{ color: theme.colors.textMuted }}>Task not found.</Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    borderWidth: 1,
    gap: 14,
    padding: 20,
  },
  priorityBannerRow: {
    alignItems: "flex-start",
  },
  priorityBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  priorityBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "capitalize",
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
  },
  meta: {
    fontSize: 15,
  },
  description: {
    fontSize: 16,
    lineHeight: 23,
  },
});
