import express from 'express';
import cors from 'cors';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';

const typeDefs = `#graphql
  type Todo {
    id: ID!
    title: String!
    completed: Boolean!
  }

  type Query {
    todos: [Todo!]!
  }

  type Mutation {
    createTodo(title: String!): Todo!
    updateTodo(id: ID!, title: String, completed: Boolean): Todo!
    deleteTodo(id: ID!): Boolean!
  }
`;

const todos = [
  { id: '1', title: 'Set up repository', completed: true },
  { id: '2', title: 'Build todo UI', completed: false }
];
let nextId = 3;

const resolvers = {
  Query: {
    todos: () => todos
  },
  Mutation: {
    createTodo: (_, { title }) => {
      const todo = { id: String(nextId++), title, completed: false };
      todos.push(todo);
      return todo;
    },
    updateTodo: (_, { id, title, completed }) => {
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
    },
    deleteTodo: (_, { id }) => {
      const index = todos.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new Error('Todo not found');
      }
      todos.splice(index, 1);
      return true;
    }
  }
};

const app = express();
const server = new ApolloServer({ typeDefs, resolvers });

await server.start();

app.use(cors());
app.use(express.json());
app.use('/graphql', expressMiddleware(server));

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`GraphQL server running at http://localhost:${port}/graphql`);
});
