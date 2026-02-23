import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';
import { Card } from '../ui/Card';
import { PlanDay, RunSession, StrengthSession } from '../../types/plan';
import { formatDistance, formatDuration } from '../../utils/formatters';

interface SessionCardProps {
  planDay: PlanDay;
  onPress?: () => void;
  compact?: boolean;
}

function getSessionIcon(planDay: PlanDay): keyof typeof Feather.glyphMap {
  if (planDay.session.type === 'run') return 'activity';
  if (planDay.session.type === 'strength') return 'zap';
  return 'coffee';
}

function getSessionColor(planDay: PlanDay): string {
  if (planDay.session.type === 'run') return '#5DADE2';
  if (planDay.session.type === 'strength') return '#F39C12';
  return colors.textTertiary;
}

function getSessionTitle(planDay: PlanDay): string {
  const session = planDay.session;
  if (session.type === 'rest') return 'Rest Day';
  if (session.type === 'run') {
    const runTypes: Record<string, string> = {
      easy: 'Easy Run',
      long: 'Long Run',
      interval: 'Intervals',
      tempo: 'Tempo Run',
      recovery: 'Recovery Run',
      'walk-run': 'Walk/Run',
      race: 'Race Day',
    };
    return runTypes[session.runType] ?? 'Run';
  }
  const focusLabels: Record<string, string> = {
    upper: 'Upper Body',
    lower: 'Lower Body',
    full: 'Full Body',
    core: 'Core',
  };
  return `Strength: ${focusLabels[(session as StrengthSession).focus] ?? 'Strength'}`;
}

export function SessionCard({ planDay, onPress, compact = false }: SessionCardProps) {
  const session = planDay.session;
  const iconName = getSessionIcon(planDay);
  const sessionColor = getSessionColor(planDay);
  const title = getSessionTitle(planDay);

  return (
    <Card onPress={onPress} style={compact ? styles.compactCard : undefined}>
      <View style={styles.header}>
        <View style={[styles.iconBadge, { backgroundColor: sessionColor + '20' }]}>
          <Feather name={iconName} size={18} color={sessionColor} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>{title}</Text>
          {session.type !== 'rest' && (
            <Text style={styles.meta}>
              {session.type === 'run' && (session as RunSession).distanceKm
                ? `${formatDistance((session as RunSession).distanceKm!)} · ${formatDuration((session as RunSession).durationMin ?? 0)}`
                : session.type === 'strength'
                ? `${(session as StrengthSession).exercises.length} exercises · ${formatDuration((session as StrengthSession).durationMin)}`
                : ''}
            </Text>
          )}
        </View>
        {planDay.completed && (
          <View style={styles.checkBadge}>
            <Feather name="check" size={16} color={colors.success} />
          </View>
        )}
      </View>
      {!compact && session.type !== 'rest' && (
        <Text style={styles.description} numberOfLines={2}>
          {session.type === 'run'
            ? (session as RunSession).description
            : `${(session as StrengthSession).exercises.map((e) => e.name).join(', ')}`}
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  compactCard: {
    padding: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  headerText: {
    flex: 1,
  },
  title: {
    ...typography.headline,
    color: colors.textPrimary,
  },
  meta: {
    ...typography.caption1,
    color: colors.textSecondary,
    marginTop: 1,
  },
  checkBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.success + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  description: {
    ...typography.footnote,
    color: colors.textTertiary,
    marginTop: spacing.sm,
  },
});
