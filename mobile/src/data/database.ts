import type { SQLiteDatabase } from 'expo-sqlite';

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
];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let version = row?.user_version ?? 0; version < MIGRATIONS.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[version]!);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
