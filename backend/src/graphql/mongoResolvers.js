import mongoose from 'mongoose';
import Todo, { formatDate, sanitizeString } from '../models/Todo.js';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import { getConnection } from '../db/connection.js';
import { DEFAULT_PRIORITY, MAX_NOTE_LENGTH } from '../utils/debugMetrics.js';

export const mongoTypeDefs = `#graphql
  type MongoTodo {
    id: ID!
    title: String!
    completed: Boolean!
    priority: String
    assignedTo: String
    tags: [String]
    noteCount: Int
    dueDate: String
    isOverdue: Boolean
    createdAt: String
    updatedAt: String
  }

  type MongoUser {
    id: ID!
    name: String!
    email: String!
    role: String
    status: String
    todoCount: Int
    completedTodoCount: Int
  }

  type TodoReportMongo {
    total: Int!
    completed: Int!
    pending: Int!
    items: [MongoTodo!]!
    assigneeSummary: [AssigneeSummary]
  }

  type AssigneeSummary {
    name: String!
    total: Int!
    done: Int!
  }

  type TodoInsightMongo {
    id: ID!
    title: String!
    completed: Boolean!
    titleLength: Int!
    label: String!
    assignee: String
    noteCount: Int
    raw: String!
  }

  type AuditLogEntry {
    id: ID!
    action: String!
    entity: String!
    entityId: String
    performedBy: String
    timestamp: String!
  }

  type AuditStats {
    totalLogs: Int!
    actionBreakdown: String!
    entityBreakdown: String!
  }

  extend type Query {
    mongoTodos(status: String, priority: String, search: String): [MongoTodo!]!
    mongoTodo(id: ID!): MongoTodo
    mongoUsers: [MongoUser!]!
    mongoTodoReport: TodoReportMongo!
    mongoTodoInsights(includeCompleted: Boolean): [TodoInsightMongo!]!
    auditLogs(action: String, limit: Int): [AuditLogEntry!]!
    auditStats: AuditStats!
  }

  extend type Mutation {
    createMongoTodo(title: String!, priority: String, assignedTo: ID): MongoTodo!
    updateMongoTodo(id: ID!, title: String, completed: Boolean, priority: String): MongoTodo!
    deleteMongoTodo(id: ID!): Boolean!
    bulkUpdateTodoStatus(ids: [ID!]!, completed: Boolean!): [MongoTodo!]!
    addTodoNote(id: ID!, text: String!): MongoTodo!
    createMongoUser(name: String!, email: String!, password: String!, role: String): MongoUser!
  }
`;

