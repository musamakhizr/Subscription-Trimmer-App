import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import * as repository from '../data/subscriptionRepository';
import { useWriteQueue } from '../data/useWriteQueue';
import { formatRupees } from '../domain/money';
import { sortForReview, summarize, yearlyCost, type NewSubscription, type Subscription } from '../domain/subscriptions';
import { colors, radius } from '../theme';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';
import { UndoBar } from '../ui/UndoBar';
import { NewSubscriptionForm } from './NewSubscriptionForm';
import { StatementCard } from './StatementCard';
import { SubscriptionCard } from './SubscriptionCard';
import { useToday } from './useToday';

export function SubscriptionScreen() {
  const db = useSQLiteContext();
  const today = useToday();
  const { enqueue, problem } = useWriteQueue();
  const [items, setItems] = useState<Subscription[] | null>(null);
  const [justCancelled, setJustCancelled] = useState<Subscription | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  /** Does the work, then shows what the database holds now. */
  function change(work: () => Promise<unknown>) {
    setNotice(null);
    enqueue(async () => {
      await work();
      setItems(await repository.listSubscriptions(db));
    });
  }

  useEffect(() => {
    enqueue(async () => setItems(await repository.listSubscriptions(db)));
  }, [db, enqueue]);

  if (!items) return <Screen problem={problem}>{null}</Screen>;

  function add(item: NewSubscription) {
    change(async () => {
      if (!(await repository.addSubscription(db, item))) setNotice(`${item.name} is already in the list.`);
    });
  }

  function startAgain(item: Subscription) {
    change(async () => {
      if (!(await repository.startAgain(db, item.id))) setNotice(`${item.name} is already in the list.`);
    });
  }

  function openPage(link: string) {
    setNotice(null);
    Linking.openURL(link).catch(() => setNotice('The page could not be opened.'));
  }

  const summary = summarize(items, today);
  const cancelled = items.filter((item) => item.cancelledOn);

  return (
    <Screen
      problem={problem ?? notice}
      footer={
        justCancelled ? (
          <UndoBar
            key={justCancelled.id}
            message={`${justCancelled.name} is cancelled.`}
            onUndo={() => {
              startAgain(justCancelled);
              setJustCancelled(null);
            }}
            onExpire={() => setJustCancelled(null)}
          />
        ) : null
      }
    >
      <Text variant="title" accessibilityRole="header" style={{ color: colors.onBackground }}>Subscription trimmer</Text>
      <View>
        <Text variant="small" style={{ color: colors.muteOnBackground }}>You pay every month</Text>
        <Text testID="per-month" variant="huge" adjustsFontSizeToFit numberOfLines={1} style={{ color: colors.onBackground }}>
          {formatRupees(summary.perMonth)}
        </Text>
        <Text testID="per-year" variant="small" style={{ color: colors.muteOnBackground }}>{formatRupees(summary.perYear)} in a year</Text>
      </View>

      {summary.unused > 0 ? (
        <View style={styles.saving}>
          <Text testID="saving" variant="heading" style={{ color: '#fff' }}>Save {formatRupees(summary.unusedPerYear)} a year</Text>
          <Text style={{ color: '#ffe3e7' }}>
            {summary.unused === 1 ? '1 subscription was' : `${summary.unused} subscriptions were`} not used for 30 days.
          </Text>
        </View>
      ) : null}

      {items.length === cancelled.length ? <Card><Text>No running subscriptions.</Text></Card> : null}
      {sortForReview(items, today).map((item) => (
        <SubscriptionCard
          key={item.id}
          item={item}
          today={today}
          onUsed={() => change(() => repository.markUsed(db, item.id, today))}
          onOpen={openPage}
          onCancelled={() => {
            change(() => repository.markCancelled(db, item.id, today));
            setJustCancelled(item);
          }}
          onRemove={() => change(() => repository.removeSubscription(db, item.id))}
        />
      ))}

      <StatementCard known={items} today={today} onAdd={add} />
      <NewSubscriptionForm today={today} onAdd={add} />

      {cancelled.length > 0 ? (
        <Card style={{ gap: 8 }}>
          <Text variant="heading">Cancelled</Text>
          <Text testID="saved" variant="small">You save {formatRupees(summary.savedPerYear)} a year.</Text>
          {cancelled.map((item) => (
            <View key={item.id} style={styles.row}>
              <Text style={{ flex: 1 }} numberOfLines={1}>{item.name}</Text>
              <Text variant="small">{formatRupees(yearlyCost(item))}</Text>
              <Button label="Start again" kind="link" small accessibilityLabel={`Start ${item.name} again`} onPress={() => startAgain(item)} />
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  saving: { backgroundColor: colors.pop, borderRadius: radius.card, padding: 16, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
