import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { cancelGuide, GUIDES_CHECKED_ON } from '../domain/cancelGuides';
import { daysBetween, formatDay, type Day } from '../domain/dates';
import { formatRupees } from '../domain/money';
import { describeLastUse, isUnused, nextCharge, type Subscription } from '../domain/subscriptions';
import { colors, radius } from '../theme';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ConfirmButton } from '../ui/ConfirmButton';
import { Text } from '../ui/Text';

type Props = {
  item: Subscription;
  today: Day;
  onUsed: () => void;
  onOpen: (link: string) => void;
  onCancelled: () => void;
  onRemove: () => void;
};

export function SubscriptionCard({ item, today, onUsed, onOpen, onCancelled, onRemove }: Props) {
  const [showsGuide, setShowsGuide] = useState(false);
  const unused = isUnused(item, today);
  const next = nextCharge(item, today);
  const days = daysBetween(today, next);
  const guide = cancelGuide(item.name);

  return (
    <Card testID="subscription" style={[{ gap: 10 }, unused && styles.unused]}>
      <View style={styles.row}>
        <Text variant="strong" numberOfLines={1} style={{ flex: 1 }}>{item.name}</Text>
        <Text variant="strong">{formatRupees(item.price)}<Text variant="small"> a {item.cycle}</Text></Text>
      </View>
      <View style={styles.row}>
        <Text variant="small" style={[{ flex: 1 }, unused && { color: colors.bad }]}>{describeLastUse(item.lastUsed, today)}</Text>
        <Text variant="small">{days === 0 ? 'Charged today' : days === 1 ? 'Charged tomorrow' : `Charge in ${days} days`}</Text>
      </View>
      <View style={styles.row}>
        <Button label="I used it today" kind="quiet" small accessibilityLabel={`I used ${item.name} today`} onPress={onUsed} style={{ flex: 1 }} />
        <Button
          label={showsGuide ? 'Close' : 'How to cancel'}
          kind="quiet"
          small
          accessibilityLabel={showsGuide ? `Close the steps for ${item.name}` : `How to cancel ${item.name}`}
          onPress={() => setShowsGuide(!showsGuide)}
          style={{ flex: 1 }}
        />
      </View>
      {showsGuide ? (
        <View style={styles.guide}>
          <Text variant="strong">Cancel before {formatDay(next)}</Text>
          {guide.steps.map((step, index) => (
            <Text key={step}>{index + 1}. {step}</Text>
          ))}
          <Text variant="small">{guide.after}</Text>
          {guide.service ? <Text variant="small">Steps from the {guide.service} help page, read on {formatDay(GUIDES_CHECKED_ON)}.</Text> : null}
          {guide.link ? <Button label="Open the page" kind="quiet" onPress={() => onOpen(guide.link!)} style={{ backgroundColor: colors.card }} /> : null}
          <Button label="I cancelled it" onPress={onCancelled} />
          <ConfirmButton label="Remove from this list" confirmLabel="Tap again to remove it" onConfirm={onRemove} />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  unused: { borderWidth: 3, borderColor: colors.pop, padding: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  guide: { gap: 8, backgroundColor: colors.soft, borderRadius: radius.control, padding: 12 },
});
