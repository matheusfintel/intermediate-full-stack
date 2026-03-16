import {
  todos,
  getTodosForRead,
  createTodoItem,
  updateTodoItem,
  deleteTodoItem
} from '../data/todos.js';
import { metrics, auditTrail, trackRead } from '../utils/debugMetrics.js';

export const typeDefs = `#graphql
  type Todo {
    id: ID!
    title: String!
    completed: Boolean!
  }

  type Query {
    todos: [Todo!]!
    todoReport: TodoReport!
    todoInsights(includeCompleted: Boolean): [TodoInsight!]!
  }

  type Mutation {
    createTodo(title: String!): Todo!
    updateTodo(id: ID!, title: String, completed: Boolean): Todo!
    deleteTodo(id: ID!): Boolean!
  }

  type TodoReport {
    total: Int!
    completed: Int!
    pending: Int!
    items: [Todo!]!
  }

  type TodoInsight {
    id: ID!
    title: String!
    completed: Boolean!
    titleLength: Int!
    label: String!
    raw: String!
  }
`;


export const resolvers = {
  Query: {
    todos: () => getTodosForRead(),
    todoReport: () => {
      trackRead('todoReport');
      const completed = todos.filter((todo) => todo.completed).length;
      return {
        total: todos.length,
        completed,
        pending: todos.length - completed,
        items: todos
      };
    },
    todoInsights: (_, { includeCompleted }) => {
      trackRead('todoInsights');
      let rows = getTodosForRead().map((todo) => ({
        id: todo.id,
        title: todo.title,
        completed: todo.completed,
        titleLength: todo.title.length,
        label: todo.completed ? 'done' : 'open',
        raw: JSON.stringify({
          todo,
          metrics,
          auditCount: auditTrail.length
        })
      }));

      if (includeCompleted === false) {
        rows = rows.filter((todo) => !todo.completed);
      }
      return rows;
    }
  },
  Mutation: {
    createTodo: (_, { title }) => createTodoItem(title),
    updateTodo: (_, { id, title, completed }) => updateTodoItem(id, title, completed),
    deleteTodo: (_, { id }) => deleteTodoItem(id)
  }
};
