import type { SQLiteDatabase } from 'expo-sqlite';

import type { Day } from '../domain/dates';
import type { NewSubscription, Subscription } from '../domain/subscriptions';

export type Subscriptions = { items: Subscription[]; hasExamples: boolean };

export async function loadSubscriptions(db: SQLiteDatabase): Promise<Subscriptions> {
  return {
    items: await db.getAllAsync<Subscription>(
      `SELECT id, name, price, cycle, category, charged_on AS chargedOn, last_used AS lastUsed, cancelled_on AS cancelledOn
       FROM subscriptions ORDER BY id`,
    ),
    hasExamples: (await db.getFirstAsync('SELECT id FROM examples')) !== null,
  };
}

/** Returns false when a running subscription already has this name. */
export async function addSubscription(db: SQLiteDatabase, item: NewSubscription): Promise<boolean> {
  const { changes } = await db.runAsync(
    'INSERT OR IGNORE INTO subscriptions (name, price, cycle, category, charged_on, last_used) VALUES (?, ?, ?, ?, ?, ?)',
    item.name,
    item.price,
    item.cycle,
    item.category,
    item.chargedOn,
    item.lastUsed,
  );
  return changes > 0;
}

/** Returns false when another running subscription already has this name. */
export async function changeSubscription(db: SQLiteDatabase, id: number, item: NewSubscription): Promise<boolean> {
  const { changes } = await db.runAsync(
    'UPDATE OR IGNORE subscriptions SET name = ?, price = ?, cycle = ?, category = ?, charged_on = ?, last_used = ? WHERE id = ?',
    item.name,
    item.price,
    item.cycle,
    item.category,
    item.chargedOn,
    item.lastUsed,
    id,
  );
  return changes > 0;
}

/** Null takes the mark back when nothing was known before. */
export async function markUsed(db: SQLiteDatabase, id: number, day: Day | null): Promise<void> {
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

/** Undo of a removal. */
export async function putBack(db: SQLiteDatabase, item: Subscription): Promise<void> {
  await db.runAsync(
    'INSERT OR IGNORE INTO subscriptions (id, name, price, cycle, category, charged_on, last_used, cancelled_on) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    item.id,
    item.name,
    item.price,
    item.cycle,
    item.category,
    item.chargedOn,
    item.lastUsed,
    item.cancelledOn,
  );
}
