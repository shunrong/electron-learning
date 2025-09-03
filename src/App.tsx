import { useEffect } from "react";
import { AddTodo } from "./components/AddTodo";
import { TodoList } from "./components/TodoList";
import { TodoStats } from "./components/TodoStats";
import { useTodoStore } from "./store/todoStore";

function App() {
  const { loadTodos, loading, error } = useTodoStore();

  // 🚀 应用启动时加载数据
  useEffect(() => {
    loadTodos();
  }, [loadTodos]);
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto max-w-2xl py-8 px-4">
        {/* 应用标题 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            📋 我的待办清单
          </h1>
          <p className="text-gray-600">
            使用 Electron + React + Tailwind + Zustand 构建
          </p>
        </div>

        {/* 主要内容区域 */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          {/* 🔄 加载状态 */}
          {loading && (
            <div className="text-center py-4">
              <div className="text-blue-600">正在加载...</div>
            </div>
          )}

          {/* ❌ 错误状态 */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <div className="text-red-700">错误: {error}</div>
              <button
                onClick={loadTodos}
                className="mt-2 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
              >
                重试
              </button>
            </div>
          )}

          {/* 添加待办事项 */}
          <AddTodo />

          {/* 待办事项列表 */}
          <TodoList />

          {/* 统计信息 */}
          <TodoStats />
        </div>

        {/* 底部信息 */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>💡 双击任务可以编辑，点击复选框标记完成</p>
          <p className="mt-1">这是一个运行在桌面的 Electron 应用！</p>
        </div>
      </div>
    </div>
  );
}

export default App;
