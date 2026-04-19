import { createContext, ReactNode, useContext, useEffect, useMemo, useReducer } from "react";
import { loadTodoData, saveTodoData } from "./todo.storage";
import { TodoData, TodoPriority, TodoProject, TodoTask, TodoTaskGroup } from "./todo.types";

type TodoState = TodoData & {
  isReady: boolean;
};

type TaskInput = {
  title: string;
  description?: string;
  priority?: TodoPriority;
  projectId?: string;
  groupId?: string;
  dueAt?: string;
};

type GroupInput = {
  name: string;
  description?: string;
  projectId?: string;
  taskTitles: string[];
};

type ProjectInput = {
  name: string;
  description?: string;
  tasks: Array<{
    title: string;
    priority?: TodoPriority;
    dueAt?: string;
  }>;
};

type TodoAction =
  | { type: "hydrate"; data: TodoData }
  | ({ type: "addTask" } & TaskInput)
  | ({ type: "addGroup" } & GroupInput)
  | ({ type: "addProject" } & ProjectInput)
  | { type: "updateProject"; projectId: string; name: string; description?: string }
  | ({ type: "updateTask"; taskId: string } & TaskInput)
  | { type: "toggle"; taskId: string }
  | { type: "remove"; taskId: string };

type TodoContextValue = TodoState & {
  addTask: (input: TaskInput) => void;
  addTaskGroup: (input: GroupInput) => void;
  addProject: (input: ProjectInput) => void;
  updateProject: (projectId: string, input: { name: string; description?: string }) => void;
  updateTask: (taskId: string, input: TaskInput) => void;
  toggleTask: (taskId: string) => void;
  removeTask: (taskId: string) => void;
};

const TodoContext = createContext<TodoContextValue | null>(null);

const initialState: TodoState = {
  tasks: [],
  projects: [],
  groups: [],
  isReady: false,
};

export function TodoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    loadTodoData().then((data) => dispatch({ type: "hydrate", data }));
  }, []);

  useEffect(() => {
    if (state.isReady) {
      saveTodoData({
        tasks: state.tasks,
        projects: state.projects,
        groups: state.groups,
      });
    }
  }, [state.groups, state.isReady, state.projects, state.tasks]);

  const value = useMemo<TodoContextValue>(
    () => ({
      ...state,
      addTask: (input) => dispatch({ type: "addTask", ...input }),
      addTaskGroup: (input) => dispatch({ type: "addGroup", ...input }),
      addProject: (input) => dispatch({ type: "addProject", ...input }),
      updateProject: (projectId, input) => dispatch({ type: "updateProject", projectId, ...input }),
      updateTask: (taskId, input) => dispatch({ type: "updateTask", taskId, ...input }),
      toggleTask: (taskId) => dispatch({ type: "toggle", taskId }),
      removeTask: (taskId) => dispatch({ type: "remove", taskId }),
    }),
    [state],
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodoStore() {
  const value = useContext(TodoContext);

  if (!value) {
    throw new Error("useTodoStore must be used inside TodoProvider");
  }

  return value;
}

function reducer(state: TodoState, action: TodoAction): TodoState {
  const now = new Date().toISOString();

  switch (action.type) {
    case "hydrate":
      return { ...action.data, isReady: true };
    case "addTask":
      return {
        ...state,
        tasks: [buildTask(action, now), ...state.tasks],
      };
    case "addGroup": {
      const group = buildGroup(action, now);
      const titles = normalizeTaskTitles(action.taskTitles, action.name);
      const tasks = titles.map((title, index) =>
        buildTask(
          {
            title,
            description: index === 0 ? action.description : undefined,
            groupId: group.id,
            projectId: action.projectId,
            priority: "medium",
            dueAt: undefined,
          },
          now,
          index,
        ),
      );

      return {
        ...state,
        groups: [group, ...state.groups],
        tasks: [...tasks, ...state.tasks],
      };
    }
    case "addProject": {
      const project = buildProject(action, now, state.projects.length);
      const group = buildGroup(
        {
          name: "Project checklist",
          description: action.description,
          projectId: project.id,
          taskTitles: [],
        },
        now,
      );
      const drafts =
        action.tasks
          .map((item) => ({
            title: item.title.trim(),
            priority: item.priority,
            dueAt: item.dueAt,
          }))
          .filter((item) => item.title.length > 0) || [];
      const starterTasks = drafts.length > 0 ? drafts : [{ title: "Plan project", priority: "high" as const, dueAt: undefined }];
      const tasks = starterTasks.map((item, index) =>
        buildTask(
          {
            title: item.title,
            description: index === 0 ? action.description : undefined,
            groupId: group.id,
            projectId: project.id,
            priority: item.priority || (index === 0 ? "high" : "medium"),
            dueAt: item.dueAt,
          },
          now,
          index,
        ),
      );

      return {
        ...state,
        projects: [project, ...state.projects],
        groups: [group, ...state.groups],
        tasks: [...tasks, ...state.tasks],
      };
    }
    case "updateProject":
      return {
        ...state,
        projects: state.projects.map((project) =>
          project.id === action.projectId
            ? {
                ...project,
                name: action.name,
                description: action.description,
                updatedAt: now,
              }
            : project,
        ),
      };
    case "updateTask":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.taskId
            ? {
                ...task,
                title: action.title,
                description: action.description,
                priority: action.priority || task.priority,
                projectId: action.projectId ?? task.projectId,
                groupId: action.groupId ?? task.groupId,
                dueAt: action.dueAt ?? task.dueAt,
                updatedAt: now,
              }
            : task,
        ),
      };
    case "toggle":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.taskId
            ? {
                ...task,
                isDone: !task.isDone,
                completedAt: task.isDone ? undefined : now,
                updatedAt: now,
              }
            : task,
        ),
      };
    case "remove":
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.taskId),
      };
    default:
      return state;
  }
}

function buildTask(input: TaskInput, now: string, offset = 0): TodoTask {
  return {
    id: `${Date.now()}-task-${offset}`,
    title: input.title,
    description: input.description,
    projectId: input.projectId,
    groupId: input.groupId,
    dueAt: input.dueAt,
    priority: input.priority || "medium",
    isDone: false,
    createdAt: now,
    updatedAt: now,
  };
}

function buildGroup(input: GroupInput, now: string): TodoTaskGroup {
  return {
    id: `${Date.now()}-group`,
    name: input.name,
    description: input.description,
    projectId: input.projectId,
    createdAt: now,
    updatedAt: now,
  };
}

function buildProject(input: ProjectInput, now: string, index: number): TodoProject {
  return {
    id: `${Date.now()}-project`,
    name: input.name,
    description: input.description,
    color: index % 2 === 0 ? "purple" : "slate",
    createdAt: now,
    updatedAt: now,
  };
}

function normalizeTaskTitles(titles: string[], fallback: string) {
  const normalized = titles.map((title) => title.trim()).filter(Boolean);

  return normalized.length > 0 ? normalized : [fallback];
}
