import { createServer } from './createServer.js';

export const runServer = async () => {
  const app = await createServer();
  const port = process.env.PORT || 4000;

  app.listen(port, () => {
    console.log(`GraphQL server running at http://localhost:${port}/graphql`);
  });
};
