import { type FC } from "react";
import { useTodoStore } from "../store/todoStore";
import { TodoItem } from "./TodoItem";

export const TodoList: FC = () => {
  const { todos } = useTodoStore();

  if (todos.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-lg mb-2">📝</div>
        <p className="text-gray-500">暂无待办事项</p>
        <p className="text-gray-400 text-sm">添加一个新的任务开始吧！</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </div>
  );
};
