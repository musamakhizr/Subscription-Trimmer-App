import { useRouter } from 'expo-router';
import PiggyBank from 'lucide-react-native/icons/piggy-bank';
import Repeat from 'lucide-react-native/icons/repeat';
import ScanText from 'lucide-react-native/icons/scan-text';
import { View } from 'react-native';

import { CATEGORY_NAMES } from '../domain/categories';
import { chargesBetween, costByCategory, describeWait, savedSoFar, sumOf } from '../domain/charges';
import { addDays } from '../domain/dates';
import { formatRupees } from '../domain/money';
import { describeLastUse, isUnused, sortForReview, summarize, yearlyCost, type Subscription } from '../domain/subscriptions';
import { Button, IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { DonutChart } from '../kit/components/Charts';
import { IconTile, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { CATEGORY_ICONS } from './categoryIcons';
import { useSubscriptions } from './useSubscriptions';

const NEXT = 3;

export function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { items, today } = useSubscriptions();
  const summary = summarize(items, today);
  const running = sortForReview(items, today);
  const coming = chargesBetween(items, today, addDays(today, 29));
  const cancelled = items.filter((item) => item.cancelledOn);
  const saved = cancelled.reduce((sum, item) => sum + savedSoFar(item, today), 0);
  const open = (item: Subscription) => router.push(`/subscription/${item.id}`);

  return (
    <Screen
      title="Subscriptions"
      subtitle={running.length ? 'You pay every month' : undefined}
      actions={running.length ? <IconButton icon={ScanText} label="Search my bank statement" on="hero" onPress={() => router.push('/find')} /> : null}
      hero={
        running.length ? (
          <View style={{ marginTop: space.xs }}>
            <Text testID="per-month" variant="huge" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1} style={{ fontSize: 52, lineHeight: 60 }}>
              {formatRupees(summary.perMonth)}
            </Text>
            <Text testID="per-year" color={colors.onHeroMute}>{`${formatRupees(summary.perYear)} in a year`}</Text>
          </View>
        ) : null
      }
    >
      {running.length ? (
        <>
          {summary.unused ? (
            <Card>
              <View>
                <Text testID="saving" variant="title" color={colors.bad}>{`Save ${formatRupees(summary.unusedPerYear)} a year`}</Text>
                <Text mute>{`${summary.unused === 1 ? '1 was' : `${summary.unused} were`} not used for 30 days.`}</Text>
              </View>
              {running.filter((item) => isUnused(item, today)).map((item) => (
                <ListRow
                  key={item.id}
                  leading={<IconTile icon={CATEGORY_ICONS[item.category]} color={colors.bad} back={colors.badSoft} />}
                  title={item.name}
                  detail={describeLastUse(item.lastUsed, today)}
                  value={formatRupees(yearlyCost(item))}
                  arrow
                  accessibilityLabel={`Check ${item.name}`}
                  onPress={() => open(item)}
                />
              ))}
            </Card>
          ) : null}

          <Card title="Next payments" action={<Button small kind="link" label="Calendar" onPress={() => router.navigate('/calendar')} />}>
            {coming.length ? (
              <>
                {coming.slice(0, NEXT).map(({ item, day }) => (
                  <ListRow
                    key={`${item.id}-${day}`}
                    leading={<IconTile icon={CATEGORY_ICONS[item.category]} />}
                    title={item.name}
                    detail={describeWait(day, today)}
                    value={formatRupees(item.price)}
                    accessibilityLabel={`${item.name}, ${formatRupees(item.price)}, ${describeWait(day, today)}`}
                    onPress={() => open(item)}
                  />
                ))}
                <Text testID="coming" variant="small" mute>{`${formatRupees(sumOf(coming))} in the next 30 days`}</Text>
              </>
            ) : (
              <Text mute>Nothing is charged in the next 30 days.</Text>
            )}
          </Card>

          <Card title="What it is for">
            <DonutChart
              label="The cost of a month by category"
              slices={costByCategory(items).map(({ category, perMonth }) => ({ label: CATEGORY_NAMES[category], value: perMonth }))}
              format={formatRupees}
            />
          </Card>
        </>
      ) : (
        <EmptyState
          icon={Repeat}
          title={cancelled.length ? 'Nothing is running' : 'What comes back every month?'}
          text="Search the lines of your bank statement, or add what you know in the next tab."
          action={{ label: 'Search my bank statement', onPress: () => router.push('/find') }}
        />
      )}

      {cancelled.length ? (
        <Card title="Your savings">
          <ListRow
            leading={<IconTile icon={PiggyBank} color={colors.good} back={colors.goodSoft} />}
            title={`${formatRupees(summary.savedPerYear)} a year`}
            detail={saved ? `${formatRupees(saved)} saved until today` : 'It starts with the next charge that does not come'}
            testID="saved"
          />
        </Card>
      ) : null}
    </Screen>
  );
}
