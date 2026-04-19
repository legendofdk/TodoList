export function parseDueAt(value?: string) {
  if (!value) {
    return undefined;
  }

  const timeMatch = /^(\d{2}):(\d{2})$/.exec(value);

  if (timeMatch) {
    const date = new Date();
    date.setHours(Number(timeMatch[1]), Number(timeMatch[2]), 0, 0);
    return date;
  }

  const parsed = new Date(value);

  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export function formatDeadlineFieldLabel(value?: string) {
  const parsed = parseDueAt(value);

  if (!parsed) {
    return "Select date and time";
  }

  return parsed.toLocaleString(undefined, {
    weekday: isToday(parsed) ? undefined : "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDeadlineDetail(value?: string) {
  const parsed = parseDueAt(value);

  if (!parsed) {
    return "No deadline";
  }

  if (isToday(parsed)) {
    return `Today at ${formatTime(parsed)}`;
  }

  if (isTomorrow(parsed)) {
    return `Tomorrow at ${formatTime(parsed)}`;
  }

  return parsed.toLocaleString(undefined, {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDueCountdown(value?: string) {
  const dueDate = parseDueAt(value);

  if (!dueDate) {
    return "No deadline";
  }

  const diffMs = dueDate.getTime() - Date.now();

  if (diffMs <= 0) {
    return "Due now";
  }

  const totalMinutes = Math.ceil(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days} day${days === 1 ? "" : "s"} ${hours}h left`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m left`;
  }

  return `${minutes}m left`;
}

export function getDueState(value?: string) {
  const dueDate = parseDueAt(value);

  if (!dueDate) {
    return "none" as const;
  }

  return dueDate.getTime() - Date.now() <= 0 ? ("overdue" as const) : ("upcoming" as const);
}

function formatTime(date: Date) {
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isToday(date: Date) {
  const now = new Date();

  return (
    now.getFullYear() === date.getFullYear() &&
    now.getMonth() === date.getMonth() &&
    now.getDate() === date.getDate()
  );
}

function isTomorrow(date: Date) {
  const tomorrow = new Date();
  tomorrow.setHours(0, 0, 0, 0);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return (
    tomorrow.getFullYear() === date.getFullYear() &&
    tomorrow.getMonth() === date.getMonth() &&
    tomorrow.getDate() === date.getDate()
  );
}
