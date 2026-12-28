import { useRouter } from 'expo-router';
import Repeat from 'lucide-react-native/icons/repeat';
import ScanText from 'lucide-react-native/icons/scan-text';
import { useState } from 'react';

import { describeWait } from '../domain/charges';
import { formatDay } from '../domain/dates';
import { formatRupees } from '../domain/money';
import { describeLastUse, isUnused, nextCharge, sortForReview, yearlyCost, type Subscription } from '../domain/subscriptions';
import { IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { Segments } from '../kit/components/Choices';
import { SearchField } from '../kit/components/Field';
import { Badge, IconTile, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Plus, Search } from '../kit/icons';
import { CATEGORY_ICONS } from './categoryIcons';
import { SubscriptionForm } from './SubscriptionForm';
import { useSubscriptions } from './useSubscriptions';

/** Below this the whole list fits on the screen. */
const SEARCH_FROM = 6;

export function ListScreen() {
  const router = useRouter();
  const { items, today, add } = useSubscriptions();
  const [show, setShow] = useState<'running' | 'cancelled'>('running');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);

  const cancelled = items.filter((item) => item.cancelledOn);
  const list = show === 'running' ? sortForReview(items, today) : cancelled;
  const words = query.trim().toLowerCase();

  const row = (item: Subscription) => (
    <Card testID="subscription" accessibilityLabel={`Open ${item.name}`} onPress={() => router.push(`/subscription/${item.id}`)}>
      <ListRow
        leading={<IconTile icon={CATEGORY_ICONS[item.category]} />}
        title={item.name}
        detail={item.cancelledOn ? `Since ${formatDay(item.cancelledOn)}` : describeLastUse(item.lastUsed, today)}
        value={item.cancelledOn ? formatRupees(yearlyCost(item)) : formatRupees(item.price)}
        below={
          item.cancelledOn ? <Badge label="saved a year" tone="good" /> : isUnused(item, today) ? <Badge label="Not used" tone="bad" /> : <Badge label={describeWait(nextCharge(item, today), today)} />
        }
      />
    </Card>
  );

  return (
    <>
      <Screen
        title="All subscriptions"
        actions={<IconButton icon={ScanText} label="Search my bank statement" on="hero" onPress={() => router.push('/find')} />}
        fab={{ label: 'Add', icon: Plus, onPress: () => setAdding(true) }}
        list={{
          data: list.filter((item) => item.name.toLowerCase().includes(words)),
          keyOf: (item) => String(item.id),
          renderItem: ({ item }) => row(item),
          empty: words ? (
            <EmptyState icon={Search} title="Nothing found" text={`No name has “${query.trim()}” in it.`} />
          ) : show === 'cancelled' ? (
            <EmptyState icon={Repeat} title="Nothing cancelled yet" text="What you cancel comes here, with the money you save." />
          ) : (
            <EmptyState icon={Repeat} title="Nothing here yet" text="Add streaming, apps, the gym, or anything else that is charged again and again." />
          ),
        }}
      >
        {items.length ? (
          <Segments
            label="Show"
            options={[
              { value: 'running', label: `Running (${items.length - cancelled.length})` },
              { value: 'cancelled', label: `Cancelled (${cancelled.length})` },
            ]}
            value={show}
            onChange={setShow}
          />
        ) : null}
        {list.length >= SEARCH_FROM || words ? <SearchField label="Search a subscription" value={query} onChange={setQuery} /> : null}
      </Screen>
      <SubscriptionForm
        open={adding}
        today={today}
        onClose={() => setAdding(false)}
        onSave={(item) => {
          setAdding(false);
          setShow('running');
          void add(item);
        }}
      />
    </>
  );
}
