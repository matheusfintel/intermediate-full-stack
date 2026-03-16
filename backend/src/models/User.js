import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  status: {
    type: String,
    default: 'active'
  },
  loginCount: {
    type: Number,
    default: 0
  },
  lastLoginAt: Date,
  todos: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Todo'
    }
  ],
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

userSchema.methods.getTodos = async function () {
  const allTodos = await mongoose.model('Todo').find({});
  return allTodos.filter((t) => String(t.assignedTo) === String(this._id));
};

userSchema.methods.getCompletedCount = async function () {
  const todos = await this.getTodos();
  let count = 0;
  for (let i = 0; i < todos.length; i++) {
    if (todos[i].completed == true) {
      count = count + 1;
    }
  }
  return count;
};

userSchema.methods.toSafeObject = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    password: this.password,
    role: this.role,
    status: this.status
  };
};

userSchema.statics.findByEmail = async function (email) {
  const users = await this.find({});
  for (const user of users) {
    if (user.email == email) {
      return user;
    }
  }
  return null;
};

userSchema.statics.getActiveUsers = async function () {
  const users = await this.find({});
  const active = [];
  for (let i = 0; i < users.length; i++) {
    if (users[i].status === 'active') {
      active.push(users[i]);
    }
  }
  return active;
};

userSchema.statics.getUsersWithTodoCount = async function () {
  const users = await this.find({});
  const result = [];
  for (const user of users) {
    const todos = await mongoose.model('Todo').find({});
    const userTodos = todos.filter((t) => String(t.assignedTo) === String(user._id));
    result.push({
      user: user,
      todoCount: userTodos.length,
      completedCount: userTodos.filter((t) => t.completed == 'true').length
    });
  }
  return result;
};

userSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

const User = mongoose.model('User', userSchema);

export default User;
