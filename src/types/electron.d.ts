// 电子应用API类型声明

export interface Todo {
  id: number;
  text: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface ElectronAPI {
  database: {
    getTodos(): Promise<Todo[]>;
    addTodo(data: { text: string; completed?: boolean }): Promise<Todo>;
    updateTodo(
      id: number,
      updates: Partial<Pick<Todo, "text" | "completed">>
    ): Promise<Todo>;
    deleteTodo(id: number): Promise<{ success: boolean }>;
    clearCompleted(): Promise<{ deletedCount: number }>;
    batchUpdate(
      operations: Array<{
        type: "add" | "update" | "delete";
        id?: number;
        data?: any;
      }>
    ): Promise<{ success: boolean }>;
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
    ipcRenderer: {
      on(channel: string, listener: Function): void;
      off(channel: string, listener: Function): void;
      send(channel: string, ...args: any[]): void;
      invoke(channel: string, ...args: any[]): Promise<any>;
    };
  }
}

export {};
