import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius } from '../theme';
import { Text } from './Text';

type Props<Value extends string | number> = {
  /** Read aloud by screen readers. */
  label: string;
  options: { value: Value; label: string }[];
  value: Value | null;
  onChange: (value: Value) => void;
};

/** One answer out of a few, all of them visible. */
export function Choice<Value extends string | number>({ label, options, value, onChange }: Props<Value>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.group}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected }}
            aria-checked={selected}
            onPress={() => onChange(option.value)}
            style={[styles.option, selected && { backgroundColor: colors.ink }]}
          >
            <Text variant="strong" style={{ fontSize: 15, lineHeight: 20, color: selected ? colors.card : colors.ink }}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  option: { minHeight: 42, borderRadius: radius.control, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: colors.soft },
});