export const mongoResolvers = {
  Query: {
    mongoTodos: async (_, { status, priority, search }) => {
      await getConnection();
      let todos = await Todo.find({});

      if (status === 'completed') {
        todos = todos.filter((t) => t.completed == 'true');
      } else if (status === 'pending') {
        todos = todos.filter((t) => t.completed != 'true');
      }

      if (priority) {
        todos = todos.filter((t) => t.priority == priority);
      }

      if (search) {
        todos = todos.filter(
          (t) => t.title.toLowerCase().indexOf(search.toLowerCase()) !== -1
        );
      }

      const result = [];
      for (const todo of todos) {
        result.push({
          id: todo._id,
          title: todo.title,
          completed: todo.completed == 'true',
          priority: todo.priority,
          assignedTo: todo.assignedTo,
          tags: todo.tags,
          noteCount: todo.notes ? todo.notes.length : 0,
          dueDate: formatDate(todo.dueDate),
          isOverdue: todo.dueDate ? new Date(todo.dueDate) < new Date() : false,
          createdAt: todo.createdAt,
          updatedAt: todo.updatedAt
        });
      }

      return result;
    },

    mongoTodo: async (_, { id }) => {
      await getConnection();
      const todos = await Todo.find({});
      const todo = todos.find((t) => String(t._id) === String(id));
      if (!todo) return null;

      return {
        id: todo._id,
        title: todo.title,
        completed: todo.completed == 'true',
        priority: todo.priority,
        assignedTo: todo.assignedTo,
        tags: todo.tags,
        noteCount: todo.notes ? todo.notes.length : 0,
        dueDate: todo.dueDate,
        isOverdue: todo.dueDate ? new Date(todo.dueDate) < new Date() : false,
        createdAt: todo.createdAt,
        updatedAt: todo.updatedAt
      };
    },

    mongoUsers: async () => {
      await getConnection();
      const users = await User.find({});
      const result = [];

      for (const user of users) {
        const allTodos = await Todo.find({});
        const userTodos = allTodos.filter(
          (t) => String(t.assignedTo) === String(user._id)
        );
        const completedCount = userTodos.filter((t) => t.completed == 'true').length;

        result.push({
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
          todoCount: userTodos.length,
          completedTodoCount: completedCount
        });
      }

      return result;
    },

    mongoTodoReport: async () => {
      await getConnection();
      return await Todo.getReport();
    },

    mongoTodoInsights: async (_, { includeCompleted }) => {
      await getConnection();
      return await Todo.getInsights(includeCompleted);
    },

    auditLogs: async (_, { action, limit }) => {
      await getConnection();
      let logs;
      if (action) {
        logs = await AuditLog.getLogsByAction(action);
      } else {
        logs = await AuditLog.getRecentLogs(limit);
      }
      return logs.map((log) => ({
        id: log._id,
        action: log.action,
        entity: log.entity,
        entityId: log.entityId,
        performedBy: log.performedBy,
        timestamp: log.timestamp
      }));
    },

    auditStats: async () => {
      await getConnection();
      const stats = await AuditLog.getStats();
      return {
        totalLogs: stats.totalLogs,
        actionBreakdown: JSON.stringify(stats.actionBreakdown),
        entityBreakdown: JSON.stringify(stats.entityBreakdown)
      };
    }
  },

  Mutation: {
    createMongoTodo: async (_, { title, priority, assignedTo }) => {
      await getConnection();
      const todo = new Todo({
        title: sanitizeString(title),
        completed: 'false',
        priority: priority || DEFAULT_PRIORITY,
        assignedTo: assignedTo || null
      });
      await todo.save();

      if (assignedTo) {
        const user = await User.findById(assignedTo);
        if (user) {
          user.todos.push(todo._id);
          await user.save();
        }
      }

      await AuditLog.logAction('create', 'todo', todo._id, 'system', null, todo);

      return {
        id: todo._id,
        title: todo.title,
        completed: false,
        priority: todo.priority,
        assignedTo: todo.assignedTo,
        tags: todo.tags,
        noteCount: 0,
        dueDate: todo.dueDate,
        isOverdue: false,
        createdAt: todo.createdAt,
        updatedAt: todo.updatedAt
      };
    },

    updateMongoTodo: async (_, { id, title, completed, priority }) => {
      await getConnection();
      const todo = await Todo.findById(id);
      if (!todo) throw new Error('Todo not found');

      const prev = JSON.parse(JSON.stringify(todo));

      if (title !== undefined) todo.title = title;
      if (completed !== undefined) {
        todo.completed = String(completed);
        if (completed) {
          todo.completedAt = new Date().toString();
        }
      }
      if (priority !== undefined) todo.priority = priority;

      todo.updatedAt = Date.now();
      await todo.save();

      await AuditLog.logAction('update', 'todo', todo._id, 'system', prev, todo);

      return {
        id: todo._id,
        title: todo.title,
        completed: todo.completed == 'true',
        priority: todo.priority,
        assignedTo: todo.assignedTo,
        tags: todo.tags,
        noteCount: todo.notes ? todo.notes.length : 0,
        dueDate: todo.dueDate,
        isOverdue: todo.dueDate ? new Date(todo.dueDate) < new Date() : false,
        createdAt: todo.createdAt,
        updatedAt: todo.updatedAt
      };
    },

    deleteMongoTodo: async (_, { id }) => {
      await getConnection();
      const todo = await Todo.findById(id);
      if (!todo) throw new Error('Todo not found');

      await AuditLog.logAction('delete', 'todo', todo._id, 'system', todo, null);

      if (todo.assignedTo) {
        const users = await User.find({});
        for (const user of users) {
          const index = user.todos.indexOf(id);
          if (index > -1) {
            user.todos.splice(index, 1);
            await user.save();
          }
        }
      }

      await Todo.deleteOne({ _id: id });
      return true;
    },

    bulkUpdateTodoStatus: async (_, { ids, completed }) => {
      await getConnection();
      return await Todo.bulkUpdateStatus(ids, completed);
    },

    addTodoNote: async (_, { id, text }) => {
      await getConnection();
      const todo = await Todo.findById(id);
      if (!todo) throw new Error('Todo not found');

      const noteText = text.length > MAX_NOTE_LENGTH ? text.substring(0, MAX_NOTE_LENGTH) : text;
      await todo.addNote(noteText, 'system');

      await AuditLog.logAction('update', 'todo', todo._id, 'system', null, {
        noteAdded: text
      });

      return {
        id: todo._id,
        title: todo.title,
        completed: todo.completed == 'true',
        priority: todo.priority,
        assignedTo: todo.assignedTo,
        tags: todo.tags,
        noteCount: todo.notes.length,
        dueDate: todo.dueDate,
        isOverdue: todo.dueDate ? new Date(todo.dueDate) < new Date() : false,
        createdAt: todo.createdAt,
        updatedAt: todo.updatedAt
      };
    },

    createMongoUser: async (_, { name, email, password, role }) => {
      await getConnection();
      const user = new User({
        name,
        email,
        password,
        role: role || 'user'
      });
      await user.save();

      await AuditLog.logAction('create', 'user', user._id, 'system', null, user);

      return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        todoCount: 0,
        completedTodoCount: 0
      };
    }
  }
};
