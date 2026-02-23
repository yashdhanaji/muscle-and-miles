import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';

interface Option<T> {
  value: T;
  label: string;
  description?: string;
}

interface OptionSelectorProps<T extends string> {
  options: Option<T>[];
  selected: T | null;
  onSelect: (value: T) => void;
}

export function OptionSelector<T extends string>({
  options,
  selected,
  onSelect,
}: OptionSelectorProps<T>) {
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const isSelected = selected === option.value;
        return (
          <TouchableOpacity
            key={option.value}
            style={[styles.option, isSelected && styles.selected]}
            onPress={() => onSelect(option.value)}
            activeOpacity={0.7}
          >
            <View style={styles.radioOuter}>
              {isSelected && <View style={styles.radioInner} />}
            </View>
            <View style={styles.textContainer}>
              <Text style={[styles.label, isSelected && styles.selectedLabel]}>
                {option.label}
              </Text>
              {option.description && (
                <Text style={styles.description}>{option.description}</Text>
              )}
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentMuted,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.textTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.accent,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    ...typography.headline,
    color: colors.textPrimary,
  },
  selectedLabel: {
    color: colors.white,
  },
  description: {
    ...typography.footnote,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
