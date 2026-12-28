import type { SQLiteDatabase } from 'expo-sqlite';

import { migrate } from '../kit/data/database';
import { EXAMPLES } from './examples';

export const DATABASE_NAME = 'subscription-trimmer.db';

/**
 * Each entry moves the database one version up. Never edit an entry that has shipped: add a new one.
 */
const MIGRATIONS = [
  `CREATE TABLE subscriptions (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL COLLATE NOCASE,
     price INTEGER NOT NULL CHECK (price > 0),
     cycle TEXT NOT NULL CHECK (cycle IN ('week', 'month', 'year')),
     charged_on TEXT NOT NULL,
     last_used TEXT,
     cancelled_on TEXT
   );
   -- One row for each running subscription. A cancelled one may be started again later.
   CREATE UNIQUE INDEX one_running ON subscriptions (name) WHERE cancelled_on IS NULL;

   -- Invented examples, so the first screen is not empty.
   INSERT INTO subscriptions (name, price, cycle, charged_on, last_used) VALUES
     ('Netflix', 1100, 'month', date('now', 'localtime', '-22 days'), date('now', 'localtime', '-1 day')),
     ('City Gym', 3500, 'month', date('now', 'localtime', '-12 days'), date('now', 'localtime', '-47 days')),
     ('Spotify', 350, 'month', date('now', 'localtime', '-5 days'), date('now', 'localtime')),
     ('Web address', 4800, 'year', date('now', 'localtime', '-200 days'), date('now', 'localtime', '-3 days')),
     ('Photo editor', 900, 'month', date('now', 'localtime', '-26 days'), NULL);`,

  // Version 2 knows what a subscription is for. The names are the ones that leave no doubt.
  `ALTER TABLE subscriptions ADD COLUMN category TEXT NOT NULL DEFAULT 'other'
     CHECK (category IN ('video', 'music', 'sport', 'apps', 'internet', 'reading', 'other'));
   UPDATE subscriptions SET category = CASE
     WHEN name LIKE '%netflix%' OR name LIKE '%youtube%' THEN 'video'
     WHEN name LIKE '%spotify%' THEN 'music'
     WHEN name LIKE '%gym%' THEN 'sport'
     WHEN name = 'Web address' THEN 'internet'
     WHEN name = 'Photo editor' THEN 'apps'
     ELSE 'other' END;

   -- One row while the app may hold invented examples: only after a new installation.
   CREATE TABLE examples (id INTEGER PRIMARY KEY CHECK (id = 1));`,
];

/** What the person has written. For backup, restore and delete. */
export const TABLES = ['subscriptions', 'examples'];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  const before = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  await migrate(db, MIGRATIONS);
  // Only a new installation gets examples. Whoever used version 1 keeps exactly what they had.
  if (!before?.user_version) await db.withTransactionAsync(() => db.execAsync(EXAMPLES));
}
