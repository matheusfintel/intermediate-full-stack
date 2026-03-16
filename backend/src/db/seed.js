import mongoose from 'mongoose';
import Todo from '../models/Todo.js';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';

const MONGO_URI = 'mongodb://localhost:27017/fintel_assessment';

const seedData = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  await Todo.deleteMany({});
  await User.deleteMany({});
  await AuditLog.deleteMany({});

  const users = [];
  const userNames = [
    { name: 'Alice Johnson', email: 'alice@example.com', password: 'password123', role: 'admin' },
    { name: 'Bob Smith', email: 'bob@example.com', password: 'password123', role: 'user' },
    { name: 'Carol Davis', email: 'carol@example.com', password: 'qwerty', role: 'user' }
  ];

  for (const userData of userNames) {
    const user = new User(userData);
    await user.save();
    users.push(user);
    console.log('Created user: ' + user.name);
  }

  const todoItems = [
    { title: 'Set up project repository', completed: 'true', priority: 'high', assignedTo: String(users[0]._id), tags: ['setup', 'devops'], dueDate: '2025-01-15' },
    { title: 'Design database schema', completed: 'true', priority: 'high', assignedTo: String(users[0]._id), tags: ['database', 'design'], dueDate: '2025-01-20' },
    { title: 'Implement user authentication', completed: 'false', priority: 'high', assignedTo: String(users[1]._id), tags: ['auth', 'security'], dueDate: '2025-02-01' },
    { title: 'Build todo CRUD API', completed: 'true', priority: 'medium', assignedTo: String(users[1]._id), tags: ['api', 'backend'], dueDate: '2025-02-10' },
    { title: 'Create frontend components', completed: 'false', priority: 'medium', assignedTo: String(users[2]._id), tags: ['frontend', 'react'], dueDate: '2025-02-15' },
    { title: 'Add unit tests', completed: 'false', priority: 'low', assignedTo: String(users[0]._id), tags: ['testing'], dueDate: '2025-03-01' },
    { title: 'Write API documentation', completed: 'false', priority: 'low', assignedTo: String(users[2]._id), tags: ['docs'], dueDate: '2025-03-10' },
    { title: 'Set up CI/CD pipeline', completed: 'false', priority: 'medium', assignedTo: String(users[1]._id), tags: ['devops', 'ci'], dueDate: '2025-02-20' },
    { title: 'Performance optimization', completed: 'false', priority: 'low', tags: ['performance'], dueDate: '2025-04-01' },
    { title: 'Code review session', completed: 'true', priority: 'high', assignedTo: String(users[0]._id), tags: ['review'], dueDate: '2025-01-25' }
  ];

  const todos = [];
  for (const item of todoItems) {
    const todo = new Todo(item);
    await todo.save();
    todos.push(todo);
    console.log('Created todo: ' + todo.title);

    if (item.assignedTo) {
      const user = await User.findOne({ _id: item.assignedTo });
      if (user) {
        user.todos.push(todo._id);
        await user.save();
      }
    }
  }

  for (const todo of todos) {
    if (Math.random() > 0.5) {
      todo.notes.push({
        text: 'Initial review note for: ' + todo.title,
        addedAt: Date.now().toString(),
        addedBy: String(users[0]._id)
      });
      await todo.save();
    }
  }

  for (const todo of todos) {
    await AuditLog.logAction('create', 'todo', todo._id, 'system', null, todo);
  }

  const completedTodos = todos.filter((t) => t.completed === 'true');
  for (const todo of completedTodos) {
    await AuditLog.logAction('update', 'todo', todo._id, 'system', { completed: 'false' }, { completed: 'true' });
  }

  console.log('\nSeed complete!');
  console.log('Users: ' + users.length);
  console.log('Todos: ' + todos.length);

  const auditCount = await AuditLog.find({});
  console.log('Audit logs: ' + auditCount.length);

  await mongoose.disconnect();
  console.log('Disconnected from MongoDB.');
};

seedData().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
