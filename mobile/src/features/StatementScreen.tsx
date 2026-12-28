import { useRouter } from 'expo-router';
import { useState } from 'react';

import { guessCategory } from '../domain/categories';
import { formatRupees } from '../domain/money';
import { exampleStatement, findRecurring, readStatement, shopKey } from '../domain/statement';
import { Button } from '../kit/components/Button';
import { Card, Notice } from '../kit/components/Card';
import { Field } from '../kit/components/Field';
import { IconTile, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { Text } from '../kit/components/Text';
import { CATEGORY_ICONS } from './categoryIcons';
import { useSubscriptions } from './useSubscriptions';

/** Finds charges that come back, in lines copied from a bank statement. The text is not stored. */
export function StatementScreen() {
  const router = useRouter();
  const { items, today, add } = useSubscriptions();
  const [text, setText] = useState('');
  const payments = readStatement(text);
  const running = new Set(items.filter((item) => !item.cancelledOn).map((item) => shopKey(item.name)));
  const found = findRecurring(payments).filter((charge) => !running.has(shopKey(charge.name)));

  const result =
    payments.length === 0
      ? 'No payments found. Each line needs a date, a name and an amount.'
      : found.length === 0
        ? `${payments.length} payments read. Nothing new comes back regularly.`
        : `${payments.length} payments read. ${found.length} ${found.length === 1 ? 'comes' : 'come'} back:`;

  return (
    <Screen title="Search a statement" subtitle="Find charges that come back" onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
      <Card>
        <Text>Copy at least two months from your bank statement. Each line needs a date, a name and an amount.</Text>
        <Field label="Lines from your bank statement" placeholder="2026-12-03, Videobox, 950" multiline autoCorrect={false} value={text} onChangeText={setText} style={{ minHeight: 132, maxHeight: 220 }} />
        {text ? <Button kind="quiet" label="Clear" onPress={() => setText('')} /> : <Button kind="quiet" label="Try it with an example" onPress={() => setText(exampleStatement(today))} />}
      </Card>
      {text ? (
        <Card>
          <Text testID="found" variant="strong" accessibilityLiveRegion="polite">{result}</Text>
          {found.map((charge) => {
            const category = guessCategory(charge.name);
            return (
              <ListRow
                key={charge.name}
                leading={<IconTile icon={CATEGORY_ICONS[category]} />}
                title={charge.name}
                detail={`${formatRupees(charge.amount)} a ${charge.cycle}, seen ${charge.times} times`}
                trailing={
                  <Button
                    small
                    label="Add"
                    accessibilityLabel={`Add ${charge.name}`}
                    onPress={() => void add({ name: charge.name, price: charge.amount, cycle: charge.cycle, category, chargedOn: charge.lastDay, lastUsed: null })}
                  />
                }
              />
            );
          })}
        </Card>
      ) : null}
      <Notice tone="info">The text stays on this phone and is not saved.</Notice>
    </Screen>
  );
}
