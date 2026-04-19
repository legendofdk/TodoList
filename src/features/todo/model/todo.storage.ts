import AsyncStorage from "@react-native-async-storage/async-storage";
import { TodoData, TodoTask } from "./todo.types";

const dataKey = "organize-pro-todo-data";
const legacyTasksKey = "organize-pro-tasks";

export async function loadTodoData(): Promise<TodoData> {
  const value = await AsyncStorage.getItem(dataKey);

  if (value) {
    try {
      return normalizeData(JSON.parse(value) as Partial<TodoData>);
    } catch {
      return seedData();
    }
  }

  const legacyTasks = await AsyncStorage.getItem(legacyTasksKey);

  if (legacyTasks) {
    try {
      return normalizeData({ tasks: JSON.parse(legacyTasks) as TodoTask[] });
    } catch {
      return seedData();
    }
  }

  return seedData();
}

export async function saveTodoData(data: TodoData) {
  await AsyncStorage.setItem(dataKey, JSON.stringify(data));
}

function normalizeData(data: Partial<TodoData>): TodoData {
  return {
    tasks: Array.isArray(data.tasks) ? data.tasks : [],
    projects: Array.isArray(data.projects) ? data.projects : [],
    groups: Array.isArray(data.groups) ? data.groups : [],
  };
}

function seedData(): TodoData {
  const now = new Date().toISOString();

  const projects = [
    {
      id: "project-1",
      name: "Must erledigt werden",
      description: "Beispiel project",
      color: "purple" as const,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "project-2",
      name: "Muss heute erledigt werden",
      description: "Business meeting",
      color: "slate" as const,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const groups = [
    {
      id: "group-1",
      name: "Project checklist",
      description: "Core tasks",
      projectId: "project-1",
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    projects,
    groups,
    tasks: [
      {
        id: "seed-1",
        title: "Must finish project",
        description: "Beispiel project",
        projectId: "project-1",
        groupId: "group-1",
        priority: "high",
        isDone: false,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "seed-2",
        title: "Meeting with client",
        description: "Business meeting",
        projectId: "project-2",
        priority: "medium",
        isDone: true,
        completedAt: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "seed-3",
        title: "Email design review",
        description: "Inbox checklist",
        priority: "low",
        isDone: false,
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
}
