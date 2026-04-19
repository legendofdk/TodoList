import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { useEffect, useMemo, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppButton } from "@shared/components/AppButton";
import { AppHeader } from "@shared/components/AppHeader";
import { useAppTheme } from "@core/providers/ThemeProvider";
import { TodoStackParamList } from "@core/navigation/types";
import { getPriorityColor } from "../model/todo-priority";
import { formatDeadlineFieldLabel, parseDueAt } from "../model/todo-time";
import { useTodoStore } from "../model/todo.store";
import { TodoCreateMode, TodoPriority } from "../model/todo.types";

type TodoEditorRoute = RouteProp<TodoStackParamList, "TodoEditor">;

type ProjectTaskDraft = {
  id: string;
  title: string;
  priority: TodoPriority;
  dueAt?: string;
};

export function TodoEditorScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<TodoEditorRoute>();
  const { mode: themeMode, theme } = useAppTheme();
  const { addProject, addTask, projects, tasks, updateProject, updateTask } = useTodoStore();
  const task = useMemo(() => tasks.find((item) => item.id === route.params?.taskId), [route.params?.taskId, tasks]);
  const project = useMemo(
    () => projects.find((item) => item.id === route.params?.projectId),
    [projects, route.params?.projectId],
  );
  const projectTasks = useMemo(
    () => (project ? tasks.filter((item) => item.projectId === project.id) : []),
    [project, tasks],
  );
  const mode: TodoCreateMode = route.params?.mode || "single";
  const isEditingTask = Boolean(task);
  const isEditingProject = Boolean(project && mode === "project" && !task);
  const isEditing = isEditingTask || isEditingProject;
  const initialTitle = task?.title ?? (isEditingProject ? project?.name ?? "" : "");
  const initialDescription = task?.description ?? (isEditingProject ? project?.description ?? "" : "");
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [projectTaskDrafts, setProjectTaskDrafts] = useState<ProjectTaskDraft[]>(() => [createProjectTaskDraft()]);
  const [priority, setPriority] = useState<TodoPriority>(task?.priority || "medium");
  const [deadlineAt, setDeadlineAt] = useState(task?.dueAt);
  const [isDeadlinePickerOpen, setIsDeadlinePickerOpen] = useState(false);
  const [editingProjectTaskId, setEditingProjectTaskId] = useState<string | null>(null);
  const editorTitle = isEditingTask
    ? "Edit task"
    : isEditingProject
      ? "Edit project"
      : mode === "project"
        ? "New project"
        : "New task";
  const helperCopy =
    isEditingProject
      ? "Update the project details here. Project checklist items stay attached to it."
      : mode === "project"
        ? "Projects create a top card and starter tasks below. You can edit each task before creating the project."
        : project
          ? "This task will be added to the current project. You can still choose its priority."
        : "Single task is the quickest way to capture one item.";

  const handleSave = () => {
    const nextTitle = title.trim();

    if (!nextTitle) {
      return;
    }

    const input = {
      title: nextTitle,
      description: description.trim() || undefined,
      priority,
      projectId: route.params?.projectId,
      dueAt: deadlineAt,
    };

    if (isEditingProject && project) {
      updateProject(project.id, {
        name: nextTitle,
        description: description.trim() || undefined,
      });
    } else if (task) {
      updateTask(task.id, input);
    } else if (mode === "project") {
      addProject({
        name: nextTitle,
        description: input.description,
        tasks: projectTaskDrafts.map((item) => ({
          title: item.title,
          priority: item.priority,
          dueAt: item.dueAt,
        })),
      });
    } else {
      addTask(input);
    }

    navigation.goBack();
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={12}
        style={styles.keyboardView}
      >
        <TouchableWithoutFeedback accessible={false} onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            onScrollBeginDrag={Keyboard.dismiss}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.topActions}>
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => navigation.goBack()} style={styles.backAction}>
                <Text style={[styles.backText, { color: theme.colors.textMuted }]}>Back</Text>
              </Pressable>
              <View style={styles.doneAction}>
                <AppButton onPress={handleSave}>
                  {isEditing ? "Save" : mode === "project" ? "Create" : "Save"}
                </AppButton>
              </View>
            </View>
            <AppHeader title={editorTitle} />
            <Text style={[styles.helperCopy, { color: theme.colors.textMuted }]}>{helperCopy}</Text>
            <TextInput
              autoFocus
              blurOnSubmit
              onChangeText={setTitle}
              onSubmitEditing={Keyboard.dismiss}
              placeholder={mode === "project" ? "Project name" : "Task title"}
              placeholderTextColor={theme.colors.textMuted}
              returnKeyType="done"
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  color: theme.colors.text,
                },
              ]}
              value={title}
            />
            <TextInput
              multiline
              onChangeText={setDescription}
              placeholder={mode === "project" ? "What is this project about?" : "Description"}
              placeholderTextColor={theme.colors.textMuted}
              returnKeyType="done"
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  color: theme.colors.text,
                },
              ]}
              value={description}
            />
            {!isEditingProject && mode === "single" ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setIsDeadlinePickerOpen(true)}
                style={[
                  styles.input,
                  styles.deadlineField,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <View style={styles.deadlineFieldCopy}>
                  <Text style={[styles.deadlineLabel, { color: theme.colors.textMuted }]}>Deadline</Text>
                  <Text style={[styles.deadlineValue, { color: deadlineAt ? theme.colors.text : theme.colors.textMuted }]}>
                    {formatDeadlineFieldLabel(deadlineAt)}
                  </Text>
                </View>
                <Text style={[styles.deadlineAction, { color: theme.colors.textMuted }]}>
                  {deadlineAt ? "Change" : "Pick"}
                </Text>
              </Pressable>
            ) : null}
            {mode === "single" || isEditingTask ? (
              <View style={styles.priorityRow}>
                {(["low", "medium", "high"] as const).map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setPriority(item)}
                    style={[
                      styles.priorityChip,
                      {
                        backgroundColor: priority === item ? getPriorityColor(item) : theme.colors.surfaceMuted,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.priorityText,
                        {
                          color: priority === item ? "#FFFFFF" : theme.colors.textMuted,
                        },
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : isEditingProject ? (
              <View style={[styles.projectTasksCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                <View style={styles.projectTasksHeader}>
                  <Text style={[styles.projectTasksTitle, { color: theme.colors.text }]}>Project checklist</Text>
                  <Text style={[styles.projectTasksCount, { color: theme.colors.textMuted }]}>
                    {projectTasks.length} item{projectTasks.length === 1 ? "" : "s"}
                  </Text>
                </View>
                <View style={styles.projectTaskActions}>
                  <AppButton onPress={() => navigation.push("TodoEditor", { mode: "single", projectId: project?.id })}>
                    Add task
                  </AppButton>
                </View>
                {projectTasks.length > 0 ? (
                  <View style={styles.projectTasksList}>
                    {projectTasks.map((item) => (
                      <Pressable
                        key={item.id}
                        onPress={() => navigation.push("TodoEditor", { taskId: item.id, projectId: project?.id })}
                        style={[styles.projectTaskRow, { borderBottomColor: theme.colors.border }]}
                      >
                        <View
                          style={[
                            styles.projectTaskDot,
                              {
                                backgroundColor: getPriorityColor(item.priority, item.isDone),
                              },
                            ]}
                        />
                        <View style={styles.projectTaskCopy}>
                          <Text numberOfLines={1} style={[styles.projectTaskTitle, { color: theme.colors.text }]}>
                            {item.title}
                          </Text>
                          <Text numberOfLines={1} style={[styles.projectTaskMeta, { color: theme.colors.textMuted }]}>
                            {item.isDone ? "Completed" : "Active"}
                          </Text>
                        </View>
                        <Text style={[styles.projectTaskEdit, { color: theme.colors.textMuted }]}>Edit</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : (
                  <Text style={[styles.projectTasksEmpty, { color: theme.colors.textMuted }]}>
                    This project does not have tasks yet.
                  </Text>
                )}
              </View>
            ) : (
              <View style={styles.projectDraftSection}>
                <View style={styles.projectDraftHeader}>
                  <Text style={[styles.projectDraftTitle, { color: theme.colors.text }]}>Starter tasks</Text>
                  <AppButton
                    variant="secondary"
                    onPress={() => setProjectTaskDrafts((items) => [...items, createProjectTaskDraft()])}
                  >
                    Add task
                  </AppButton>
                </View>
                <View style={styles.projectDraftList}>
                  {projectTaskDrafts.map((item, index) => (
                    <View
                      key={item.id}
                      style={[styles.projectDraftCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
                    >
                      <View style={styles.projectDraftCardHeader}>
                        <Text style={[styles.projectDraftCardTitle, { color: theme.colors.text }]}>Task {index + 1}</Text>
                        {projectTaskDrafts.length > 1 ? (
                          <Pressable
                            accessibilityRole="button"
                            onPress={() =>
                              setProjectTaskDrafts((items) => items.filter((draft) => draft.id !== item.id))
                            }
                          >
                            <Text style={[styles.projectDraftRemove, { color: theme.colors.textMuted }]}>Remove</Text>
                          </Pressable>
                        ) : null}
                      </View>
                      <TextInput
                        onChangeText={(value) =>
                          setProjectTaskDrafts((items) =>
                            items.map((draft) => (draft.id === item.id ? { ...draft, title: value } : draft)),
                          )
                        }
                        placeholder="Task title"
                        placeholderTextColor={theme.colors.textMuted}
                        style={[
                          styles.input,
                          styles.projectDraftInput,
                          {
                            backgroundColor: theme.colors.background,
                            borderColor: theme.colors.border,
                            color: theme.colors.text,
                          },
                        ]}
                        value={item.title}
                      />
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                          setEditingProjectTaskId(item.id);
                          setDeadlineAt(item.dueAt);
                          setIsDeadlinePickerOpen(true);
                        }}
                        style={[
                          styles.input,
                          styles.deadlineField,
                          styles.projectDraftInput,
                          {
                            backgroundColor: theme.colors.background,
                            borderColor: theme.colors.border,
                          },
                        ]}
                      >
                        <View style={styles.deadlineFieldCopy}>
                          <Text style={[styles.deadlineLabel, { color: theme.colors.textMuted }]}>Deadline</Text>
                          <Text style={[styles.deadlineValue, { color: item.dueAt ? theme.colors.text : theme.colors.textMuted }]}>
                            {formatDeadlineFieldLabel(item.dueAt)}
                          </Text>
                        </View>
                        <Text style={[styles.deadlineAction, { color: theme.colors.textMuted }]}>
                          {item.dueAt ? "Change" : "Pick"}
                        </Text>
                      </Pressable>
                      <View style={styles.priorityRow}>
                        {(["low", "medium", "high"] as const).map((level) => (
                          <Pressable
                            key={level}
                            onPress={() =>
                              setProjectTaskDrafts((items) =>
                                items.map((draft) => (draft.id === item.id ? { ...draft, priority: level } : draft)),
                              )
                            }
                            style={[
                              styles.priorityChip,
                              {
                                backgroundColor: item.priority === level ? getPriorityColor(level) : theme.colors.surfaceMuted,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.priorityText,
                                {
                                  color: item.priority === level ? "#FFFFFF" : theme.colors.textMuted,
                                },
                              ]}
                            >
                              {level}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
      <DeadlinePickerModal
        isDark={themeMode === "dark"}
        onClose={() => setIsDeadlinePickerOpen(false)}
        onConfirm={(value) => {
          if (editingProjectTaskId) {
            setProjectTaskDrafts((items) =>
              items.map((item) => (item.id === editingProjectTaskId ? { ...item, dueAt: value } : item)),
            );
          } else {
            setDeadlineAt(value);
          }
          setEditingProjectTaskId(null);
          setIsDeadlinePickerOpen(false);
        }}
        onClear={() => {
          if (editingProjectTaskId) {
            setProjectTaskDrafts((items) =>
              items.map((item) => (item.id === editingProjectTaskId ? { ...item, dueAt: undefined } : item)),
            );
          } else {
            setDeadlineAt(undefined);
          }
          setEditingProjectTaskId(null);
          setIsDeadlinePickerOpen(false);
        }}
        initialValue={editingProjectTaskId ? projectTaskDrafts.find((item) => item.id === editingProjectTaskId)?.dueAt : deadlineAt}
        visible={isDeadlinePickerOpen}
      />
    </SafeAreaView>
  );
}

type DeadlinePickerModalProps = {
  visible: boolean;
  initialValue?: string;
  isDark: boolean;
  onClose: () => void;
  onConfirm: (value: string) => void;
  onClear: () => void;
};

function DeadlinePickerModal({ initialValue, isDark, onClear, onClose, onConfirm, visible }: DeadlinePickerModalProps) {
  const initialDate = useMemo(() => getInitialDeadlineDate(initialValue), [initialValue]);
  const [selectedDateKey, setSelectedDateKey] = useState(formatDateKey(initialDate));
  const [selectedTime, setSelectedTime] = useState(formatTimeKey(initialDate));
  const [expandedField, setExpandedField] = useState<"date" | "time" | null>(null);
  const dates = useMemo(() => buildDateOptions(), []);
  const times = useMemo(() => buildTimeOptions(selectedDateKey), [selectedDateKey]);
  const panel = isDark ? "#1E203B" : "#FFFFFF";
  const ink = isDark ? "#FFFFFF" : "#171930";
  const muted = isDark ? "#BAC2CB" : "#7E8498";
  const chipFill = isDark ? "rgba(255,255,255,0.08)" : "#F0F1F8";

  useEffect(() => {
    if (!visible) {
      return;
    }

    const nextDate = getInitialDeadlineDate(initialValue);
    setSelectedDateKey(formatDateKey(nextDate));
    setSelectedTime(formatTimeKey(nextDate));
    setExpandedField("date");
  }, [initialValue, visible]);

  useEffect(() => {
    if (times.length === 0) {
      return;
    }

    if (!times.includes(selectedTime)) {
      setSelectedTime(times[0]);
    }
  }, [selectedTime, times]);

  const selectedDateOption = dates.find((item) => item.key === selectedDateKey) || dates[0];

  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible={visible}>
      <Pressable style={styles.pickerScrim} onPress={onClose}>
        <Pressable style={[styles.pickerSheet, { backgroundColor: panel }]} onPress={(event) => event.stopPropagation()}>
          <View style={[styles.sheetHandle, { backgroundColor: isDark ? "#616579" : "#B7BAC2" }]} />
          <View style={styles.pickerHeader}>
            <Text style={[styles.pickerTitle, { color: ink }]}>Select deadline</Text>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={onClose}>
              <Text style={[styles.pickerClose, { color: muted }]}>Close</Text>
            </Pressable>
          </View>

          <Text style={[styles.pickerLabel, { color: muted }]}>Date</Text>
          <Pressable
            onPress={() => setExpandedField((value) => (value === "date" ? null : "date"))}
            style={[styles.dropdownTrigger, { backgroundColor: chipFill }]}
          >
            <View>
              <Text style={[styles.dropdownLabel, { color: muted }]}>Date</Text>
              <Text style={[styles.dropdownValue, { color: ink }]}>
                {selectedDateOption.primary}, {selectedDateOption.secondary}
              </Text>
            </View>
            <Text style={[styles.dropdownChevron, { color: muted }]}>{expandedField === "date" ? "˄" : "˅"}</Text>
          </Pressable>
          {expandedField === "date" ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              style={[styles.dropdownMenu, { backgroundColor: chipFill }]}
              contentContainerStyle={styles.dropdownMenuContent}
            >
              {dates.map((item) => {
                const isSelected = selectedDateKey === item.key;

                return (
                  <Pressable
                    key={item.key}
                    onPress={() => {
                      setSelectedDateKey(item.key);
                      setExpandedField(null);
                    }}
                    style={[
                      styles.dropdownOption,
                      isSelected && { backgroundColor: isDark ? "rgba(255,255,255,0.12)" : "#FFFFFF" },
                    ]}
                  >
                    <Text style={[styles.dropdownOptionPrimary, { color: ink }]}>{item.primary}</Text>
                    <Text style={[styles.dropdownOptionSecondary, { color: muted }]}>{item.secondary}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          <Text style={[styles.pickerLabel, { color: muted }]}>Time</Text>
          <Pressable
            onPress={() => setExpandedField((value) => (value === "time" ? null : "time"))}
            style={[styles.dropdownTrigger, { backgroundColor: chipFill }]}
          >
            <View>
              <Text style={[styles.dropdownLabel, { color: muted }]}>Time</Text>
              <Text style={[styles.dropdownValue, { color: ink }]}>{selectedTime}</Text>
            </View>
            <Text style={[styles.dropdownChevron, { color: muted }]}>{expandedField === "time" ? "˄" : "˅"}</Text>
          </Pressable>
          {expandedField === "time" ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              style={[styles.dropdownMenu, { backgroundColor: chipFill }]}
              contentContainerStyle={styles.dropdownMenuContent}
            >
              {times.map((time) => {
                const isSelected = selectedTime === time;

                return (
                  <Pressable
                    key={time}
                    onPress={() => {
                      setSelectedTime(time);
                      setExpandedField(null);
                    }}
                    style={[
                      styles.dropdownOption,
                      styles.dropdownTimeOption,
                      isSelected && { backgroundColor: isDark ? "rgba(255,255,255,0.12)" : "#FFFFFF" },
                    ]}
                  >
                    <Text style={[styles.dropdownOptionPrimary, { color: ink }]}>{time}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          <View style={styles.pickerActions}>
            <AppButton variant="secondary" onPress={onClear}>Clear</AppButton>
            <AppButton onPress={() => onConfirm(composeDeadline(selectedDateKey, selectedTime))}>Apply</AppButton>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function buildDateOptions() {
  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + index);

    return {
      key: formatDateKey(date),
      primary: index === 0 ? "Today" : index === 1 ? "Tomorrow" : date.toLocaleDateString(undefined, { weekday: "short" }),
      secondary: date.toLocaleDateString(undefined, { day: "2-digit", month: "short" }),
    };
  });
}

function buildTimeOptions(selectedDateKey: string) {
  const allTimes = Array.from({ length: 24 }, (_, index) => {
    const hour = String(index).padStart(2, "0");

    return [`${hour}:00`, `${hour}:30`];
  }).flat();

  const todayKey = formatDateKey(new Date());

  if (selectedDateKey !== todayKey) {
    return allTimes;
  }

  const minimum = roundToNextHalfHour(new Date());

  return allTimes.filter((time) => {
    const [hours, minutes] = time.split(":").map(Number);
    const candidate = new Date();
    candidate.setSeconds(0, 0);
    candidate.setHours(hours, minutes, 0, 0);

    return candidate.getTime() >= minimum.getTime();
  });
}

function getInitialDeadlineDate(value?: string) {
  const parsed = parseDueAt(value);
  const minimum = roundToNextHalfHour(new Date());

  if (parsed && parsed.getTime() >= minimum.getTime()) {
    return parsed;
  }

  return minimum;
}

function roundToNextHalfHour(date: Date) {
  const next = new Date(date);
  next.setSeconds(0, 0);

  const minutes = next.getMinutes();

  if (minutes === 0 || minutes === 30) {
    return next;
  }

  next.setMinutes(minutes < 30 ? 30 : 60, 0, 0);

  return next;
}

function createProjectTaskDraft(): ProjectTaskDraft {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: "",
    priority: "medium",
  };
}

function formatDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatTimeKey(date: Date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function composeDeadline(dateKey: string, time: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date(year, month - 1, day, hours, minutes, 0, 0);

  return date.toISOString();
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
  topActions: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 8,
    paddingTop: 8,
  },
  backAction: {
    justifyContent: "center",
    minHeight: 36,
    paddingRight: 12,
  },
  backText: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0,
  },
  doneAction: {
    minWidth: 96,
  },
  helperCopy: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0,
    lineHeight: 19,
    marginBottom: 14,
    marginTop: 4,
  },
  deadlineHelp: {
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 18,
    marginBottom: 16,
    marginTop: -4,
  },
  projectDraftSection: {
    gap: 12,
  },
  projectDraftHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  projectDraftTitle: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0,
  },
  projectDraftList: {
    gap: 12,
  },
  projectDraftCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  projectDraftCardHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  projectDraftCardTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  projectDraftRemove: {
    fontSize: 12,
    fontWeight: "700",
  },
  projectDraftInput: {
    marginBottom: 12,
  },
  deadlineField: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  deadlineFieldCopy: {
    flex: 1,
    minWidth: 0,
  },
  deadlineLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0,
    marginBottom: 3,
    textTransform: "uppercase",
  },
  deadlineValue: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0,
  },
  deadlineAction: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0,
  },
  input: {
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    marginBottom: 16,
    minHeight: 56,
    paddingHorizontal: 14,
  },
  textArea: {
    minHeight: 120,
    paddingTop: 14,
    textAlignVertical: "top",
  },
  listInput: {
    minHeight: 160,
    paddingTop: 14,
    textAlignVertical: "top",
  },
  projectTasksCard: {
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
    padding: 14,
  },
  projectTasksHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  projectTasksTitle: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0,
  },
  projectTasksCount: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0,
    textTransform: "uppercase",
  },
  projectTasksList: {
    gap: 10,
  },
  projectTaskActions: {
    marginBottom: 12,
  },
  projectTaskRow: {
    alignItems: "center",
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 10,
    minHeight: 48,
    paddingVertical: 8,
  },
  projectTaskDot: {
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  projectTaskCopy: {
    flex: 1,
    minWidth: 0,
  },
  projectTaskTitle: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0,
  },
  projectTaskMeta: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 2,
  },
  projectTaskEdit: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0,
  },
  projectTasksEmpty: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
  },
  priorityRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  priorityChip: {
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  priorityText: {
    fontSize: 13,
    fontWeight: "900",
    textTransform: "capitalize",
  },
  pickerScrim: {
    backgroundColor: "rgba(23,25,48,0.36)",
    flex: 1,
    justifyContent: "flex-end",
  },
  pickerSheet: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    maxHeight: "78%",
    paddingBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  sheetHandle: {
    alignSelf: "center",
    borderRadius: 2,
    height: 4,
    marginBottom: 16,
    width: 78,
  },
  pickerHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  pickerTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 0,
  },
  pickerClose: {
    fontSize: 14,
    fontWeight: "700",
  },
  pickerLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0,
    marginBottom: 10,
    textTransform: "uppercase",
  },
  dropdownTrigger: {
    alignItems: "center",
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    minHeight: 58,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  dropdownLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0,
    marginBottom: 4,
    textTransform: "uppercase",
  },
  dropdownValue: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0,
  },
  dropdownChevron: {
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 12,
  },
  dropdownMenu: {
    borderRadius: 8,
    marginBottom: 16,
    maxHeight: 220,
  },
  dropdownMenuContent: {
    padding: 8,
  },
  dropdownOption: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownTimeOption: {
    alignItems: "center",
  },
  dropdownOptionPrimary: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0,
  },
  dropdownOptionSecondary: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 3,
  },
  pickerActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 22,
  },
});
