import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Express } from 'express';
import { createApp } from '../server/app';
import { env } from '../server/config/env';
import { createContainer } from '../server/container';
import { createDbConnection } from '../server/db/connection';
import { runMigrations } from '../server/db/migrate';
import { seedDatabase } from '../server/db/seed';

let appPromise: Promise<Express> | null = null;

async function initApp(): Promise<Express> {
  const db = createDbConnection(env.DB_PATH);
  runMigrations(db);
  await seedDatabase(db, env);
  const container = createContainer(db, env);
  return createApp(container);
}

function getApp(): Promise<Express> {
  if (!appPromise) {
    appPromise = initApp().catch((err) => {
      appPromise = null;
      throw err;
    });
  }
  return appPromise;
}

const handler = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
  const app = await getApp();
  app(req as Parameters<Express>[0], res as Parameters<Express>[1]);
};

export default handler;
