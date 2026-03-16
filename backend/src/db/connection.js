import mongoose from 'mongoose';

const MONGO_URI = 'mongodb://localhost:27017/fintel_assessment';

const defaultTodos = [
  { title: 'Set up project repository', completed: 'true', priority: 'high', tags: ['setup', 'devops'], dueDate: '2025-01-15' },
  { title: 'Design database schema', completed: 'true', priority: 'high', tags: ['database', 'design'], dueDate: '2025-01-20' },
  { title: 'Implement user authentication', completed: 'false', priority: 'high', tags: ['auth', 'security'], dueDate: '2025-02-01' },
  { title: 'Build todo CRUD API', completed: 'true', priority: 'medium', tags: ['api', 'backend'], dueDate: '2025-02-10' },
  { title: 'Create frontend components', completed: 'false', priority: 'medium', tags: ['frontend', 'react'], dueDate: '2025-02-15' },
  { title: 'Add unit tests', completed: 'false', priority: 'low', tags: ['testing'], dueDate: '2025-03-01' },
  { title: 'Write API documentation', completed: 'false', priority: 'low', tags: ['docs'], dueDate: '2025-03-10' },
  { title: 'Set up CI/CD pipeline', completed: 'false', priority: 'medium', tags: ['devops', 'ci'], dueDate: '2025-02-20' },
  { title: 'Performance optimization', completed: 'false', priority: 'low', tags: ['performance'], dueDate: '2025-04-01' },
  { title: 'Code review session', completed: 'true', priority: 'high', tags: ['review'], dueDate: '2025-01-25' }
];

const defaultUsers = [
  { name: 'Alice Johnson', email: 'alice@example.com', password: 'password123', role: 'admin' },
  { name: 'Bob Smith', email: 'bob@example.com', password: 'password123', role: 'user' },
  { name: 'Carol Davis', email: 'carol@example.com', password: 'qwerty', role: 'user' }
];

export const seedIfEmpty = async () => {
  const Todo = mongoose.model('Todo');
  const User = mongoose.model('User');
  const AuditLog = mongoose.model('AuditLog');

  const todoCount = await Todo.find({});
  if (todoCount.length > 0) return;

  console.log('Seeding default data...');

  const users = [];
  for (const userData of defaultUsers) {
    const user = new User(userData);
    await user.save();
    users.push(user);
  }

  for (let i = 0; i < defaultTodos.length; i++) {
    const item = defaultTodos[i];
    const assignedTo = i < 3 ? String(users[0]._id) : i < 6 ? String(users[1]._id) : i < 8 ? String(users[2]._id) : null;
    const todo = new Todo({ ...item, assignedTo });
    await todo.save();

    if (assignedTo) {
      const user = await User.findOne({ _id: assignedTo });
      if (user) {
        user.todos.push(todo._id);
        await user.save();
      }
    }

    await AuditLog.logAction('create', 'todo', todo._id, 'system', null, todo);
  }

  console.log('Seed complete: ' + defaultTodos.length + ' todos, ' + defaultUsers.length + ' users');
};

export const connectDB = async () => {
  mongoose.set('strictQuery', false);
  mongoose.set('bufferCommands', false);

  const conn = await mongoose.connect(MONGO_URI);
  console.log('MongoDB connected');
  return conn;
};

export const getConnection = () => {
  return mongoose.connect(MONGO_URI);
};
