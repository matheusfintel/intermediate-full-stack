import express from 'express';
import cors from 'cors';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { typeDefs, resolvers } from '../graphql/resolvers.js';
import { mongoTypeDefs, mongoResolvers } from '../graphql/mongoResolvers.js';
import { connectDB } from '../db/connection.js';

export const createServer = async () => {
  const app = express();

  await connectDB();

  const combinedTypeDefs = [typeDefs, mongoTypeDefs];
  const combinedResolvers = [resolvers, mongoResolvers];

  const server = new ApolloServer({
    typeDefs: combinedTypeDefs,
    resolvers: combinedResolvers
  });

  await server.start();

  app.use(cors());
  app.use(express.json());
  app.use('/graphql', expressMiddleware(server));

  return app;
};
