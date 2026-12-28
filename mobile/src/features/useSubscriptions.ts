import type { SQLiteDatabase } from 'expo-sqlite';

import * as repository from '../data/subscriptionRepository';
import type { NewSubscription, Subscription } from '../domain/subscriptions';
import { useToast } from '../kit/components/Feedback';
import { useToday } from '../kit/useToday';
import { useData } from '../store';

/** The list, and everything a person can do with it. */
export function useSubscriptions() {
  const { data, change } = useData();
  const today = useToday();
  const toast = useToast();

  /** For work that the database refuses when a running subscription has the same name. */
  async function tryChange(name: string, done: string, work: (db: SQLiteDatabase) => Promise<boolean>) {
    let accepted = true;
    const saved = await change(async (db) => {
      accepted = await work(db);
    });
    if (!saved) return;
    if (accepted) toast({ text: done });
    else toast({ tone: 'bad', text: `${name} is already in the list.` });
  }

  const startAgain = (item: Subscription) => tryChange(item.name, `${item.name} runs again.`, (db) => repository.startAgain(db, item.id));

  return {
    items: data.items,
    today,
    startAgain,
    add: (item: NewSubscription) => tryChange(item.name, `${item.name} is added.`, (db) => repository.addSubscription(db, item)),
    edit: (id: number, item: NewSubscription) => tryChange(item.name, 'The change is saved.', (db) => repository.changeSubscription(db, id, item)),
    async use(item: Subscription) {
      if (!(await change((db) => repository.markUsed(db, item.id, today)))) return;
      toast({ text: `You used ${item.name} today.`, action: { label: 'Undo', onPress: () => void change((db) => repository.markUsed(db, item.id, item.lastUsed)) } });
    },
    async cancel(item: Subscription) {
      if (!(await change((db) => repository.markCancelled(db, item.id, today)))) return;
      toast({ text: `${item.name} is cancelled.`, action: { label: 'Undo', onPress: () => void startAgain(item) } });
    },
    async remove(item: Subscription) {
      if (!(await change((db) => repository.removeSubscription(db, item.id)))) return;
      toast({ text: `${item.name} is removed.`, action: { label: 'Undo', onPress: () => void change((db) => repository.putBack(db, item)) } });
    },
  };
}
