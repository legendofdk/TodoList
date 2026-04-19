import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { EmptyState } from "@shared/components/EmptyState";
import { useAppTheme } from "@core/providers/ThemeProvider";
import { TaskCard } from "../components/TaskCard";
import { useTodoStore } from "../model/todo.store";
import { TodoCreateMode } from "../model/todo.types";

const lightBackground = ["#FFFFFF", "#EFF1F5"] as const;
const darkBackground = ["#171930", "#171930"] as const;
const purpleCard = ["#654EA3", "#EAAFC8"] as const;
const slateCard = ["#C6CBD6", "#99A3B8"] as const;
const orangeChip = ["#FFC92C", "#FD9371"] as const;
const blueChip = ["#266ED7", "#4D8AEB"] as const;

export function TodoHomeScreen() {
  const navigation = useNavigation<any>();
  const { theme, mode } = useAppTheme();
  const { projects, tasks, toggleTask } = useTodoStore();
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const [isSearching, setIsSearching] = useState(false);
  const [isCreateMenuOpen, setIsCreateMenuOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>();
  const [query, setQuery] = useState("");

  const activeCount = useMemo(() => tasks.filter((task) => !task.isDone).length, [tasks]);
  const isDark = mode === "dark";
  const ink = isDark ? "#FFFFFF" : "#171930";

  const visibleTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesProject = !selectedProjectId || task.projectId === selectedProjectId;
      const matchesFilter =
        filter === "all" || (filter === "active" && !task.isDone) || (filter === "done" && task.isDone);
      const matchesQuery =
        !normalizedQuery ||
        task.title.toLowerCase().includes(normalizedQuery) ||
        task.description?.toLowerCase().includes(normalizedQuery);

      return matchesProject && matchesFilter && matchesQuery;
    });
  }, [filter, query, selectedProjectId, tasks]);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId),
    [projects, selectedProjectId],
  );
  const selectedProjectActiveCount = useMemo(
    () => tasks.filter((task) => task.projectId === selectedProjectId && !task.isDone).length,
    [selectedProjectId, tasks],
  );
  const taskSections = useMemo(() => {
    const singleTasks = visibleTasks.filter((task) => !task.projectId);
    const sections: Array<{ id: string; title: string; subtitle: string; tasks: typeof visibleTasks }> = [];

    if (singleTasks.length > 0) {
      sections.push({
        id: "single-tasks",
        title: "Single tasks",
        subtitle: `${singleTasks.length} item${singleTasks.length === 1 ? "" : "s"}`,
        tasks: singleTasks,
      });
    }

    projects.forEach((project) => {
      const projectTasks = visibleTasks.filter((task) => task.projectId === project.id);

      if (projectTasks.length === 0) {
        return;
      }

      sections.push({
        id: project.id,
        title: project.name,
        subtitle: `${projectTasks.length} item${projectTasks.length === 1 ? "" : "s"}`,
        tasks: projectTasks,
      });
    });

    return sections;
  }, [projects, visibleTasks]);
  const summaryCards = useMemo(() => {
    const cards: Array<{
      id: string;
      title: string;
      subtitle: string;
      value: string;
      meta: string;
      isSelected?: boolean;
      onPress?: () => void;
    }> = [
      {
        id: "overview-open",
        title: "Tasks left",
        subtitle: selectedProject ? "All open tasks" : "Current overview",
        value: `${activeCount}`,
        meta: "Open",
        isSelected: !selectedProjectId,
        onPress: () => setSelectedProjectId(undefined),
      },
    ];

    projects.forEach((project) => {
      const count = tasks.filter((task) => task.projectId === project.id && !task.isDone).length;

      cards.push({
        id: project.id,
        title: project.name,
        subtitle: project.description || "Project",
        value: `${count}`,
        meta: "Left",
        isSelected: selectedProjectId === project.id,
        onPress: () => setSelectedProjectId((value) => (value === project.id ? undefined : project.id)),
      });
    });

    return cards;
  }, [activeCount, projects, selectedProject, selectedProjectId, tasks]);

  const handleCreateMode = (nextMode: TodoCreateMode) => {
    setIsCreateMenuOpen(false);
    navigation.push("TodoEditor", {
      mode: nextMode,
      projectId: nextMode === "project" ? undefined : selectedProjectId,
    });
  };

  return (
    <LinearGradient colors={isDark ? darkBackground : lightBackground} style={styles.gradient}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: ink }]}>ToDo</Text>
          <View style={styles.headerActions}>
            <Pressable
              accessibilityLabel="Search tasks"
              onPress={() => {
                setIsSearching(true);
                setQuery("");
              }}
              style={styles.iconButton}
            >
              <Text style={[styles.icon, { color: ink }]}>⌕</Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Add task"
              onPress={() => setIsCreateMenuOpen(true)}
              style={styles.iconButton}
            >
              <Text style={[styles.icon, { color: ink }]}>+</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <ScrollView
            contentContainerStyle={styles.summaryTrack}
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {summaryCards.map((card) => {
              return (
                <SummaryCard
                  key={card.id}
                  colors={card.isSelected ? purpleCard : slateCard}
                  disabled={false}
                  isSelected={Boolean(card.isSelected)}
                  meta={card.meta}
                  onPress={card.onPress}
                  subtitle={card.subtitle}
                  title={card.title}
                  value={card.value}
                />
              );
            })}
          </ScrollView>

          <View style={[styles.divider, { backgroundColor: isDark ? "rgba(255,255,255,0.07)" : "rgba(23,25,48,0.07)" }]} />

          <View style={styles.taskArea}>
            {selectedProject ? (
              <View style={styles.projectContext}>
                <View style={styles.projectContextHeader}>
                  <View style={styles.projectContextCopy}>
                    <Text style={[styles.projectContextLabel, { color: theme.colors.textMuted }]}>Project checklist</Text>
                    <Text style={[styles.projectContextTitle, { color: ink }]}>{selectedProject.name}</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => navigation.navigate("TodoEditor", { mode: "project", projectId: selectedProject.id })}
                    style={[styles.projectEditChip, { backgroundColor: theme.colors.surfaceMuted }]}
                  >
                    <Text style={[styles.projectEditText, { color: ink }]}>Edit</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionCopy}>
                <Text style={[styles.sectionTitle, { color: ink }]}>Task list</Text>
                <Text style={[styles.sectionSubtitle, { color: theme.colors.textMuted }]}>
                  Single tasks and project tasks
                </Text>
              </View>
              <View style={styles.filters}>
                {(["all", "active", "done"] as const).map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setFilter(item)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: filter === item ? ink : theme.colors.surfaceMuted,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        {
                          color: filter === item ? theme.colors.background : theme.colors.textMuted,
                        },
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.taskList}>
              {taskSections.length > 0 ? (
                taskSections.map((section) => (
                  <View key={section.id} style={styles.taskSection}>
                    <View style={styles.taskSectionHeader}>
                      <Text style={[styles.taskSectionTitle, { color: ink }]}>{section.title}</Text>
                      <Text style={[styles.taskSectionMeta, { color: theme.colors.textMuted }]}>{section.subtitle}</Text>
                    </View>
                    <View style={styles.taskSectionList}>
                      {section.tasks.map((item) => (
                        <TaskCard
                          key={item.id}
                          task={item}
                          onPress={() => navigation.navigate("TodoDetail", { taskId: item.id })}
                          onToggleDone={() => toggleTask(item.id)}
                        />
                      ))}
                    </View>
                  </View>
                ))
              ) : (
                <EmptyState title="No tasks found" description="Use + to create a task or change the filter." />
              )}
            </View>
          </View>
        </ScrollView>

        <CreateModeSheet
          isDark={isDark}
          onClose={() => setIsCreateMenuOpen(false)}
          onSelect={handleCreateMode}
          visible={isCreateMenuOpen}
        />
        <SearchOverlay
          isDark={isDark}
          onChangeQuery={setQuery}
          onClose={() => {
            setIsSearching(false);
            setQuery("");
          }}
          onSelectTask={(taskId) => {
            setIsSearching(false);
            navigation.navigate("TodoDetail", { taskId });
          }}
          query={query}
          results={visibleTasks}
          visible={isSearching}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

