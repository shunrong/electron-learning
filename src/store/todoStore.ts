import { create } from "zustand";
import type { Todo } from "../types/electron";

interface TodoStore {
  // 状态
  todos: Todo[];
  loading: boolean;
  error: string | null;

  // 操作方法
  loadTodos: () => Promise<void>;
  addTodo: (text: string) => Promise<void>;
  toggleTodo: (id: number) => Promise<void>;
  deleteTodo: (id: number) => Promise<void>;
  editTodo: (id: number, text: string) => Promise<void>;
  clearCompleted: () => Promise<void>;
  batchToggleAll: (completed: boolean) => Promise<void>;
}

export const useTodoStore = create<TodoStore>((set, get) => ({
  // 初始状态
  todos: [],
  loading: false,
  error: null,

  // 🔄 加载所有todos
  loadTodos: async () => {
    set({ loading: true, error: null });
    try {
      const todos = await window.electronAPI.database.getTodos();
      set({ todos, loading: false });
    } catch (error) {
      console.error("加载todos失败:", error);
      set({
        error: error instanceof Error ? error.message : "加载失败",
        loading: false,
      });
    }
  },

  // ➕ 添加todo
  addTodo: async (text: string) => {
    if (!text.trim()) return;

    set({ loading: true, error: null });
    try {
      const newTodo = await window.electronAPI.database.addTodo({
        text: text.trim(),
        completed: false,
      });

      // 🎯 优化：直接更新本地状态，避免重新加载
      set((state) => ({
        todos: [newTodo, ...state.todos],
        loading: false,
      }));
    } catch (error) {
      console.error("添加todo失败:", error);
      set({
        error: error instanceof Error ? error.message : "添加失败",
        loading: false,
      });
    }
  },

  // ✅ 切换完成状态
  toggleTodo: async (id: number) => {
    const todo = get().todos.find((t) => t.id === id);
    if (!todo) return;

    try {
      const updatedTodo = await window.electronAPI.database.updateTodo(id, {
        completed: !todo.completed,
      });

      set((state) => ({
        todos: state.todos.map((t) => (t.id === id ? updatedTodo : t)),
      }));
    } catch (error) {
      console.error("切换todo状态失败:", error);
      set({ error: error instanceof Error ? error.message : "更新失败" });
    }
  },

  // 🗑️ 删除todo
  deleteTodo: async (id: number) => {
    try {
      await window.electronAPI.database.deleteTodo(id);

      set((state) => ({
        todos: state.todos.filter((t) => t.id !== id),
      }));
    } catch (error) {
      console.error("删除todo失败:", error);
      set({ error: error instanceof Error ? error.message : "删除失败" });
    }
  },

  // ✏️ 编辑todo
  editTodo: async (id: number, text: string) => {
    if (!text.trim()) return;

    try {
      const updatedTodo = await window.electronAPI.database.updateTodo(id, {
        text: text.trim(),
      });

      set((state) => ({
        todos: state.todos.map((t) => (t.id === id ? updatedTodo : t)),
      }));
    } catch (error) {
      console.error("编辑todo失败:", error);
      set({ error: error instanceof Error ? error.message : "编辑失败" });
    }
  },

  // 🧹 清除已完成
  clearCompleted: async () => {
    try {
      const result = await window.electronAPI.database.clearCompleted();

      if (result.deletedCount > 0) {
        set((state) => ({
          todos: state.todos.filter((t) => !t.completed),
        }));
      }
    } catch (error) {
      console.error("清除已完成todos失败:", error);
      set({ error: error instanceof Error ? error.message : "清除失败" });
    }
  },

  // 📦 批量切换所有todo状态
  batchToggleAll: async (completed: boolean) => {
    const { todos } = get();
    const operations = todos.map((todo) => ({
      type: "update" as const,
      id: todo.id,
      data: { completed },
    }));

    try {
      await window.electronAPI.database.batchUpdate(operations);

      set((state) => ({
        todos: state.todos.map((todo) => ({ ...todo, completed })),
      }));
    } catch (error) {
      console.error("批量更新失败:", error);
      set({ error: error instanceof Error ? error.message : "批量更新失败" });
    }
  },
}));

// 🎯 导出Todo类型供组件使用
export type { Todo };
