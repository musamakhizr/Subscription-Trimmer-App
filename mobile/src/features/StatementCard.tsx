import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Day } from '../domain/dates';
import { formatRupees } from '../domain/money';
import { exampleStatement, findRecurring, readStatement, shopKey } from '../domain/statement';
import type { NewSubscription, Subscription } from '../domain/subscriptions';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { Text } from '../ui/Text';

type Props = { known: Subscription[]; today: Day; onAdd: (item: NewSubscription) => void };

/** Finds charges that come back, in lines copied from a bank statement. The text is not stored. */
export function StatementCard({ known, today, onAdd }: Props) {
  const [text, setText] = useState('');
  const payments = readStatement(text);
  const running = new Set(known.filter((item) => !item.cancelledOn).map((item) => shopKey(item.name)));
  const found = findRecurring(payments).filter((charge) => !running.has(shopKey(charge.name)));

  return (
    <Card style={{ gap: 10 }}>
      <Text variant="heading">Find charges that come back</Text>
      <Text variant="small">Copy lines from your bank statement: date, name, amount. At least two months. The text stays on this phone and is not saved.</Text>
      <Field
        label="Lines from your bank statement"
        placeholder="2026-12-03, Videobox, 950"
        multiline
        autoCorrect={false}
        value={text}
        onChangeText={setText}
        style={styles.text}
      />
      {text ? (
        <Button label="Clear" kind="quiet" small onPress={() => setText('')} />
      ) : (
        <Button label="Try it with an example" kind="quiet" small onPress={() => setText(exampleStatement(today))} />
      )}
      {text ? (
        <Text testID="found" variant="strong">
          {payments.length === 0
            ? 'No payments found. Each line needs a date, a name and an amount.'
            : found.length === 0
              ? `${payments.length} payments read. Nothing new comes back regularly.`
              : `${payments.length} payments read. ${found.length} ${found.length === 1 ? 'comes' : 'come'} back:`}
        </Text>
      ) : null}
      {found.map((charge) => (
        <View key={charge.name} style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text variant="strong" numberOfLines={1}>{charge.name}</Text>
            <Text variant="small">{formatRupees(charge.amount)} a {charge.cycle}, seen {charge.times} times</Text>
          </View>
          <Button
            label="Add"
            small
            accessibilityLabel={`Add ${charge.name}`}
            onPress={() => onAdd({ name: charge.name, price: charge.amount, cycle: charge.cycle, chargedOn: charge.lastDay, lastUsed: null })}
          />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  text: { minHeight: 96, paddingTop: 12, textAlignVertical: 'top', fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