type SummaryCardProps = {
  colors: readonly [string, string];
  disabled: boolean;
  title: string;
  subtitle: string;
  value: string;
  meta: string;
  isSelected: boolean;
  onPress?: () => void;
};

function SummaryCard({ colors, disabled, isSelected, onPress, title, subtitle, value, meta }: SummaryCardProps) {
  return (
    <Pressable disabled={!onPress} onPress={onPress}>
      <LinearGradient
        colors={colors}
        style={[styles.summaryCard, disabled && styles.summaryCardDark, isSelected && styles.summaryCardSelected]}
      >
        <Text numberOfLines={2} style={styles.cardTitle}>
          {title}
        </Text>
        <Text numberOfLines={1} style={styles.cardSubtitle}>
          {subtitle}
        </Text>
        <View style={styles.cardFooter}>
          <LinearGradient colors={orangeChip} style={styles.statChip}>
            <Text style={styles.statValue}>{value}</Text>
          </LinearGradient>
          <LinearGradient colors={blueChip} style={styles.timeChip}>
            <Text style={styles.chipText}>{meta}</Text>
          </LinearGradient>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

type CreateModeSheetProps = {
  visible: boolean;
  isDark: boolean;
  onClose: () => void;
  onSelect: (mode: TodoCreateMode) => void;
};

const createModes: Array<{ mode: TodoCreateMode; title: string; description: string }> = [
  {
    mode: "single",
    title: "Add single task",
    description: "Create one standalone task for quick capture.",
  },
  {
    mode: "project",
    title: "Add full project",
    description: "Create a project card with a starter task checklist.",
  },
];

function CreateModeSheet({ visible, isDark, onClose, onSelect }: CreateModeSheetProps) {
  const ink = isDark ? "#FFFFFF" : "#171930";
  const muted = isDark ? "#BAC2CB" : "#6D7480";

  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible={visible}>
      <Pressable style={styles.modalScrim} onPress={onClose}>
        <Pressable style={[styles.createSheet, { backgroundColor: isDark ? "#1E203B" : "#FFFFFF" }]}>
          <View style={[styles.sheetHandle, { backgroundColor: isDark ? "#616579" : "#B7BAC2" }]} />
          {createModes.map((item) => (
            <Pressable key={item.mode} onPress={() => onSelect(item.mode)} style={styles.createModeRow}>
              <View style={styles.createIcon}>
                <CreateModeIcon mode={item.mode} />
              </View>
              <View style={styles.createCopy}>
                <Text style={[styles.createTitle, { color: ink }]}>{item.title}</Text>
                <Text style={[styles.createDescription, { color: muted }]}>{item.description}</Text>
              </View>
            </Pressable>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function CreateModeIcon({ mode }: { mode: TodoCreateMode }) {
  if (mode === "single") {
    return (
      <Svg height={30} viewBox="0 0 30 30" width={30}>
        <Path
          d="M7 15.4L12.2 20.6L23.5 9.4"
          fill="none"
          stroke="#FFFFFF"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.4}
        />
      </Svg>
    );
  }

  return (
    <Svg height={31} viewBox="0 0 31 31" width={31}>
      <Path
        d="M8.3 22.7L10.5 17.6L15.6 20.1L11.1 25.3C10.1 26.5 8.2 25.9 8.1 24.3L8.3 22.7Z"
        fill="#FFFFFF"
      />
      <Path
        d="M14.2 17.2C14.6 12.1 17.5 7.2 23.9 4.3C24.8 3.9 25.7 4.8 25.3 5.7C22.4 12.1 17.5 15 12.4 15.4L10.4 17.4L12.2 19.2L14.2 17.2Z"
        fill="#FFFFFF"
      />
      <Circle cx={20.5} cy={9.8} fill="#3B3D52" r={2.2} />
      <Path
        d="M10 13.6L6.4 13.9C5.6 14 5.2 13 5.8 12.5L9.8 9.2C10.8 8.4 12.1 8.1 13.3 8.4L15.2 8.9C13.9 10.2 12.8 11.8 12 13.6H10Z"
        fill="#FFFFFF"
      />
      <Path
        d="M17.4 21L17.1 24.6C17 25.4 18 25.8 18.5 25.2L21.8 21.2C22.6 20.2 22.9 18.9 22.6 17.7L22.1 15.8C20.8 17.1 19.2 18.2 17.4 19V21Z"
        fill="#FFFFFF"
      />
    </Svg>
  );
}

type SearchOverlayProps = {
  visible: boolean;
  query: string;
  isDark: boolean;
  results: ReturnType<typeof useTodoStore>["tasks"];
  onChangeQuery: (value: string) => void;
  onClose: () => void;
  onSelectTask: (taskId: string) => void;
};

function SearchOverlay({ isDark, onChangeQuery, onClose, onSelectTask, query, results, visible }: SearchOverlayProps) {
  const ink = isDark ? "#FFFFFF" : "#171930";
  const muted = isDark ? "#BAC2CB" : "#7E8498";
  const panel = isDark ? "#1E203B" : "#FFFFFF";
  const inputFill = isDark ? "rgba(255,255,255,0.08)" : "#F0F1F8";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(23,25,48,0.06)";

  return (
    <Modal animationType="fade" onRequestClose={onClose} transparent visible={visible}>
      <Pressable style={styles.searchScrim} onPress={onClose}>
        <Pressable style={[styles.searchPanel, { backgroundColor: panel }]} onPress={(event) => event.stopPropagation()}>
          <View style={styles.searchRow}>
            <View style={[styles.searchInputWrap, { backgroundColor: inputFill }]}>
              <Text style={[styles.searchGlyph, { color: muted }]}>⌕</Text>
              <TextInput
                autoFocus
                onChangeText={onChangeQuery}
                placeholder="Search"
                placeholderTextColor={muted}
                returnKeyType="search"
                style={[styles.searchInput, { color: ink }]}
                value={query}
              />
            </View>
            <Pressable accessibilityLabel="Close search" hitSlop={8} onPress={onClose} style={styles.searchCloseButton}>
              <Text style={[styles.searchCloseText, { color: ink }]}>×</Text>
            </Pressable>
          </View>

          {query.trim().length === 0 ? (
            <View style={styles.searchEmptyState}>
              <View style={[styles.searchIllustration, { backgroundColor: panel, borderColor: border }]}>
                <View style={[styles.searchIllustrationBar, { backgroundColor: inputFill }]}>
                  <Text style={[styles.searchIllustrationGlyph, { color: muted }]}>⌕</Text>
                </View>
                <View style={styles.searchIllustrationList}>
                  {[0, 1, 2].map((item) => (
                    <View key={item} style={[styles.searchIllustrationItem, { borderBottomColor: border }]}>
                      <LinearGradient
                        colors={item === 0 ? orangeChip : item === 1 ? blueChip : purpleCard}
                        style={styles.searchIllustrationThumb}
                      />
                      <View style={styles.searchIllustrationText}>
                        <View style={[styles.searchIllustrationLine, styles.searchIllustrationLineWide, { backgroundColor: inputFill }]} />
                        <View style={[styles.searchIllustrationLine, { backgroundColor: inputFill }]} />
                      </View>
                    </View>
                  ))}
                </View>
              </View>
              <Text style={[styles.searchEmptyTitle, { color: ink }]}>Start your ToDo search</Text>
              <Text style={[styles.searchEmptyDescription, { color: muted }]}>
                Type a task name or note to find what you need quickly.
              </Text>
            </View>
          ) : results.length > 0 ? (
            <View style={styles.searchResults}>
              {results.slice(0, 6).map((task) => (
                <Pressable
                  key={task.id}
                  style={[styles.searchResultCard, { borderColor: border }]}
                  onPress={() => onSelectTask(task.id)}
                >
                  <View
                    style={[
                      styles.searchResultDot,
                      { backgroundColor: task.isDone ? "#8F96A8" : task.priority === "high" ? "#FD9371" : task.priority === "medium" ? "#FFC92C" : "#4D8AEB" },
                    ]}
                  />
                  <View style={styles.searchResultCopy}>
                    <Text numberOfLines={1} style={[styles.searchResultTitle, { color: ink }]}>
                      {task.title}
                    </Text>
                    <Text numberOfLines={1} style={[styles.searchResultSubtitle, { color: muted }]}>
                      {task.description || (task.isDone ? "Completed task" : "Open task")}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.searchEmptyState}>
              <Text style={[styles.searchEmptyTitle, { color: ink }]}>No matching tasks</Text>
              <Text style={[styles.searchEmptyDescription, { color: muted }]}>
                Try another keyword or switch the current filter.
              </Text>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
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
  iconButton: {
    alignItems: "center",
    height: 28,
    justifyContent: "center",
    width: 28,
  },
  icon: {
    fontSize: 28,
    fontWeight: "300",
    lineHeight: 30,
  },
  content: {
    paddingBottom: 26,
    paddingTop: 24,
  },
  summaryTrack: {
    gap: 15,
    paddingHorizontal: 20,
  },
  summaryCard: {
    borderRadius: 11,
    height: 137,
    justifyContent: "space-between",
    overflow: "hidden",
    paddingHorizontal: 18,
    paddingVertical: 25,
    width: 184,
  },
  summaryCardDark: {
    opacity: 0.42,
  },
  summaryCardSelected: {
    borderColor: "#FFFFFF",
    borderWidth: 2,
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 18,
  },
  cardSubtitle: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 11,
    fontWeight: "700",
  },
  cardFooter: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  statChip: {
    alignItems: "center",
    borderRadius: 8,
    height: 37,
    justifyContent: "center",
    width: 37,
  },
  statValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
  },
  timeChip: {
    borderRadius: 7,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  chipText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
  divider: {
    height: 1,
    marginHorizontal: 20,
    marginTop: 1,
  },
  taskArea: {
    marginHorizontal: 20,
    marginTop: 22,
  },
  sectionCopy: {
    flex: 1,
    minWidth: 0,
    paddingRight: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 0,
  },
  sectionSubtitle: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0,
    marginTop: 3,
  },
  projectContext: {
    marginBottom: 14,
  },
  projectContextHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  projectContextCopy: {
    flex: 1,
    minWidth: 0,
    paddingRight: 12,
  },
  projectContextLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0,
    marginBottom: 4,
    textTransform: "uppercase",
  },
  projectContextTitle: {
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 0,
  },
  projectEditChip: {
    alignItems: "center",
    borderRadius: 8,
    justifyContent: "center",
    minHeight: 32,
    paddingHorizontal: 12,
  },
  projectEditText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0,
  },
  sectionHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  filters: {
    flexDirection: "row",
    gap: 6,
  },
  filterChip: {
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  filterText: {
    fontSize: 11,
    fontWeight: "900",
    textTransform: "capitalize",
  },
  taskList: {
    gap: 14,
  },
  taskSection: {
    gap: 10,
  },
  taskSectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  taskSectionTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 0,
  },
  taskSectionMeta: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0,
    textTransform: "uppercase",
  },
  taskSectionList: {
    gap: 10,
  },
  modalScrim: {
    backgroundColor: "rgba(0,0,0,0.16)",
    flex: 1,
    justifyContent: "flex-end",
  },
  searchScrim: {
    backgroundColor: "rgba(23,25,48,0.36)",
    flex: 1,
    justifyContent: "flex-start",
    paddingHorizontal: 8,
    paddingTop: 42,
  },
  searchPanel: {
    borderRadius: 8,
    minHeight: 392,
    paddingBottom: 26,
    paddingHorizontal: 12,
    paddingTop: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.14,
    shadowRadius: 32,
  },
  searchRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  searchInputWrap: {
    alignItems: "center",
    borderRadius: 4,
    flex: 1,
    flexDirection: "row",
    height: 31,
    paddingHorizontal: 8,
  },
  searchGlyph: {
    fontSize: 13,
    lineHeight: 14,
    marginRight: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
    height: 31,
    paddingVertical: 0,
  },
  searchCloseButton: {
    alignItems: "center",
    height: 31,
    justifyContent: "center",
    width: 18,
  },
  searchCloseText: {
    fontSize: 24,
    fontWeight: "300",
    lineHeight: 24,
  },
  searchEmptyState: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  searchIllustration: {
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 20,
    paddingHorizontal: 10,
    paddingTop: 9,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    width: 120,
  },
  searchIllustrationBar: {
    alignItems: "center",
    borderRadius: 4,
    flexDirection: "row",
    height: 15,
    marginBottom: 8,
    paddingHorizontal: 6,
  },
  searchIllustrationGlyph: {
    fontSize: 8,
    lineHeight: 8,
  },
  searchIllustrationList: {
    paddingBottom: 6,
  },
  searchIllustrationItem: {
    alignItems: "center",
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 8,
    paddingVertical: 6,
  },
  searchIllustrationThumb: {
    borderRadius: 3,
    height: 12,
    width: 12,
  },
  searchIllustrationText: {
    flex: 1,
    gap: 3,
  },
  searchIllustrationLine: {
    borderRadius: 99,
    height: 4,
    width: "58%",
  },
  searchIllustrationLineWide: {
    width: "76%",
  },
  searchEmptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0,
    textAlign: "center",
  },
  searchEmptyDescription: {
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 18,
    marginTop: 8,
    textAlign: "center",
  },
  searchResults: {
    gap: 10,
    paddingTop: 20,
  },
  searchResultCard: {
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    minHeight: 56,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchResultDot: {
    borderRadius: 6,
    height: 12,
    width: 12,
  },
  searchResultCopy: {
    flex: 1,
    minWidth: 0,
  },
  searchResultTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  searchResultSubtitle: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 3,
  },
  createSheet: {
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    gap: 34,
    paddingBottom: 55,
    paddingHorizontal: 32,
    paddingTop: 18,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.08,
    shadowRadius: 26,
  },
  sheetHandle: {
    alignSelf: "center",
    borderRadius: 2,
    height: 4,
    marginBottom: 24,
    width: 78,
  },
  createModeRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 28,
  },
  createIcon: {
    alignItems: "center",
    backgroundColor: "#3B3D52",
    borderRadius: 30,
    height: 60,
    justifyContent: "center",
    width: 60,
  },
  createCopy: {
    flex: 1,
    minWidth: 0,
  },
  createTitle: {
    fontSize: 22,
    fontWeight: "500",
    letterSpacing: 0,
  },
  createDescription: {
    fontSize: 18,
    fontWeight: "400",
    letterSpacing: 0,
    lineHeight: 25,
    marginTop: 8,
  },
});
