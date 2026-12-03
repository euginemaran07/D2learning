import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Express } from 'express';
import { createApp } from './app';
import { env } from './config/env';
import { createContainer } from './container';
import { createDbConnection } from './db/connection';
import { runMigrations } from './db/migrate';
import { seedDatabase } from './db/seed';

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

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const app = await getApp();
  app(req as Parameters<Express>[0], res as Parameters<Express>[1]);
}
