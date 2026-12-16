export function summarizeTasksByUser(tasks) {
  if (!Array.isArray(tasks)) {
    return {};
  }

  const summary = {};

  for (const task of tasks) {
    if (!task || task.assignedTo === undefined || task.assignedTo === null) {
      continue;
    }

    const userId = task.assignedTo;
    if (!summary[userId]) {
      summary[userId] = { totalTasks: 0, completedTasks: 0, totalEstimatedHours: 0 };
    }

    const userSummary = summary[userId];
    userSummary.totalTasks += 1;

    if (task.status === 'completed') {
      userSummary.completedTasks += 1;
    }

    const hours = Number(task.estimatedHours);
    const validHours = Number.isFinite(hours) && hours >= 0 ? hours : 0;
    userSummary.totalEstimatedHours += validHours;
  }

  return summary;
}
