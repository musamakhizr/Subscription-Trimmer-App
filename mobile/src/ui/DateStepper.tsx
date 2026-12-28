import { StyleSheet, View } from 'react-native';

import { addDays, addMonths, formatDay, type Day } from '../domain/dates';
import { Button } from './Button';
import { Text } from './Text';

type Props = { label: string; value: Day; onChange: (day: Day) => void };

/** Picks a day with a few taps, and looks the same on every phone. */
export function DateStepper({ label, value, onChange }: Props) {
  const step = (text: string, spoken: string, day: Day) => (
    <Button label={text} small kind="quiet" accessibilityLabel={`${label}: ${spoken}`} onPress={() => onChange(day)} style={styles.step} />
  );
  return (
    <View style={{ gap: 6 }}>
      <Text variant="small">
        {label}: <Text variant="strong" testID={`day-${label}`}>{formatDay(value)}</Text>
      </Text>
      <View style={styles.row}>
        {step('− month', 'one month earlier', addMonths(value, -1))}
        {step('−', 'one day earlier', addDays(value, -1))}
        {step('+', 'one day later', addDays(value, 1))}
        {step('+ month', 'one month later', addMonths(value, 1))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  step: { flexGrow: 1, paddingHorizontal: 8 },
});
