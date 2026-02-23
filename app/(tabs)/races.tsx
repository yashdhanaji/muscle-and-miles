import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { RaceCard } from '../../src/components/races/RaceCard';
import { Chip } from '../../src/components/ui/Chip';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing } from '../../src/theme/spacing';
import { indianRaces } from '../../src/data/races';
import { Race } from '../../src/types/race';
import { getDaysUntil } from '../../src/utils/dateUtils';
import { userStorage } from '../../src/storage/userStorage';

type DistanceFilter = 'all' | '10k' | 'half' | 'full' | 'ultra';

export default function RacesScreen() {
  const [filter, setFilter] = useState<DistanceFilter>('all');

  const upcomingRaces = indianRaces
    .filter((r) => getDaysUntil(r.date) > 0)
    .filter((r) => {
      if (filter === 'all') return true;
      if (filter === '10k') return r.distanceKm <= 10;
      if (filter === 'half') return r.distanceKm > 10 && r.distanceKm <= 21.1;
      if (filter === 'full') return r.distanceKm > 21.1 && r.distanceKm <= 42.195;
      if (filter === 'ultra') return r.distanceKm > 42.195;
      return true;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const handleTrainForRace = async (race: Race) => {
    Alert.alert(
      'Train for this race?',
      `This will generate a new training plan for ${race.name}. Your current plan will be replaced.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Build Plan',
          onPress: async () => {
            const existing = await userStorage.getOnboardingAnswers();
            if (existing) {
              await userStorage.saveOnboardingAnswers({
                ...existing,
                hasRaceGoal: true,
                raceId: race.id,
                raceDate: race.date,
              });
              router.push('/plan-generating');
            }
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <Text style={styles.title}>Indian Races</Text>
      <Text style={styles.subtitle}>Find your next challenge</Text>

      <View style={styles.filters}>
        {([
          ['all', 'All'],
          ['10k', '10K'],
          ['half', 'Half'],
          ['full', 'Marathon'],
          ['ultra', 'Ultra'],
        ] as [DistanceFilter, string][]).map(([value, label]) => (
          <Chip
            key={value}
            label={label}
            selected={filter === value}
            onPress={() => setFilter(value)}
          />
        ))}
      </View>

      <Text style={styles.count}>
        {upcomingRaces.length} upcoming race{upcomingRaces.length !== 1 ? 's' : ''}
      </Text>

      <View style={styles.list}>
        {upcomingRaces.map((race) => (
          <RaceCard key={race.id} race={race} onTrainPress={handleTrainForRace} />
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.largeTitle, color: colors.white, marginTop: spacing.sm },
  subtitle: { ...typography.subhead, color: colors.textSecondary, marginTop: 2, marginBottom: spacing.md },
  filters: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md, flexWrap: 'wrap' },
  count: { ...typography.footnote, color: colors.textTertiary, marginBottom: spacing.sm },
  list: { gap: spacing.sm },
});
