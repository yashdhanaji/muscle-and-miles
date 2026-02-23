import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';

interface RPESliderProps {
  value: number;
  onChange: (value: number) => void;
}

const RPE_LABELS: Record<number, string> = {
  1: 'Very Easy',
  2: 'Easy',
  3: 'Light',
  4: 'Moderate',
  5: 'Moderate+',
  6: 'Hard',
  7: 'Very Hard',
  8: 'Intense',
  9: 'Max Effort',
  10: 'All Out',
};

const RPE_COLORS: Record<number, string> = {
  1: '#4CAF50',
  2: '#66BB6A',
  3: '#8BC34A',
  4: '#CDDC39',
  5: '#FDD835',
  6: '#FFB300',
  7: '#FF8F00',
  8: '#F4511E',
  9: '#E53935',
  10: '#B71C1C',
};

export function RPESlider({ value, onChange }: RPESliderProps) {
  return (
    <View>
      <View style={styles.labelRow}>
        <Text style={styles.value}>{value}</Text>
        <Text style={[styles.label, { color: RPE_COLORS[value] }]}>
          {RPE_LABELS[value]}
        </Text>
      </View>
      <View style={styles.track}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <TouchableOpacity
            key={n}
            style={[
              styles.segment,
              {
                backgroundColor: n <= value ? RPE_COLORS[n] : colors.elevated,
              },
            ]}
            onPress={() => onChange(n)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  value: {
    ...typography.title2,
    color: colors.white,
  },
  label: {
    ...typography.subhead,
  },
  track: {
    flexDirection: 'row',
    gap: 3,
  },
  segment: {
    flex: 1,
    height: 28,
    borderRadius: borderRadius.sm,
  },
});
