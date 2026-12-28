import { useState } from 'react';
import { View } from 'react-native';

import { CATEGORIES, CATEGORY_NAMES, guessCategory, type Category } from '../domain/categories';
import { addDays, type Day } from '../domain/dates';
import { parseAmount } from '../domain/number';
import type { Cycle, NewSubscription, Subscription } from '../domain/subscriptions';
import { Button } from '../kit/components/Button';
import { DateField } from '../kit/components/Calendar';
import { Chips, Segments } from '../kit/components/Choices';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { Text } from '../kit/components/Text';
import { space } from '../kit/theme/tokens';
import { CATEGORY_ICONS } from './categoryIcons';

const CYCLES: { value: Cycle; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

/** Days ago. A guess is enough to find what is not used. */
const NEVER = -1;
const LAST_USE = [
  { value: 0, label: 'Today' },
  { value: 14, label: '2 weeks ago' },
  { value: 60, label: '2 months ago' },
  { value: NEVER, label: 'Never' },
];

type Props = {
  open: boolean;
  today: Day;
  /** The one to change. Without it the form is for a new one. */
  item?: Subscription;
  onClose: () => void;
  onSave: (item: NewSubscription) => void;
};

export function SubscriptionForm({ open, ...rest }: Props) {
  // The form is made new each time it opens, so nothing is left from last time.
  const [opened, setOpened] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOpened(opened + 1);
  }
  return <Form key={opened} open={open} {...rest} />;
}

function Form({ open, today, item, onClose, onSave }: Props) {
  const [name, setName] = useState(item?.name ?? '');
  const [priceText, setPriceText] = useState(item ? String(item.price) : '');
  const [cycle, setCycle] = useState<Cycle>(item?.cycle ?? 'month');
  const [chosen, setChosen] = useState<Category | null>(item?.category ?? null);
  const [chargedOn, setChargedOn] = useState(item?.chargedOn ?? today);
  const [lastUse, setLastUse] = useState(0);
  const [tried, setTried] = useState(false);

  const price = Math.round(parseAmount(priceText));
  const category = chosen ?? guessCategory(name);

  function save() {
    if (!name.trim() || price < 1) return setTried(true);
    const lastUsed = item ? item.lastUsed : lastUse === NEVER ? null : addDays(today, -lastUse);
    onSave({ name: name.trim(), price, cycle, category, chargedOn, lastUsed });
  }

  return (
    <Sheet open={open} title={item ? 'Change it' : 'New subscription'} onClose={onClose} footer={<Button label={item ? 'Save the change' : 'Add subscription'} onPress={save} />}>
      <Field label="Name" placeholder="Netflix" autoCapitalize="words" value={name} onChangeText={setName} error={tried && !name.trim() ? 'Please write a name.' : null} />
      <Field label="Price" prefix="Rs" placeholder="0" keyboardType="number-pad" value={priceText} onChangeText={setPriceText} error={tried && price < 1 ? 'Please write a price.' : null} />
      <View style={{ gap: space.s }}>
        <Text variant="small" mute>Paid every</Text>
        <Segments label="Paid every" options={CYCLES} value={cycle} onChange={setCycle} />
      </View>
      <DateField label="Last charge" value={chargedOn} today={today} onChange={setChargedOn} />
      <View style={{ gap: space.s }}>
        <Text variant="small" mute>What it is for</Text>
        <Chips label="What it is for" options={CATEGORIES.map((value) => ({ value, label: CATEGORY_NAMES[value], icon: CATEGORY_ICONS[value] }))} value={category} onChange={setChosen} />
      </View>
      {item ? null : (
        <View style={{ gap: space.s }}>
          <Text variant="small" mute>Last used</Text>
          <Chips label="Last used" options={LAST_USE} value={lastUse} onChange={setLastUse} />
        </View>
      )}
    </Sheet>
  );
}
