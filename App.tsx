import React, { useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  View,
  Pressable,
  StyleSheet,
} from 'react-native';

type Category = {
  id: string;
  name: string;
  icon: string;
};

type Achievement = {
  id: string;
  title: string;
  categoryId: string;
  description: string;
  evidenceHint: string;
  minImages: number;
  requiredKeywords: string[];
  stats: {
    approved: number;
    totalUsers: number;
  };
};

type FormState = Record<
  string,
  {
    description: string;
    imageCount: string;
    status?: 'approved' | 'needs_review';
    message?: string;
  }
>;

const categories: Category[] = [
  { id: 'sports', name: 'Urheilu', icon: '🏃' },
  { id: 'work', name: 'Työ', icon: '💼' },
  { id: 'social', name: 'Sosiaalisuus', icon: '🤝' },
  { id: 'wellness', name: 'Hyvinvointi', icon: '🌿' },
  { id: 'creative', name: 'Luovuus', icon: '🎨' },
];

const initialAchievements: Achievement[] = [
  {
    id: 'marathon',
    title: 'Ensimmäinen puolimaraton',
    categoryId: 'sports',
    description: 'Juokse 21 km tapahtumassa tai omatoimisesti ja jaa reittikuva.',
    evidenceHint: 'Jaa karttakuvakaappaus tai kellon data sekä lyhyt fiilis.',
    minImages: 1,
    requiredKeywords: ['juoksu', '21'],
    stats: { approved: 38, totalUsers: 240 },
  },
  {
    id: 'talk',
    title: 'Pidä esitys tiimille',
    categoryId: 'work',
    description: 'Valmistele 15 min tietoisku ja jaa tallenne tai diat.',
    evidenceHint: 'Linkki tallenteeseen tai kuva dioista, kerro myös palaute.',
    minImages: 1,
    requiredKeywords: ['esitys', 'tiimi'],
    stats: { approved: 52, totalUsers: 215 },
  },
  {
    id: 'volunteer',
    title: 'Vapaaehtoispäivä',
    categoryId: 'social',
    description: 'Osallistu vähintään 4h vapaaehtoistyöhön.',
    evidenceHint: 'Kuva tapahtumasta ja lyhyt kertomus järjestöstä.',
    minImages: 2,
    requiredKeywords: ['vapaaehto', 'tunti'],
    stats: { approved: 64, totalUsers: 230 },
  },
  {
    id: 'meditation',
    title: 'Meditointiputki',
    categoryId: 'wellness',
    description: 'Tee 10 päivän meditaatiosarja ja kirjaa fiilikset.',
    evidenceHint: 'Lyhyt päiväkirja ja vähintään yksi kuva suosikkipaikasta.',
    minImages: 1,
    requiredKeywords: ['meditaatio', 'päivä'],
    stats: { approved: 74, totalUsers: 255 },
  },
  {
    id: 'portfolio',
    title: 'Luova portfolio',
    categoryId: 'creative',
    description: 'Rakenna 5 teoksen miniportfolio ja jaa linkki.',
    evidenceHint: 'Kuva yhdestä teoksesta ja linkki koko settiin.',
    minImages: 1,
    requiredKeywords: ['portfolio', 'teos'],
    stats: { approved: 41, totalUsers: 190 },
  },
];

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [achievements, setAchievements] = useState<Achievement[]>(initialAchievements);
  const [forms, setForms] = useState<FormState>({});

  const filteredAchievements = useMemo(() => {
    if (selectedCategory === 'all') {
      return achievements;
    }
    return achievements.filter((achievement) => achievement.categoryId === selectedCategory);
  }, [achievements, selectedCategory]);

  const handleSubmit = (achievement: Achievement) => {
    const currentForm = forms[achievement.id] ?? { description: '', imageCount: '' };
    const imageCount = Number(currentForm.imageCount);

    const hasEnoughImages = Number.isFinite(imageCount) && imageCount >= achievement.minImages;
    const hasKeywords = achievement.requiredKeywords.every((keyword) =>
      currentForm.description.toLowerCase().includes(keyword.toLowerCase()),
    );

    const status: 'approved' | 'needs_review' = hasEnoughImages && hasKeywords ? 'approved' : 'needs_review';
    const message = status === 'approved'
      ? 'Hyväksytty! Saavutus lisätty omaan logiisi.'
      : 'Lisää kuvia tai varmista, että mainitset vaaditut avainsanat.';

    setAchievements((previous) =>
      previous.map((item) =>
        item.id === achievement.id && status === 'approved'
          ? {
              ...item,
              stats: {
                ...item.stats,
                approved: Math.min(item.stats.approved + 1, item.stats.totalUsers),
              },
            }
          : item,
      ),
    );

    setForms((previous) => ({
      ...previous,
      [achievement.id]: {
        ...currentForm,
        status,
        message,
      },
    }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Saavutuslista</Text>
        <Text style={styles.subtitle}>
          WoW-henkiset kategoriat, kevyet AI-tarkastukset ja reaaliaikaiset suoritusosuudet.
        </Text>

        <View style={styles.categoryRow}>
          <CategoryPill
            label="Kaikki"
            icon="⭐"
            active={selectedCategory === 'all'}
            onPress={() => setSelectedCategory('all')}
          />
          {categories.map((category) => (
            <CategoryPill
              key={category.id}
              label={category.name}
              icon={category.icon}
              active={selectedCategory === category.id}
              onPress={() => setSelectedCategory(category.id)}
            />
          ))}
        </View>

        {filteredAchievements.map((achievement) => {
          const form = forms[achievement.id] ?? { description: '', imageCount: '' };
          const completionRate = Math.round((achievement.stats.approved / achievement.stats.totalUsers) * 100);

          return (
            <View key={achievement.id} style={styles.card}>
              <Text style={styles.cardTitle}>{achievement.title}</Text>
              <Text style={styles.cardDescription}>{achievement.description}</Text>

              <View style={styles.metaRow}>
                <Text style={styles.metaText}>Min. kuvat: {achievement.minImages}</Text>
                <Text style={styles.metaText}>
                  Avainsanat: {achievement.requiredKeywords.map((keyword) => `#${keyword}`).join(' ')}
                </Text>
              </View>

              <View style={styles.badgeRow}>
                <Text style={styles.badge}>Suoritettu: {achievement.stats.approved}</Text>
                <Text style={styles.badge}>Osuus: {completionRate}%</Text>
              </View>

              <Text style={styles.hintLabel}>Evidenssi</Text>
              <Text style={styles.hintText}>{achievement.evidenceHint}</Text>

              <TextInput
                placeholder="Kuvaus tai linkit"
                value={form.description}
                onChangeText={(text) =>
                  setForms((previous) => ({
                    ...previous,
                    [achievement.id]: { ...form, description: text },
                  }))
                }
                multiline
                style={styles.input}
              />
              <TextInput
                placeholder={`Kuvien määrä (väh. ${achievement.minImages})`}
                keyboardType="numeric"
                value={form.imageCount}
                onChangeText={(text) =>
                  setForms((previous) => ({
                    ...previous,
                    [achievement.id]: { ...form, imageCount: text.replace(/[^0-9]/g, '') },
                  }))
                }
                style={styles.input}
              />

              <Pressable style={styles.button} onPress={() => handleSubmit(achievement)}>
                <Text style={styles.buttonText}>Lähetä AI-tarkistukseen</Text>
              </Pressable>

              {form.message ? (
                <View
                  style={[
                    styles.result,
                    form.status === 'approved' ? styles.resultSuccess : styles.resultPending,
                  ]}
                >
                  <Text style={styles.resultText}>{form.message}</Text>
                </View>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

type CategoryPillProps = {
  label: string;
  icon: string;
  active: boolean;
  onPress: () => void;
};

function CategoryPill({ label, icon, active, onPress }: CategoryPillProps) {
  return (
    <Pressable onPress={onPress} style={[styles.pill, active && styles.pillActive]}>
      <Text style={[styles.pillText, active && styles.pillTextActive]}>
        {icon} {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c111c',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#f5f6f8',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 16,
    color: '#c9d1d9',
    marginBottom: 16,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  pillActive: {
    backgroundColor: '#2563eb33',
    borderColor: '#2563eb',
  },
  pillText: {
    color: '#c9d1d9',
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#e8ecf1',
  },
  card: {
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#1f2937',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f3f4f6',
  },
  cardDescription: {
    color: '#cbd5e1',
    marginTop: 6,
    marginBottom: 10,
  },
  metaRow: {
    gap: 6,
    marginBottom: 8,
  },
  metaText: {
    color: '#a5b4fc',
    fontWeight: '600',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  badge: {
    backgroundColor: '#1f2937',
    color: '#f1f5f9',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2563eb33',
    overflow: 'hidden',
  },
  hintLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#cbd5e1',
    marginTop: 4,
  },
  hintText: {
    color: '#9ca3af',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#0b1220',
    color: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1f2937',
    padding: 10,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#f8fafc',
    fontWeight: '800',
  },
  result: {
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
  },
  resultSuccess: {
    backgroundColor: '#16a34a33',
    borderColor: '#16a34a',
    borderWidth: 1,
  },
  resultPending: {
    backgroundColor: '#f59e0b22',
    borderColor: '#f59e0b',
    borderWidth: 1,
  },
  resultText: {
    color: '#e5e7eb',
    fontWeight: '700',
  },
});
