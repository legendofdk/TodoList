export type TodoPriority = "low" | "medium" | "high";
export type TodoCreateMode = "single" | "project";

export type TodoTask = {
  id: string;
  title: string;
  description?: string;
  dueAt?: string;
  completedAt?: string;
  projectId?: string;
  groupId?: string;
  priority: TodoPriority;
  isDone: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TodoProject = {
  id: string;
  name: string;
  description?: string;
  color: "purple" | "slate";
  createdAt: string;
  updatedAt: string;
};

export type TodoTaskGroup = {
  id: string;
  name: string;
  description?: string;
  projectId?: string;
  createdAt: string;
  updatedAt: string;
};

export type TodoData = {
  tasks: TodoTask[];
  projects: TodoProject[];
  groups: TodoTaskGroup[];
};
