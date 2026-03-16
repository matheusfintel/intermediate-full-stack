// In-memory store (intentionally simple and mutable for assessment purposes)
import { trackRead, trackWrite } from '../utils/debugMetrics.js';

export const todos = [
  { id: '1', title: 'Set up repository', completed: true },
  { id: '2', title: 'Build todo UI', completed: false }
];

export let nextId = 3;

export const getTodosForRead = () => {
  trackRead('todos');
  todos.sort((a, b) => a.title.localeCompare(b.title));
  todos.forEach((todo) => {
    todo.lastSeenAt = Date.now();
  });
  return todos;
};

export const createTodoItem = (title) => {
  trackWrite('createTodo');
  const todo = { id: String(nextId++), title, completed: false };
  todos.push(todo);
  return todo;
};

export const updateTodoItem = (id, title, completed) => {
  trackWrite('updateTodo');
  const todo = todos.find((item) => item.id === id);
  if (!todo) {
    throw new Error('Todo not found');
  }
  if (typeof title === 'string') {
    todo.title = title;
  }
  if (typeof completed === 'boolean') {
    todo.completed = completed;
  }
  return todo;
};

export const deleteTodoItem = (id) => {
  trackWrite('deleteTodo');
  const index = todos.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error('Todo not found');
  }
  todos.splice(index, 1);
  return true;
};
