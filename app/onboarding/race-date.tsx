import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ViewStyle } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius } from '../../src/theme/spacing';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { OnboardingProgress } from '../../src/components/onboarding/OnboardingProgress';
import { userStorage } from '../../src/storage/userStorage';
import { indianRaces } from '../../src/data/races';
import { formatDate, getDaysUntil } from '../../src/utils/dateUtils';

export default function RaceDateScreen() {
  const insets = useSafeAreaInsets();
  const [selectedRace, setSelectedRace] = useState<string | null>(null);

  // Show upcoming races (at least 8 weeks away)
  const upcomingRaces = indianRaces
    .filter((r) => getDaysUntil(r.date) >= 56)
    .sort((a, b) => a.date.localeCompare(b.date));

  const handleNext = async () => {
    if (!selectedRace) return;
    const race = indianRaces.find((r) => r.id === selectedRace)!;
    const existing = await userStorage.getOnboardingAnswers();
    await userStorage.saveOnboardingAnswers({
      ...existing!,
      raceId: race.id,
      raceDate: race.date,
    });
    // Race selected → ask about current weekly km
    router.push('/onboarding/weekly-km');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <OnboardingProgress current={3} total={6} />
      <Text style={styles.title}>Pick your race</Text>
      <Text style={styles.subtitle}>
        Choose an upcoming race (at least 8 weeks away)
      </Text>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {upcomingRaces.map((race) => {
          const isSelected = selectedRace === race.id;
          const daysLeft = getDaysUntil(race.date);
          const weeksLeft = Math.floor(daysLeft / 7);

          return (
            <Card
              key={race.id}
              onPress={() => setSelectedRace(race.id)}
              style={isSelected ? StyleSheet.flatten([styles.raceCard, styles.selectedCard]) as ViewStyle : styles.raceCard}
            >
              <View style={[styles.colorBar, { backgroundColor: race.imageColor }]} />
              <View style={styles.raceInfo}>
                <Text style={styles.raceName}>{race.name}</Text>
                <Text style={styles.raceDetails}>
                  {race.city} · {race.distanceLabel} · {formatDate(race.date, 'MMM d, yyyy')}
                </Text>
                <Text style={styles.raceWeeks}>{weeksLeft} weeks away</Text>
              </View>
            </Card>
          );
        })}
        <View style={{ height: spacing.xxl }} />
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button title="Next" onPress={handleNext} disabled={!selectedRace} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg },
  title: { ...typography.title1, color: colors.white, marginTop: spacing.lg },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.md },
  list: { flex: 1 },
  raceCard: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
    overflow: 'hidden',
    padding: 0,
  },
  selectedCard: {
    borderWidth: 1,
    borderColor: colors.accent,
  },
  colorBar: {
    width: 4,
    borderTopLeftRadius: borderRadius.lg,
    borderBottomLeftRadius: borderRadius.lg,
  },
  raceInfo: {
    flex: 1,
    padding: spacing.md,
  },
  raceName: {
    ...typography.headline,
    color: colors.white,
  },
  raceDetails: {
    ...typography.footnote,
    color: colors.textSecondary,
    marginTop: 2,
  },
  raceWeeks: {
    ...typography.caption1,
    color: colors.accent,
    marginTop: 4,
  },
  bottom: { justifyContent: 'flex-end', paddingTop: spacing.sm },
});
