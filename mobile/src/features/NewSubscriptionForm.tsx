import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { addDays, type Day } from '../domain/dates';
import { parseAmount } from '../domain/number';
import type { Cycle, NewSubscription } from '../domain/subscriptions';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Choice } from '../ui/Choice';
import { DateStepper } from '../ui/DateStepper';
import { Field } from '../ui/Field';
import { Text } from '../ui/Text';

const CYCLES: { value: Cycle; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

const LAST_USE = [
  { value: 0, label: 'Today' },
  { value: 14, label: '2 weeks ago' },
  { value: 60, label: '2 months ago' },
  { value: -1, label: 'Never' },
];

export function NewSubscriptionForm({ today, onAdd }: { today: Day; onAdd: (item: NewSubscription) => void }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [cycle, setCycle] = useState<Cycle>('month');
  const [chargedOn, setChargedOn] = useState(today);
  const [lastUse, setLastUse] = useState(0);
  const [hint, setHint] = useState<string | null>(null);

  function add() {
    const item = {
      name: name.trim(),
      price: Math.round(parseAmount(price)),
      cycle,
      chargedOn,
      lastUsed: lastUse < 0 ? null : addDays(today, -lastUse),
    };
    if (!item.name || !item.price) {
      setHint('Please write a name and a price.');
      return;
    }
    onAdd(item);
    setName('');
    setPrice('');
    setHint(null);
  }

  return (
    <Card style={{ gap: 10 }}>
      <Text variant="heading">Add one yourself</Text>
      <View style={styles.row}>
        <Field label="Subscription name" placeholder="Name" value={name} onChangeText={setName} style={{ flex: 1 }} />
        <Field label="Price in rupees" placeholder="Rs" keyboardType="number-pad" value={price} onChangeText={setPrice} style={{ width: 104 }} />
      </View>
      <Text variant="small">Paid every</Text>
      <Choice label="Paid every" options={CYCLES} value={cycle} onChange={setCycle} />
      <DateStepper label="Last charge" value={chargedOn} onChange={setChargedOn} />
      <Text variant="small">Last used</Text>
      <Choice label="Last used" options={LAST_USE} value={lastUse} onChange={setLastUse} />
      {hint ? <Text variant="small" accessibilityRole="alert">{hint}</Text> : null}
      <Button label="Add subscription" onPress={add} />
    </Card>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 8 } });
