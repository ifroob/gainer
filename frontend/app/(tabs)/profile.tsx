import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

interface UserProfile {
  age: number;
  gender: 'male' | 'female';
  weight: number;
  height: number;
  activityLevel: number;
  results: {
    bmr: number;
    tdee: number;
    maintain: number;
    leanBulk: number;
    bulk: number;
    cut: number;
  };
  lastUpdated: string;
}

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<'maintain' | 'leanBulk' | 'bulk' | 'cut'>('maintain');
  const [entryCount, setEntryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
      loadStats();
    }, [])
  );

  const loadProfile = async () => {
    try {
      const stored = await AsyncStorage.getItem('userProfile');
      if (stored) {
        setProfile(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const loadStats = async () => {
    try {
      const entries = await AsyncStorage.getItem('weightEntries');
      if (entries) {
        setEntryCount(JSON.parse(entries).length);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const saveGoal = async (goal: 'maintain' | 'leanBulk' | 'bulk' | 'cut') => {
    setSelectedGoal(goal);
    try {
      await AsyncStorage.setItem('fitnessGoal', goal);
      Alert.alert('Success', `Goal set to ${goal}`);
    } catch (error) {
      console.error('Error saving goal:', error);
    }
  };

  const clearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete your profile and all weight entries. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove(['userProfile', 'weightEntries', 'fitnessGoal']);
              setProfile(null);
              setEntryCount(0);
              Alert.alert('Success', 'All data cleared');
            } catch (error) {
              console.error('Error clearing data:', error);
            }
          },
        },
      ]
    );
  };

  const getActivityLevelText = (level: number) => {
    if (level <= 1.2) return 'Sedentary';
    if (level <= 1.375) return 'Light Activity';
    if (level <= 1.55) return 'Moderate Activity';
    if (level <= 1.725) return 'Very Active';
    if (level <= 1.9) return 'Extra Active';
    return `Custom (${level})`;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Your fitness information</Text>
        </View>

        {!profile ? (
          <View style={styles.emptyState}>
            <Ionicons name="person-outline" size={64} color="#555" />
            <Text style={styles.emptyText}>No Profile Yet</Text>
            <Text style={styles.emptySubtext}>
              Calculate your TDEE in the Calculator tab to create your profile
            </Text>
          </View>
        ) : (
          <>
            {/* Profile Info Card */}
            <View style={styles.profileCard}>
              <View style={styles.profileHeader}>
                <Ionicons name="person-circle" size={48} color="#4CAF50" />
                <View style={styles.profileHeaderText}>
                  <Text style={styles.profileName}>Your Profile</Text>
                  <Text style={styles.profileUpdated}>
                    Last updated: {new Date(profile.lastUpdated).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                  <Ionicons name="male-female" size={20} color="#4CAF50" />
                  <View style={styles.infoText}>
                    <Text style={styles.infoLabel}>Gender</Text>
                    <Text style={styles.infoValue}>
                      {profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1)}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoItem}>
                  <Ionicons name="calendar" size={20} color="#4CAF50" />
                  <View style={styles.infoText}>
                    <Text style={styles.infoLabel}>Age</Text>
                    <Text style={styles.infoValue}>{profile.age} years</Text>
                  </View>
                </View>

                <View style={styles.infoItem}>
                  <Ionicons name="fitness" size={20} color="#4CAF50" />
                  <View style={styles.infoText}>
                    <Text style={styles.infoLabel}>Weight</Text>
                    <Text style={styles.infoValue}>{profile.weight} kg</Text>
                  </View>
                </View>

                <View style={styles.infoItem}>
                  <Ionicons name="resize" size={20} color="#4CAF50" />
                  <View style={styles.infoText}>
                    <Text style={styles.infoLabel}>Height</Text>
                    <Text style={styles.infoValue}>{profile.height} cm</Text>
                  </View>
                </View>

                <View style={styles.infoItem}>
                  <Ionicons name="walk" size={20} color="#4CAF50" />
                  <View style={styles.infoText}>
                    <Text style={styles.infoLabel}>Activity Level</Text>
                    <Text style={styles.infoValue}>
                      {getActivityLevelText(profile.activityLevel)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* TDEE Results */}
            <View style={styles.resultsCard}>
              <Text style={styles.sectionTitle}>Your Metrics</Text>
              
              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>BMR</Text>
                <Text style={styles.metricValue}>{profile.results.bmr} cal/day</Text>
              </View>

              <View style={styles.metricRow}>
                <Text style={styles.metricLabel}>TDEE</Text>
                <Text style={styles.metricValue}>{profile.results.tdee} cal/day</Text>
              </View>
            </View>

            {/* Fitness Goals */}
            <View style={styles.goalsCard}>
              <Text style={styles.sectionTitle}>Select Your Goal</Text>
              
              <TouchableOpacity
                style={[
                  styles.goalOption,
                  selectedGoal === 'maintain' && styles.goalOptionSelected,
                ]}
                onPress={() => saveGoal('maintain')}
              >
                <View style={styles.goalLeft}>
                  <Ionicons
                    name="pause-circle"
                    size={32}
                    color={selectedGoal === 'maintain' ? '#3498db' : '#666'}
                  />
                  <View style={styles.goalText}>
                    <Text
                      style={[
                        styles.goalTitle,
                        selectedGoal === 'maintain' && styles.goalTitleSelected,
                      ]}
                    >
                      Maintain Weight
                    </Text>
                    <Text style={styles.goalCalories}>
                      {profile.results.maintain} cal/day
                    </Text>
                  </View>
                </View>
                {selectedGoal === 'maintain' && (
                  <Ionicons name="checkmark-circle" size={24} color="#3498db" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.goalOption,
                  selectedGoal === 'leanBulk' && styles.goalOptionSelected,
                ]}
                onPress={() => saveGoal('leanBulk')}
              >
                <View style={styles.goalLeft}>
                  <Ionicons
                    name="trending-up"
                    size={32}
                    color={selectedGoal === 'leanBulk' ? '#9b59b6' : '#666'}
                  />
                  <View style={styles.goalText}>
                    <Text
                      style={[
                        styles.goalTitle,
                        selectedGoal === 'leanBulk' && styles.goalTitleSelected,
                      ]}
                    >
                      Lean Bulk
                    </Text>
                    <Text style={styles.goalCalories}>
                      {profile.results.leanBulk} cal/day
                    </Text>
                    <Text style={styles.goalSubtext}>+200 calories</Text>
                  </View>
                </View>
                {selectedGoal === 'leanBulk' && (
                  <Ionicons name="checkmark-circle" size={24} color="#9b59b6" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.goalOption,
                  selectedGoal === 'bulk' && styles.goalOptionSelected,
                ]}
                onPress={() => saveGoal('bulk')}
              >
                <View style={styles.goalLeft}>
                  <Ionicons
                    name="arrow-up-circle"
                    size={32}
                    color={selectedGoal === 'bulk' ? '#4CAF50' : '#666'}
                  />
                  <View style={styles.goalText}>
                    <Text
                      style={[
                        styles.goalTitle,
                        selectedGoal === 'bulk' && styles.goalTitleSelected,
                      ]}
                    >
                      Bulk (Gain Weight)
                    </Text>
                    <Text style={styles.goalCalories}>
                      {profile.results.bulk} cal/day
                    </Text>
                    <Text style={styles.goalSubtext}>+350 calories</Text>
                  </View>
                </View>
                {selectedGoal === 'bulk' && (
                  <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.goalOption,
                  selectedGoal === 'cut' && styles.goalOptionSelected,
                ]}
                onPress={() => saveGoal('cut')}
              >
                <View style={styles.goalLeft}>
                  <Ionicons
                    name="arrow-down-circle"
                    size={32}
                    color={selectedGoal === 'cut' ? '#e74c3c' : '#666'}
                  />
                  <View style={styles.goalText}>
                    <Text
                      style={[
                        styles.goalTitle,
                        selectedGoal === 'cut' && styles.goalTitleSelected,
                      ]}
                    >
                      Cut (Lose Weight)
                    </Text>
                    <Text style={styles.goalCalories}>
                      {profile.results.cut} cal/day
                    </Text>
                    <Text style={styles.goalSubtext}>-400 calories</Text>
                  </View>
                </View>
                {selectedGoal === 'cut' && (
                  <Ionicons name="checkmark-circle" size={24} color="#e74c3c" />
                )}
              </TouchableOpacity>
            </View>

            {/* Statistics */}
            <View style={styles.statsCard}>
              <Text style={styles.sectionTitle}>Statistics</Text>
              
              <View style={styles.statRow}>
                <Ionicons name="clipboard" size={20} color="#4CAF50" />
                <Text style={styles.statText}>
                  {entryCount} weight {entryCount === 1 ? 'entry' : 'entries'} logged
                </Text>
              </View>
            </View>

            {/* Clear Data Button */}
            <TouchableOpacity style={styles.clearButton} onPress={clearAllData}>
              <Ionicons name="trash" size={20} color="#e74c3c" />
              <Text style={styles.clearButtonText}>Clear All Data</Text>
            </TouchableOpacity>
          </>
        )}

        {/* About Section */}
        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>About TDEE</Text>
          <Text style={styles.aboutText}>
            TDEE (Total Daily Energy Expenditure) is the number of calories you burn
            each day. This app uses the Mifflin-St Jeor formula, which is considered
            one of the most accurate methods for calculating daily caloric needs.
          </Text>
          <Text style={styles.aboutText}>
            • Maintain: Eat at your TDEE to maintain current weight
          </Text>
          <Text style={styles.aboutText}>
            • Lean Bulk: Add 150-250 calories to gain muscle with minimal fat
          </Text>
          <Text style={styles.aboutText}>
            • Bulk: Add 250-500 calories to gain weight and muscle faster
          </Text>
          <Text style={styles.aboutText}>
            • Cut: Subtract 250-500 calories to lose weight safely
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0c0c',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#4CAF50',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#888',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  profileCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  profileHeaderText: {
    marginLeft: 12,
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileUpdated: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  infoGrid: {
    gap: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#888',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginTop: 2,
  },
  resultsCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  metricLabel: {
    fontSize: 16,
    color: '#888',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  goalsCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  goalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#0c0c0c',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#333',
  },
  goalOptionSelected: {
    borderColor: '#4CAF50',
    backgroundColor: '#1a2a1a',
  },
  goalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  goalText: {
    marginLeft: 12,
    flex: 1,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#888',
  },
  goalTitleSelected: {
    color: '#fff',
  },
  goalCalories: {
    fontSize: 14,
    color: '#4CAF50',
    marginTop: 4,
    fontWeight: '600',
  },
  goalSubtext: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  statsCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
    color: '#ccc',
    marginLeft: 12,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#2a1a1a',
    borderWidth: 1,
    borderColor: '#e74c3c',
    marginBottom: 16,
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e74c3c',
    marginLeft: 8,
  },
  aboutCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  aboutText: {
    fontSize: 14,
    color: '#aaa',
    lineHeight: 20,
    marginBottom: 8,
  },
});
