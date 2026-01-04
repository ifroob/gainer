import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LineChart } from 'react-native-gifted-charts';
import { format, subDays, parseISO } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

interface WeightEntry {
  id: string;
  weight: number;
  date: string;
  notes?: string;
}

type UnitSystem = 'metric' | 'imperial';

export default function Tracker() {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [weight, setWeight] = useState('');
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [showReminder, setShowReminder] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadEntries();
      loadUnitPreference();
      checkMorningReminder();
    }, [])
  );

  const loadUnitPreference = async () => {
    try {
      const stored = await AsyncStorage.getItem('unitSystem');
      if (stored) {
        setUnitSystem(stored as UnitSystem);
      }
    } catch (error) {
      console.error('Error loading unit preference:', error);
    }
  };

  const toggleUnitSystem = async () => {
    const newSystem = unitSystem === 'metric' ? 'imperial' : 'metric';
    setUnitSystem(newSystem);
    try {
      await AsyncStorage.setItem('unitSystem', newSystem);
    } catch (error) {
      console.error('Error saving unit system:', error);
    }
  };

  const convertWeight = (weightKg: number, toUnit: UnitSystem): number => {
    if (toUnit === 'imperial') {
      return weightKg * 2.20462; // kg to lbs
    }
    return weightKg;
  };

  const convertWeightToKg = (weight: number, fromUnit: UnitSystem): number => {
    if (fromUnit === 'imperial') {
      return weight / 2.20462; // lbs to kg
    }
    return weight;
  };

  const loadEntries = async () => {
    try {
      const stored = await AsyncStorage.getItem('weightEntries');
      if (stored) {
        const parsedEntries = JSON.parse(stored);
        setEntries(parsedEntries.sort((a: WeightEntry, b: WeightEntry) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        ));
      }
    } catch (error) {
      console.error('Error loading entries:', error);
    }
  };

  const checkMorningReminder = () => {
    const now = new Date();
    const hour = now.getHours();
    
    // Show reminder between 6 AM and 11 AM
    if (hour >= 6 && hour < 11) {
      const today = format(now, 'yyyy-MM-dd');
      const hasLoggedToday = entries.some(
        entry => format(parseISO(entry.date), 'yyyy-MM-dd') === today
      );
      
      if (!hasLoggedToday) {
        setShowReminder(true);
      }
    }
  };

  const addEntry = async () => {
    if (!weight || parseFloat(weight) <= 0) {
      Alert.alert('Error', 'Please enter a valid weight');
      return;
    }

    // Store weight always in kg (convert if needed)
    const weightValue = parseFloat(weight);
    const weightKg = convertWeightToKg(weightValue, unitSystem);

    const newEntry: WeightEntry = {
      id: Date.now().toString(),
      weight: weightKg,
      date: new Date().toISOString(),
    };

    try {
      const updatedEntries = [newEntry, ...entries];
      await AsyncStorage.setItem('weightEntries', JSON.stringify(updatedEntries));
      setEntries(updatedEntries);
      setWeight('');
      setShowReminder(false);
      Alert.alert('Success', 'Weight logged successfully!');
    } catch (error) {
      console.error('Error saving entry:', error);
      Alert.alert('Error', 'Failed to save weight entry');
    }
  };

  const deleteEntry = async (id: string) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedEntries = entries.filter(entry => entry.id !== id);
              await AsyncStorage.setItem('weightEntries', JSON.stringify(updatedEntries));
              setEntries(updatedEntries);
            } catch (error) {
              console.error('Error deleting entry:', error);
            }
          },
        },
      ]
    );
  };

  const getChartData = () => {
    if (entries.length === 0) return [];

    // Get last 30 entries for chart
    const recentEntries = [...entries]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-30);

    return recentEntries.map(entry => {
      const displayWeight = convertWeight(entry.weight, unitSystem);
      return {
        value: displayWeight,
        label: format(parseISO(entry.date), 'MM/dd'),
        dataPointText: displayWeight.toFixed(1),
      };
    });
  };

  const getWeightStats = () => {
    if (entries.length === 0) return null;

    const weights = entries.map(e => e.weight);
    const currentWeight = convertWeight(weights[0], unitSystem);
    const minWeight = convertWeight(Math.min(...weights), unitSystem);
    const maxWeight = convertWeight(Math.max(...weights), unitSystem);
    const avgWeight = convertWeight(weights.reduce((a, b) => a + b, 0) / weights.length, unitSystem);

    let trend = 'stable';
    if (entries.length >= 2) {
      const recentAvg = weights.slice(0, 3).reduce((a, b) => a + b, 0) / Math.min(3, weights.length);
      const olderAvg = weights.slice(3, 6).reduce((a, b) => a + b, 0) / Math.min(3, weights.slice(3).length);
      
      if (recentAvg > olderAvg + 0.5) trend = 'increasing';
      else if (recentAvg < olderAvg - 0.5) trend = 'decreasing';
    }

    return {
      current: currentWeight,
      min: minWeight,
      max: maxWeight,
      average: avgWeight,
      trend,
    };
  };

  const stats = getWeightStats();
  const chartData = getChartData();
  const unitLabel = unitSystem === 'metric' ? 'kg' : 'lbs';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Weight Tracker</Text>
            <Text style={styles.subtitle}>Track your progress</Text>
          </View>
          <TouchableOpacity 
            style={styles.unitToggle}
            onPress={toggleUnitSystem}
          >
            <Text style={styles.unitToggleText}>
              {unitSystem === 'metric' ? '🌍 Metric' : '🇺🇸 Imperial'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Morning Reminder */}
        {showReminder && (
          <View style={styles.reminderCard}>
            <Ionicons name="sunny" size={24} color="#FFA000" />
            <View style={styles.reminderContent}>
              <Text style={styles.reminderTitle}>Good Morning!</Text>
              <Text style={styles.reminderText}>
                Remember to weigh yourself after using the bathroom
              </Text>
            </View>
          </View>
        )}

        {/* Add Weight Form */}
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Today's Weight ({unitLabel})</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
              placeholder={unitSystem === 'metric' ? 'e.g., 70.5' : 'e.g., 155.4'}
              placeholderTextColor="#666"
            />
            <TouchableOpacity style={styles.addButton} onPress={addEntry}>
              <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Statistics */}
        {stats && (
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Current</Text>
              <Text style={styles.statValue}>{stats.current.toFixed(1)} {unitLabel}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Average</Text>
              <Text style={styles.statValue}>{stats.average.toFixed(1)} {unitLabel}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Trend</Text>
              <View style={styles.trendContainer}>
                {stats.trend === 'increasing' && (
                  <Ionicons name="trending-up" size={24} color="#4CAF50" />
                )}
                {stats.trend === 'decreasing' && (
                  <Ionicons name="trending-down" size={24} color="#e74c3c" />
                )}
                {stats.trend === 'stable' && (
                  <Ionicons name="remove" size={24} color="#FFA000" />
                )}
              </View>
            </View>
          </View>
        )}

        {/* Chart */}
        {chartData.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Weight Progress (Last 30 days)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chartContainer}>
                <LineChart
                  data={chartData}
                  width={Math.max(300, chartData.length * 40)}
                  height={220}
                  spacing={40}
                  color="#4CAF50"
                  thickness={3}
                  startFillColor="rgba(76, 175, 80, 0.3)"
                  endFillColor="rgba(76, 175, 80, 0.01)"
                  startOpacity={0.9}
                  endOpacity={0.2}
                  initialSpacing={10}
                  noOfSections={4}
                  yAxisColor="#333"
                  xAxisColor="#333"
                  yAxisTextStyle={{ color: '#888', fontSize: 10 }}
                  xAxisLabelTextStyle={{ color: '#888', fontSize: 10, width: 60 }}
                  dataPointsColor="#4CAF50"
                  textColor="#888"
                  textFontSize={10}
                  textShiftY={-8}
                  textShiftX={-5}
                  curved
                  areaChart
                />
              </View>
            </ScrollView>
          </View>
        )}

        {/* Weight History */}
        <View style={styles.historyContainer}>
          <Text style={styles.historyTitle}>Weight History</Text>
          {entries.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="clipboard-outline" size={48} color="#555" />
              <Text style={styles.emptyText}>No entries yet</Text>
              <Text style={styles.emptySubtext}>Add your first weight entry above</Text>
            </View>
          ) : (
            entries.map((entry) => (
              <View key={entry.id} style={styles.historyItem}>
                <View style={styles.historyLeft}>
                  <Text style={styles.historyWeight}>
                    {convertWeight(entry.weight, unitSystem).toFixed(1)} {unitLabel}
                  </Text>
                  <Text style={styles.historyDate}>
                    {format(parseISO(entry.date), 'MMM dd, yyyy')}
                  </Text>
                  <Text style={styles.historyTime}>
                    {format(parseISO(entry.date), 'h:mm a')}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteEntry(entry.id)}
                >
                  <Ionicons name="trash-outline" size={20} color="#e74c3c" />
                </TouchableOpacity>
              </View>
            ))
          )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
  },
  unitToggle: {
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  unitToggleText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  reminderCard: {
    backgroundColor: '#2a2410',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFA000',
  },
  reminderContent: {
    marginLeft: 12,
    flex: 1,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFA000',
    marginBottom: 4,
  },
  reminderText: {
    fontSize: 14,
    color: '#ccc',
  },
  inputCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: '#0c0c0c',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    color: '#fff',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  trendContainer: {
    marginTop: 4,
  },
  chartCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  chartContainer: {
    paddingVertical: 8,
  },
  historyContainer: {
    marginTop: 8,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#888',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  historyItem: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  historyLeft: {
    flex: 1,
  },
  historyWeight: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  historyDate: {
    fontSize: 14,
    color: '#888',
  },
  historyTime: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  deleteButton: {
    padding: 8,
  },
});
