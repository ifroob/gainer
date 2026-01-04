import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ACTIVITY_LEVELS = [
  { label: 'Sedentary (little/no exercise)', value: 1.2 },
  { label: 'Light (1-3 days/week)', value: 1.375 },
  { label: 'Moderate (3-5 days/week)', value: 1.55 },
  { label: 'Very Active (6-7 days/week)', value: 1.725 },
  { label: 'Extra Active (athlete/physical job)', value: 1.9 },
  { label: 'Custom', value: 0 },
];

export default function Calculator() {
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [activityLevel, setActivityLevel] = useState(1.55);
  const [customActivity, setCustomActivity] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [results, setResults] = useState<any>(null);

  const calculateTDEE = async () => {
    // Validate inputs
    if (!age || !weight || !height) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const ageNum = parseFloat(age);
    const weightNum = parseFloat(weight);
    const heightNum = parseFloat(height);
    const activityNum = showCustomInput ? parseFloat(customActivity) : activityLevel;

    if (isNaN(ageNum) || isNaN(weightNum) || isNaN(heightNum) || isNaN(activityNum)) {
      Alert.alert('Error', 'Please enter valid numbers');
      return;
    }

    if (showCustomInput && (activityNum < 1.0 || activityNum > 2.5)) {
      Alert.alert('Error', 'Activity level should be between 1.0 and 2.5');
      return;
    }

    // Mifflin-St Jeor Formula
    let bmr;
    if (gender === 'male') {
      bmr = (10 * weightNum) + (6.25 * heightNum) - (5 * ageNum) + 5;
    } else {
      bmr = (10 * weightNum) + (6.25 * heightNum) - (5 * ageNum) - 161;
    }

    const tdee = bmr * activityNum;
    const maintain = Math.round(tdee);
    const bulk = Math.round(tdee + 350); // +350 calories for bulking
    const cut = Math.round(tdee - 400); // -400 calories for cutting

    const calculationResults = {
      bmr: Math.round(bmr),
      tdee: maintain,
      maintain,
      bulk,
      cut,
      activityFactor: activityNum,
    };

    setResults(calculationResults);

    // Save profile for future reference
    try {
      await AsyncStorage.setItem('userProfile', JSON.stringify({
        age: ageNum,
        gender,
        weight: weightNum,
        height: heightNum,
        activityLevel: activityNum,
        results: calculationResults,
        lastUpdated: new Date().toISOString(),
      }));
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  };

  const handleActivitySelect = (value: number) => {
    if (value === 0) {
      setShowCustomInput(true);
      setCustomActivity('1.55');
    } else {
      setShowCustomInput(false);
      setActivityLevel(value);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.title}>TDEE Calculator</Text>
            <Text style={styles.subtitle}>Mifflin-St Jeor Formula</Text>
          </View>

          {/* Formula Display */}
          <View style={styles.formulaCard}>
            <Text style={styles.formulaTitle}>Formula Used:</Text>
            <Text style={styles.formulaText}>
              Men: BMR = (10 × weight) + (6.25 × height) - (5 × age) + 5
            </Text>
            <Text style={styles.formulaText}>
              Women: BMR = (10 × weight) + (6.25 × height) - (5 × age) - 161
            </Text>
            <Text style={styles.formulaText}>
              TDEE = BMR × Activity Factor
            </Text>
          </View>

          {/* Input Form */}
          <View style={styles.form}>
            {/* Gender Selection */}
            <Text style={styles.label}>Gender</Text>
            <View style={styles.genderContainer}>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  gender === 'male' && styles.genderButtonActive,
                ]}
                onPress={() => setGender('male')}
              >
                <Text
                  style={[
                    styles.genderButtonText,
                    gender === 'male' && styles.genderButtonTextActive,
                  ]}
                >
                  Male
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  gender === 'female' && styles.genderButtonActive,
                ]}
                onPress={() => setGender('female')}
              >
                <Text
                  style={[
                    styles.genderButtonText,
                    gender === 'female' && styles.genderButtonTextActive,
                  ]}
                >
                  Female
                </Text>
              </TouchableOpacity>
            </View>

            {/* Age */}
            <Text style={styles.label}>Age (years)</Text>
            <TextInput
              style={styles.input}
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
              placeholder="Enter your age"
              placeholderTextColor="#666"
            />

            {/* Weight */}
            <Text style={styles.label}>Weight (kg)</Text>
            <TextInput
              style={styles.input}
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
              placeholder="Enter your weight"
              placeholderTextColor="#666"
            />

            {/* Height */}
            <Text style={styles.label}>Height (cm)</Text>
            <TextInput
              style={styles.input}
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
              placeholder="Enter your height"
              placeholderTextColor="#666"
            />

            {/* Activity Level */}
            <Text style={styles.label}>Activity Level</Text>
            {ACTIVITY_LEVELS.map((level) => (
              <TouchableOpacity
                key={level.label}
                style={[
                  styles.activityButton,
                  (showCustomInput && level.value === 0) ||
                  (!showCustomInput && activityLevel === level.value)
                    ? styles.activityButtonActive
                    : null,
                ]}
                onPress={() => handleActivitySelect(level.value)}
              >
                <Text
                  style={[
                    styles.activityButtonText,
                    (showCustomInput && level.value === 0) ||
                    (!showCustomInput && activityLevel === level.value)
                      ? styles.activityButtonTextActive
                      : null,
                  ]}
                >
                  {level.label} {level.value > 0 ? `(${level.value})` : ''}
                </Text>
              </TouchableOpacity>
            ))}

            {/* Custom Activity Input */}
            {showCustomInput && (
              <View style={styles.customInputContainer}>
                <Text style={styles.label}>Enter Custom Activity Factor (1.0-2.5)</Text>
                <TextInput
                  style={styles.input}
                  value={customActivity}
                  onChangeText={setCustomActivity}
                  keyboardType="decimal-pad"
                  placeholder="1.55"
                  placeholderTextColor="#666"
                />
              </View>
            )}

            {/* Calculate Button */}
            <TouchableOpacity style={styles.calculateButton} onPress={calculateTDEE}>
              <Text style={styles.calculateButtonText}>Calculate TDEE</Text>
            </TouchableOpacity>
          </View>

          {/* Results */}
          {results && (
            <View style={styles.resultsContainer}>
              <Text style={styles.resultsTitle}>Your Results</Text>

              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>Basal Metabolic Rate (BMR)</Text>
                <Text style={styles.resultValue}>{results.bmr} cal/day</Text>
              </View>

              <View style={styles.resultCard}>
                <Text style={styles.resultLabel}>Total Daily Energy Expenditure (TDEE)</Text>
                <Text style={styles.resultValue}>{results.tdee} cal/day</Text>
              </View>

              <View style={styles.goalsContainer}>
                <Text style={styles.goalsTitle}>Caloric Goals</Text>

                <View style={[styles.goalCard, styles.maintainCard]}>
                  <Text style={styles.goalLabel}>Maintain Weight</Text>
                  <Text style={styles.goalValue}>{results.maintain} cal/day</Text>
                </View>

                <View style={[styles.goalCard, styles.bulkCard]}>
                  <Text style={styles.goalLabel}>Bulk (Gain Weight)</Text>
                  <Text style={styles.goalValue}>{results.bulk} cal/day</Text>
                  <Text style={styles.goalSubtext}>+350 calories</Text>
                </View>

                <View style={[styles.goalCard, styles.cutCard]}>
                  <Text style={styles.goalLabel}>Cut (Lose Weight)</Text>
                  <Text style={styles.goalValue}>{results.cut} cal/day</Text>
                  <Text style={styles.goalSubtext}>-400 calories</Text>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0c0c',
  },
  keyboardView: {
    flex: 1,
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
  formulaCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#333',
  },
  formulaTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
    marginBottom: 8,
  },
  formulaText: {
    fontSize: 13,
    color: '#ccc',
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  form: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#fff',
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
  },
  genderButtonActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  genderButtonText: {
    fontSize: 16,
    color: '#888',
    fontWeight: '600',
  },
  genderButtonTextActive: {
    color: '#fff',
  },
  activityButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 8,
  },
  activityButtonActive: {
    backgroundColor: '#2a4a2a',
    borderColor: '#4CAF50',
  },
  activityButtonText: {
    fontSize: 14,
    color: '#ccc',
  },
  activityButtonTextActive: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  customInputContainer: {
    marginTop: 8,
  },
  calculateButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  calculateButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  resultsContainer: {
    marginTop: 24,
  },
  resultsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  resultCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  resultLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 4,
  },
  resultValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  goalsContainer: {
    marginTop: 16,
  },
  goalsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  goalCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
  },
  maintainCard: {
    backgroundColor: '#1a2a3a',
    borderColor: '#3498db',
  },
  bulkCard: {
    backgroundColor: '#1a2a1a',
    borderColor: '#4CAF50',
  },
  cutCard: {
    backgroundColor: '#2a1a1a',
    borderColor: '#e74c3c',
  },
  goalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  goalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  goalSubtext: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 4,
  },
});
