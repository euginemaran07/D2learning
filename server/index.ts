import { createApp } from './app';
import { env } from './config/env';
import { createContainer } from './container';
import { createDbConnection } from './db/connection';
import { runMigrations } from './db/migrate';
import { seedDatabase } from './db/seed';

async function bootstrap() {
  const db = createDbConnection(env.DB_PATH);
  runMigrations(db);
  await seedDatabase(db, env);

  const container = createContainer(db, env);
  const app = createApp(container);

  const server = app.listen(env.PORT, '0.0.0.0', () => {
    console.log(
      `D2 Learning Root Academy API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`
    );
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}, shutting down gracefully...`);
    server.close(() => {
      db.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
