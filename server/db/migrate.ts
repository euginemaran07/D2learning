import fs from 'node:fs';
import path from 'node:path';
import type Database from 'better-sqlite3';
import { env } from '../config/env';
import { createDbConnection } from './connection';

export function runMigrations(db: Database.Database, migrationsDir?: string): string[] {
  const dir = migrationsDir ?? path.resolve(process.cwd(), 'server', 'db', 'migrations');
  if (!fs.existsSync(dir)) {
    throw new Error(`Migrations directory not found: ${dir}`);
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const applied = new Set(
    (db.prepare('SELECT name FROM _migrations').all() as { name: string }[]).map((r) => r.name)
  );

  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const newlyApplied: string[] = [];

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    const disableFk = sql.includes('-- @no-fk');
    const apply = db.transaction(() => {
      db.exec(sql);
      db.prepare('INSERT INTO _migrations (name) VALUES (?)').run(file);
    });
    if (disableFk) {
      db.pragma('foreign_keys = OFF');
    }
    try {
      apply();
    } finally {
      if (disableFk) {
        db.pragma('foreign_keys = ON');
      }
    }
    newlyApplied.push(file);
  }

  return newlyApplied;
}

const isDirectRun =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes('migrate');

if (isDirectRun) {
  const db = createDbConnection(env.DB_PATH);
  try {
    const applied = runMigrations(db);
    console.log(
      applied.length > 0
        ? `Applied migrations: ${applied.join(', ')}`
        : 'All migrations already applied.'
    );
  } finally {
    db.close();
  }
}
