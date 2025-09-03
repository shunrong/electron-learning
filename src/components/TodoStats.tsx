import { type FC } from "react";
import { useTodoStore } from "../store/todoStore";

export const TodoStats: FC = () => {
  const { todos, clearCompleted } = useTodoStore();

  const totalTodos = todos.length;
  const completedTodos = todos.filter((todo) => todo.completed).length;
  const activeTodos = totalTodos - completedTodos;

  if (totalTodos === 0) return null;

  return (
    <div className="mt-6 p-4 bg-gray-50 rounded-lg">
      <div className="flex justify-between items-center">
        <div className="flex gap-6 text-sm text-gray-600">
          <span>总计: {totalTodos}</span>
          <span>待完成: {activeTodos}</span>
          <span>已完成: {completedTodos}</span>
        </div>

        {completedTodos > 0 && (
          <button
            onClick={clearCompleted}
            className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
          >
            清除已完成 ({completedTodos})
          </button>
        )}
      </div>

      {/* 进度条 */}
      {totalTodos > 0 && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>完成进度</span>
            <span>{Math.round((completedTodos / totalTodos) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(completedTodos / totalTodos) * 100}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
};
