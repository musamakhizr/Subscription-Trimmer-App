import type { SQLiteDatabase } from 'expo-sqlite';

import type { Day } from '../domain/dates';
import type { NewSubscription, Subscription } from '../domain/subscriptions';

export function listSubscriptions(db: SQLiteDatabase): Promise<Subscription[]> {
  return db.getAllAsync<Subscription>(
    `SELECT id, name, price, cycle, charged_on AS chargedOn, last_used AS lastUsed, cancelled_on AS cancelledOn
     FROM subscriptions ORDER BY id`,
  );
}

/** Returns false when a running subscription already has this name. */
export async function addSubscription(db: SQLiteDatabase, item: NewSubscription): Promise<boolean> {
  const { changes } = await db.runAsync(
    'INSERT OR IGNORE INTO subscriptions (name, price, cycle, charged_on, last_used) VALUES (?, ?, ?, ?, ?)',
    item.name,
    item.price,
    item.cycle,
    item.chargedOn,
    item.lastUsed,
  );
  return changes > 0;
}

export async function markUsed(db: SQLiteDatabase, id: number, day: Day): Promise<void> {
  await db.runAsync('UPDATE subscriptions SET last_used = ? WHERE id = ?', day, id);
}

export async function markCancelled(db: SQLiteDatabase, id: number, day: Day): Promise<void> {
  await db.runAsync('UPDATE subscriptions SET cancelled_on = ? WHERE id = ?', day, id);
}

/** Returns false when the same subscription was added again meanwhile. */
export async function startAgain(db: SQLiteDatabase, id: number): Promise<boolean> {
  const { changes } = await db.runAsync('UPDATE OR IGNORE subscriptions SET cancelled_on = NULL WHERE id = ?', id);
  return changes > 0;
}

export async function removeSubscription(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM subscriptions WHERE id = ?', id);
}
