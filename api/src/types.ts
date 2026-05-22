export type Priority = "low" | "medium" | "high";

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null;
  createdAt: number;
}

export type TodoInput = Pick<Todo, "title" | "priority" | "dueDate">;

export type TodoUpdate = Partial<
  Pick<Todo, "title" | "completed" | "priority" | "dueDate">
>;
