import { useLocalSearchParams, useRouter } from 'expo-router';
import ExternalLink from 'lucide-react-native/icons/external-link';
import Pencil from 'lucide-react-native/icons/pencil';
import Repeat from 'lucide-react-native/icons/repeat';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { cancelGuide, GUIDES_CHECKED_ON } from '../domain/cancelGuides';
import { CATEGORY_NAMES } from '../domain/categories';
import { describeWait, savedSoFar } from '../domain/charges';
import { formatDay } from '../domain/dates';
import { formatRupees } from '../domain/money';
import { describeLastUse, isUnused, nextCharge, yearlyCost, type Subscription } from '../domain/subscriptions';
import { Button, IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { useToast } from '../kit/components/Feedback';
import { Badge, Divider, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Trash } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';
import { SubscriptionForm } from './SubscriptionForm';
import { useSubscriptions } from './useSubscriptions';

export function SubscriptionScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, today, use, cancel, startAgain, edit, remove } = useSubscriptions();
  const [editing, setEditing] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/list'));

  const item = items.find((one) => String(one.id) === id);
  if (!item) {
    return (
      <Screen title="Subscription" onBack={back}>
        <EmptyState icon={Repeat} title="It is not here any more" text="It was removed, or the link is old." action={{ label: 'All subscriptions', onPress: back }} />
      </Screen>
    );
  }
  const next = nextCharge(item, today);

  return (
    <>
      <Screen
        title={item.name}
        subtitle={CATEGORY_NAMES[item.category]}
        onBack={back}
        actions={
          <>
            {item.cancelledOn ? null : <IconButton icon={Pencil} label="Change it" on="hero" onPress={() => setEditing(true)} />}
            <IconButton
              icon={Trash}
              label="Remove from the list"
              on="hero"
              onPress={() => {
                back();
                void remove(item);
              }}
            />
          </>
        }
        hero={
          <View style={{ marginTop: space.s }}>
            <Text testID="price" variant="huge" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1}>{formatRupees(item.price)}</Text>
            <Text color={colors.onHeroMute}>{item.cycle === 'year' ? 'a year' : `a ${item.cycle}, ${formatRupees(yearlyCost(item))} in a year`}</Text>
          </View>
        }
      >
        {item.cancelledOn ? (
          <Card title={`Cancelled on ${formatDay(item.cancelledOn)}`}>
            <ListRow title="You save in a year" value={formatRupees(yearlyCost(item))} valueColor={colors.good} />
            <Divider />
            <ListRow testID="saved-so-far" title="Saved until today" detail="Charges that did not come any more" value={formatRupees(savedSoFar(item, today))} valueColor={colors.good} />
            <Button kind="quiet" label="Start it again" onPress={() => void startAgain(item)} />
          </Card>
        ) : (
          <>
            <Card>
              <ListRow
                title={describeLastUse(item.lastUsed, today)}
                detail={isUnused(item, today) ? 'Do you still need it?' : undefined}
                below={<Badge label={isUnused(item, today) ? 'Not used' : 'In use'} tone={isUnused(item, today) ? 'bad' : 'good'} />}
              />
              {item.lastUsed === today ? null : <Button kind="quiet" label="I used it today" onPress={() => void use(item)} />}
              <Divider />
              <ListRow testID="next-charge" title="Next charge" detail={describeWait(next, today)} value={formatDay(next)} />
            </Card>
            <CancelCard item={item} before={formatDay(next)} onCancelled={() => void cancel(item)} />
          </>
        )}
      </Screen>
      <SubscriptionForm
        open={editing}
        today={today}
        item={item}
        onClose={() => setEditing(false)}
        onSave={(changed) => {
          setEditing(false);
          void edit(item.id, changed);
        }}
      />
    </>
  );
}

function CancelCard({ item, before, onCancelled }: { item: Subscription; before: string; onCancelled: () => void }) {
  const { colors } = useTheme();
  const toast = useToast();
  const { service, steps, after, link } = cancelGuide(item.name);
  return (
    <Card title="How to cancel">
      <Text>{`Cancel before ${before}, or it is charged again.`}</Text>
      {steps.map((step, index) => (
        <View key={step} style={styles.step}>
          <View style={[styles.number, { backgroundColor: colors.linkSoft }]}>
            <Text variant="small" color={colors.link} style={{ fontWeight: '700' }}>{index + 1}</Text>
          </View>
          <Text style={{ flex: 1 }}>{step}</Text>
        </View>
      ))}
      <Text variant="small" mute>{after}</Text>
      {service ? <Text variant="small" mute>{`Steps from the ${service} help page, read on ${formatDay(GUIDES_CHECKED_ON)}.`}</Text> : null}
      {link ? <Button kind="quiet" icon={ExternalLink} label="Open the page" onPress={() => Linking.openURL(link).catch(() => toast({ tone: 'bad', text: 'The page could not be opened.' }))} /> : null}
      <Button label="I cancelled it" onPress={onCancelled} />
    </Card>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: space.m, alignItems: 'flex-start' },
  number: { width: 26, height: 26, borderRadius: radius.s, alignItems: 'center', justifyContent: 'center' },
});
