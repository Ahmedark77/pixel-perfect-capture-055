export type WorkspaceTask = { id: string; text: string; done?: boolean; status?: "Backlog" | "Doing" | "Done"; priority?: "P1" | "P2" | "P3"; dueDate?: string };
export function taskStatus(task: WorkspaceTask): "Backlog" | "Doing" | "Done" {
  return task.done ? "Done" : task.status === "Doing" ? "Doing" : "Backlog";
}
export function moveTask(task: WorkspaceTask, status: "Backlog" | "Doing" | "Done"): WorkspaceTask {
  return { ...task, status, done: status === "Done" };
}
export function isTaskOverdue(task: WorkspaceTask, today: string): boolean {
  return !task.done && !!task.dueDate && task.dueDate < today;
}
export function monthlyFlow(expenses: { date: string; amount: number }[], incomes: { date: string; amount: number }[], year: number) {
  return Array.from({ length: 12 }, (_, index) => {
    const key = `${year}-${String(index + 1).padStart(2, "0")}`;
    const income = incomes.filter((item) => item.date.startsWith(key)).reduce((sum, item) => sum + item.amount, 0);
    const expense = expenses.filter((item) => item.date.startsWith(key)).reduce((sum, item) => sum + item.amount, 0);
    return { key, label: new Date(year, index, 1).toLocaleDateString("en", { month: "short" }), income, expense, net: income - expense };
  });
}
export function comparison(current: number, previous: number): string {
  if (!previous) return current ? "No previous-period baseline" : "No activity in either period";
  const change = Math.round(((current - previous) / Math.abs(previous)) * 100);
  return `${change > 0 ? "+" : ""}${change}% vs previous month`;
}
export function projectHealth(project: { deadline?: string; steps: { done?: boolean; deadline?: string }[] }, today: string): "Complete" | "Needs attention" | "On track" | "Not scheduled" {
  if (project.steps.length && project.steps.every((step) => step.done)) return "Complete";
  if ((project.deadline && project.deadline < today) || project.steps.some((step) => !step.done && !!step.deadline && step.deadline < today)) return "Needs attention";
  return project.deadline || project.steps.some((step) => step.deadline) ? "On track" : "Not scheduled";
}
