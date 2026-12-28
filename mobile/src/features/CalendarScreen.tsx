import { useRouter } from 'expo-router';
import { useState } from 'react';

import { chargesBetween, describeWait, nextMonths, sumOf } from '../domain/charges';
import { addDays, addMonths, formatDay, formatMonth, type Day } from '../domain/dates';
import { formatRupees } from '../domain/money';
import { Button } from '../kit/components/Button';
import { Calendar } from '../kit/components/Calendar';
import { Card } from '../kit/components/Card';
import { BarChart } from '../kit/components/Charts';
import { IconTile, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { CalendarDays } from '../kit/icons';
import { CATEGORY_ICONS } from './categoryIcons';
import { useSubscriptions } from './useSubscriptions';

const MONTHS = 6;

export function CalendarScreen() {
  const router = useRouter();
  const { items, today } = useSubscriptions();
  const [day, setDay] = useState<Day | null>(null);
  const year = chargesBetween(items, today, addMonths(today, 12));
  const month = year.filter((charge) => charge.day <= addDays(today, 29));
  const shown = day ? year.filter((charge) => charge.day === day) : month;
  const months = nextMonths(items, today, MONTHS);
  const highest = Math.max(...months.map(({ total }) => total));

  return (
    <Screen title="Calendar" subtitle="A dot is a day with a charge">
      <Card>
        <Calendar value={day} today={today} min={today} marked={new Set(year.map((charge) => charge.day))} onChange={(next) => setDay(next === day ? null : next)} />
      </Card>
      <Card title={day ? formatDay(day) : 'The next 30 days'} action={day ? <Button small kind="link" label="Show all" onPress={() => setDay(null)} /> : null}>
        {shown.length ? (
          <>
            {shown.map(({ item, day: on }) => (
              <ListRow
                key={`${item.id}-${on}`}
                leading={<IconTile icon={CATEGORY_ICONS[item.category]} />}
                title={item.name}
                detail={`${formatDay(on)}, ${describeWait(on, today).toLowerCase()}`}
                value={formatRupees(item.price)}
                accessibilityLabel={`${item.name}, ${formatRupees(item.price)}, ${formatDay(on)}`}
                onPress={() => router.push(`/subscription/${item.id}`)}
              />
            ))}
            {shown.length > 1 ? <ListRow testID="sum" title="Together" value={formatRupees(sumOf(shown))} /> : null}
          </>
        ) : (
          <EmptyState icon={CalendarDays} title="No charge" text={day ? 'Nothing is charged on this day.' : 'Nothing is charged in the next 30 days.'} />
        )}
      </Card>
      {highest ? (
        <Card title="The months after this one">
          <BarChart
            label="Charges in each month"
            bars={months.map(({ month: name, total }) => ({ label: formatMonth(name).slice(0, 3), value: total, strong: total === highest }))}
            format={(value) => value.toLocaleString('en-US')}
          />
        </Card>
      ) : null}
    </Screen>
  );
}
