import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Race } from '../../types/race';
import { formatDate, getDaysUntil } from '../../utils/dateUtils';

interface RaceCardProps {
  race: Race;
  onTrainPress: (race: Race) => void;
}

export function RaceCard({ race, onTrainPress }: RaceCardProps) {
  const daysLeft = getDaysUntil(race.date);
  const weeksLeft = Math.floor(daysLeft / 7);
  const canTrain = daysLeft >= 56; // At least 8 weeks

  return (
    <Card style={styles.card}>
      <View style={[styles.colorAccent, { backgroundColor: race.imageColor }]} />
      <View style={styles.content}>
        <View style={styles.row}>
          <View style={styles.info}>
            <Text style={styles.name}>{race.name}</Text>
            <View style={styles.detailRow}>
              <Feather name="map-pin" size={12} color={colors.textSecondary} />
              <Text style={styles.detail}>{race.city}</Text>
              <Text style={styles.separator}>·</Text>
              <Text style={styles.detail}>{race.distanceLabel}</Text>
            </View>
            <View style={styles.detailRow}>
              <Feather name="calendar" size={12} color={colors.textSecondary} />
              <Text style={styles.detail}>{formatDate(race.date, 'MMM d, yyyy')}</Text>
              <Text style={styles.separator}>·</Text>
              <Text style={[styles.detail, { color: colors.accent }]}>
                {weeksLeft} weeks away
              </Text>
            </View>
          </View>
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {race.description}
        </Text>
        {canTrain && (
          <Button
            title="Train for this race"
            variant="accent"
            size="sm"
            onPress={() => onTrainPress(race)}
            style={styles.button}
          />
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  colorAccent: {
    height: 4,
  },
  content: {
    padding: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  info: {
    flex: 1,
  },
  name: {
    ...typography.headline,
    color: colors.white,
    marginBottom: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  detail: {
    ...typography.caption1,
    color: colors.textSecondary,
  },
  separator: {
    ...typography.caption1,
    color: colors.textTertiary,
  },
  description: {
    ...typography.footnote,
    color: colors.textTertiary,
    marginTop: spacing.sm,
  },
  button: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
  },
});
