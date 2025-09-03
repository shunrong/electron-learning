import { ipcRenderer, contextBridge } from "electron";

// --------- Todo类型定义 ---------
export interface Todo {
  id: number;
  text: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

// --------- 暴露数据库API给渲染进程 ---------
contextBridge.exposeInMainWorld("electronAPI", {
  // 🗄️ 数据库操作API
  database: {
    // 获取所有todos
    getTodos: (): Promise<Todo[]> => ipcRenderer.invoke("db:getTodos"),

    // 添加todo
    addTodo: (data: { text: string; completed?: boolean }): Promise<Todo> =>
      ipcRenderer.invoke("db:addTodo", data),

    // 更新todo
    updateTodo: (
      id: number,
      updates: Partial<Pick<Todo, "text" | "completed">>
    ): Promise<Todo> => ipcRenderer.invoke("db:updateTodo", id, updates),

    // 删除todo
    deleteTodo: (id: number): Promise<{ success: boolean }> =>
      ipcRenderer.invoke("db:deleteTodo", id),

    // 清除已完成的todos
    clearCompleted: (): Promise<{ deletedCount: number }> =>
      ipcRenderer.invoke("db:clearCompleted"),

    // 批量更新
    batchUpdate: (
      operations: Array<{
        type: "add" | "update" | "delete";
        id?: number;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data?: any;
      }>
    ): Promise<{ success: boolean }> =>
      ipcRenderer.invoke("db:batchUpdate", operations),
  },
});

// --------- 保留原有的IPC通信API（可选） ---------
contextBridge.exposeInMainWorld("ipcRenderer", {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args;
    return ipcRenderer.on(channel, (event, ...args) =>
      listener(event, ...args)
    );
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args;
    return ipcRenderer.off(channel, ...omit);
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args;
    return ipcRenderer.send(channel, ...omit);
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args;
    return ipcRenderer.invoke(channel, ...omit);
  },
});
