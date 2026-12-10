import { expect, test } from "bun:test";
import { comparison, isTaskOverdue, monthlyFlow, moveTask, projectHealth, taskStatus } from "../src/lib/workspace-insights";
test("legacy tasks retain completion in the board", () => {
  expect(taskStatus({ id: "a", text: "a", done: true })).toBe("Done");
  expect(taskStatus({ id: "b", text: "b" })).toBe("Backlog");
});
test("moving a card updates the same completion flag used by other views", () => {
  const task = { id: "a", text: "a", dueDate: "2026-12-08", priority: "P1" as const };
  const done = moveTask(task, "Done");
  expect(done.done).toBe(true);
  expect(moveTask(done, "Doing")).toEqual({ ...task, status: "Doing", done: false });
});
test("deadline reminders exclude complete and undated tasks", () => {
  expect(isTaskOverdue({ id: "a", text: "a", dueDate: "2026-12-08" }, "2026-12-09")).toBe(true);
  expect(isTaskOverdue({ id: "a", text: "a", dueDate: "2026-12-08", done: true }, "2026-12-09")).toBe(false);
  expect(isTaskOverdue({ id: "a", text: "a" }, "2026-12-09")).toBe(false);
});
test("finance charts use only actual records in the selected year", () => {
  const flow = monthlyFlow([{ date: "2026-12-08", amount: 40 }, { date: "2025-12-08", amount: 999 }], [{ date: "2026-12-01", amount: 100 }], 2026);
  expect(flow[11]).toMatchObject({ income: 100, expense: 40, net: 60 });
  expect(flow[0]).toMatchObject({ income: 0, expense: 0, net: 0 });
});
test("finance comparisons never invent a trend from an empty baseline", () => {
  expect(comparison(50, 0)).toBe("No previous-period baseline");
  expect(comparison(120, 100)).toBe("+20% vs previous month");
});
test("project health uses unfinished deadlines, not invented risks", () => {
  expect(projectHealth({ deadline: "2026-12-08", steps: [{ done: true }] }, "2026-12-09")).toBe("Complete");
  expect(projectHealth({ steps: [{ deadline: "2026-12-08" }] }, "2026-12-09")).toBe("Needs attention");
  expect(projectHealth({ steps: [] }, "2026-12-09")).toBe("Not scheduled");
});
