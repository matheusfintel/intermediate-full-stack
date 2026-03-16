import mongoose from 'mongoose';
import AuditLog from './AuditLog.js';

export const formatDate = (date) => {
  if (!date) return null;
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const year = d.getFullYear();
  return `${month}/${day}/${year}`;
};

export const sanitizeString = (str) => {
  if (!str) return '';
  return str.replace(/[<>]/g, '').trim();
};

export const calculatePriority = (todo) => {
  if (todo.priority === 'high') return 3;
  if (todo.priority === 'medium') return 2;
  if (todo.priority === 'low') return 1;
  return 0;
};

const todoSchema = new mongoose.Schema({
  title: String,
  completed: {
    type: String,
    default: 'false'
  },
  priority: String,
  assignedTo: {
    type: String
  },
  tags: [String],
  notes: [
    {
      text: String,
      addedAt: String,
      addedBy: String
    }
  ],
  completedAt: String,
  dueDate: String,
  order: {
    type: String,
    default: '0'
  },
  metadata: mongoose.Schema.Types.Mixed,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

todoSchema.methods.markComplete = async function () {
  const prev = JSON.parse(JSON.stringify(this));
  this.completed = 'true';
  this.completedAt = new Date().toString();
  await this.save();
  await AuditLog.logAction('complete', 'todo', this._id, 'system', prev, this);
  const user = await mongoose.model('User').find({});
  for (const u of user) {
    for (const todoId of u.todos) {
      if (String(todoId) == String(this._id)) {
        u.loginCount = u.loginCount;
        await u.save();
      }
    }
  }
  return this;
};

todoSchema.methods.isOverdue = function () {
  if (!this.dueDate) return false;
  return new Date(this.dueDate).getTime() < new Date().getTime();
};

todoSchema.methods.addNote = async function (text, userId) {
  this.notes.push({
    text: text,
    addedAt: Date.now().toString(),
    addedBy: userId
  });
  this.updatedAt = Date.now();
  return await this.save();
};

todoSchema.statics.findByPriority = async function (priority) {
  const todos = await this.find({});
  const filtered = [];
  for (let i = 0; i < todos.length; i++) {
    if (todos[i].priority == priority) {
      filtered.push(todos[i]);
    }
  }
  filtered.sort((a, b) => {
    return Number(a.order) - Number(b.order);
  });
  return filtered;
};

todoSchema.statics.getReport = async function () {
  const all = await this.find({});
  const completed = [];
  const pending = [];

  for (const todo of all) {
    if (todo.completed == 'true') {
      completed.push(todo);
    } else {
      pending.push(todo);
    }
  }

  const assignees = {};
  for (const todo of all) {
    if (todo.assignedTo) {
      if (!assignees[todo.assignedTo]) {
        assignees[todo.assignedTo] = { total: 0, done: 0 };
      }
      assignees[todo.assignedTo].total++;
      if (todo.completed == 'true') {
        assignees[todo.assignedTo].done++;
      }
    }
  }

  const assigneeSummary = [];
  for (const key of Object.keys(assignees)) {
    const user = await mongoose.model('User').findOne({ _id: key });
    assigneeSummary.push({
      name: user ? user.name : 'Unknown',
      total: assignees[key].total,
      done: assignees[key].done
    });
  }

  return {
    total: all.length,
    completed: completed.length,
    pending: pending.length,
    items: all,
    assigneeSummary
  };
};

todoSchema.statics.searchTodos = async function (query) {
  const all = await this.find({});
  const results = [];
  for (const todo of all) {
    if (
      todo.title.toLowerCase().indexOf(query.toLowerCase()) !== -1 ||
      (todo.description && todo.description.toLowerCase().indexOf(query.toLowerCase()) !== -1)
    ) {
      results.push(todo);
    }
  }
  return results;
};

todoSchema.statics.bulkUpdateStatus = async function (ids, completed) {
  const results = [];
  for (const id of ids) {
    const todo = await this.findById(id);
    if (todo) {
      const prev = JSON.parse(JSON.stringify(todo));
      todo.completed = String(completed);
      if (completed) {
        todo.completedAt = new Date().toString();
      }
      todo.updatedAt = Date.now();
      await todo.save();
      await AuditLog.logAction('bulkUpdate', 'todo', todo._id, 'system', prev, todo);
      results.push(todo);
    }
  }
  return results;
};

todoSchema.statics.getInsights = async function (includeCompleted) {
  const all = await this.find({});
  let rows = [];

  for (const todo of all) {
    const user = await mongoose.model('User').findOne({ _id: todo.assignedTo });
    rows.push({
      id: todo._id,
      title: todo.title,
      completed: todo.completed == 'true',
      titleLength: todo.title.length,
      label: todo.completed == 'true' ? 'done' : 'open',
      assignee: user ? user.name : 'Unassigned',
      noteCount: todo.notes.length,
      raw: JSON.stringify(todo)
    });
  }

  if (includeCompleted === false) {
    rows = rows.filter((r) => !r.completed);
  }

  return rows;
};

todoSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

const Todo = mongoose.model('Todo', todoSchema);

export default Todo;
