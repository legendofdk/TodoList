import { TodoPriority } from "./todo.types";

export function getPriorityColor(priority: TodoPriority, isDone = false) {
  if (isDone) {
    return "#8F96A8";
  }

  switch (priority) {
    case "high":
      return "#FD9371";
    case "medium":
      return "#FFC92C";
    case "low":
    default:
      return "#4D8AEB";
  }
}

export function getPriorityGradient(priority: TodoPriority) {
  switch (priority) {
    case "high":
      return ["#E9600D", "#F3922C", "#FFCE50"] as const;
    case "medium":
      return ["#FFC92C", "#FFD86A", "#FFF0A8"] as const;
    case "low":
    default:
      return ["#266ED7", "#4D8AEB", "#8BB8FF"] as const;
  }
}
