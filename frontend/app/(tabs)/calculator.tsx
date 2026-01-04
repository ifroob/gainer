import React, { useState, useEffect } from 'react';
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
import { Ionicons } from '@expo/vector-icons';

const ACTIVITY_LEVELS = [
  { 
    label: 'Sedentary',
    description: 'Little/no exercise',
    value: 1.2,
    icon: 'bed-outline',
    explanation: 'Minimal physical activity beyond basic living activities. Your body primarily expends energy on basal metabolic functions (breathing, circulation, cell production). Only 20% additional calories are burned beyond BMR due to occasional walking and daily tasks.'
  },
  { 
    label: 'Light',
    description: '1-3 days/week',
    value: 1.375,
    icon: 'walk-outline',
    explanation: 'Light exercise or sports 1-3 days/week. Your body burns approximately 37.5% more than BMR. This accounts for increased heart rate during workouts, muscle recovery processes, and elevated metabolism for 24-48 hours post-exercise (EPOC effect).'
  },
  { 
    label: 'Moderate',
    description: '3-5 days/week',
    value: 1.55,
    icon: 'bicycle-outline',
    explanation: 'Moderate exercise 3-5 days/week. Energy expenditure increases 55% above BMR. Regular training causes sustained metabolic elevation, increased muscle protein synthesis, glycogen restoration, and enhanced cardiovascular efficiency requiring more caloric fuel.'
  },
  { 
    label: 'Very Active',
    description: '6-7 days/week',
    value: 1.725,
    icon: 'fitness-outline',
    explanation: 'Hard exercise 6-7 days/week. Burns 72.5% more than BMR. Frequent training triggers continuous muscle repair, elevated resting metabolism, increased mitochondrial density, and significant energy demands for recovery and adaptation.'
  },
  { 
    label: 'Extra Active',
    description: 'Athlete/physical job',
    value: 1.9,
    icon: 'barbell-outline',
    explanation: 'Very hard exercise daily or physical job. Burns 90% more than BMR. Elite training or labor-intensive work requires massive energy for muscle recovery, immune system support, hormonal balance, thermoregulation, and constant tissue repair/adaptation.'
  },
];

type UnitSystem = 'metric' | 'imperial';

export default function Calculator() {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');
  const [activityLevel, setActivityLevel] = useState(1.55);
  const [extraCalories, setExtraCalories] = useState('0');
  const [results, setResults] = useState<any>(null);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const stored = await AsyncStorage.getItem('unitSystem');
      if (stored) {
        setUnitSystem(stored as UnitSystem);
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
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
    // Clear inputs when switching
    setWeight('');
    setHeight('');
    setHeightFt('');
    setHeightIn('');
    setResults(null);
  };

  const calculateTDEE = async () => {
    // Validate inputs
    if (unitSystem === 'imperial') {
      if (!age || !weight || !heightFt) {
        Alert.alert('Error', 'Please fill in all fields');
        return;
      }
    } else {
      if (!age || !weight || !height) {
        Alert.alert('Error', 'Please fill in all fields');
        return;
      }
    }

    const ageNum = parseFloat(age);
    let weightKg: number;
    let heightCm: number;

    // Convert imperial to metric if needed
    if (unitSystem === 'imperial') {
      const weightLbs = parseFloat(weight);
      const feet = parseFloat(heightFt);
      const inches = parseFloat(heightIn || '0');
      
      if (isNaN(weightLbs) || isNaN(feet) || isNaN(inches)) {
        Alert.alert('Error', 'Please enter valid numbers');
        return;
      }

      // Convert lbs to kg and inches to cm
      weightKg = weightLbs * 0.453592;
      heightCm = (feet * 12 + inches) * 2.54;
    } else {
      weightKg = parseFloat(weight);
      heightCm = parseFloat(height);
      
      if (isNaN(weightKg) || isNaN(heightCm)) {
        Alert.alert('Error', 'Please enter valid numbers');
        return;
      }
    }

    if (isNaN(ageNum)) {
      Alert.alert('Error', 'Please enter valid age');
      return;
    }

    // Mifflin-St Jeor Formula (using metric)
    let bmr;
    if (gender === 'male') {
      bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * ageNum) + 5;
    } else {
      bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * ageNum) - 161;
    }

    const tdee = bmr * activityLevel;
    const extraCals = parseFloat(extraCalories) || 0;
    const maintain = Math.round(tdee + extraCals);
    const leanBulk = Math.round(tdee + extraCals + 200);
    const bulk = Math.round(tdee + extraCals + 350);
    const cut = Math.round(tdee + extraCals - 400);

    const calculationResults = {
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      extraCalories: extraCals,
      maintain,
      leanBulk,
      bulk,
      cut,
      activityFactor: activityLevel,
      weightKg: Math.round(weightKg * 10) / 10,
      heightCm: Math.round(heightCm * 10) / 10,
    };

    setResults(calculationResults);

    // Save profile for future reference
    try {
      await AsyncStorage.setItem('userProfile', JSON.stringify({
        age: ageNum,
        gender,
        weight: unitSystem === 'metric' ? weightKg : parseFloat(weight),
        height: unitSystem === 'metric' ? heightCm : parseFloat(heightFt),
        activityLevel,
        extraCalories: extraCals,
        unitSystem,
        results: calculationResults,
        lastUpdated: new Date().toISOString(),
      }));
    } catch (error) {
      console.error('Error saving profile:', error);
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
          {/* Header with Unit Toggle */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>TDEE Calculator</Text>
              <Text style={styles.subtitle}>Science-based metabolism</Text>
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

          {/* Enhanced Formula Display */}
          <View style={styles.formulaCard}>
            <View style={styles.formulaHeader}>
              <Ionicons name="calculator-outline" size={20} color="#4CAF50" />
              <Text style={styles.formulaTitle}>How We Calculate</Text>
            </View>
            
            <View style={styles.formulaStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Base Metabolic Rate (BMR)</Text>
                <Text style={styles.stepDescription}>
                  Calories your body burns at rest
                </Text>
                <Text style={styles.stepFormula}>
                  {gender === 'male' 
                    ? '(10 × weight) + (6.25 × height) - (5 × age) + 5'
                    : '(10 × weight) + (6.25 × height) - (5 × age) - 161'
                  }
                </Text>
                <Text style={styles.stepUnits}>
                  Weight in {unitSystem === 'metric' ? 'kg' : 'lbs (converted)'}, 
                  Height in {unitSystem === 'metric' ? 'cm' : 'inches (converted)'}
                </Text>
              </View>
            </View>

            <View style={styles.formulaStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Activity Multiplier</Text>
                <Text style={styles.stepDescription}>
                  Accounts for your physical activity level
                </Text>
                <Text style={styles.stepFormula}>TDEE = BMR × Activity Factor</Text>
              </View>
            </View>

            <View style={styles.formulaStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Extra Calories (Optional)</Text>
                <Text style={styles.stepDescription}>
                  Add extra calories for specific activities or needs
                </Text>
              </View>
            </View>
          </View>

          {/* Input Form */}
          <View style={styles.form}>
            {/* Gender Selection */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="person-outline" size={18} color="#4CAF50" />
                <Text style={styles.label}>Gender</Text>
              </View>
              <View style={styles.genderContainer}>
                <TouchableOpacity
                  style={[
                    styles.genderButton,
                    gender === 'male' && styles.genderButtonActive,
                  ]}
                  onPress={() => setGender('male')}
                >
                  <Ionicons 
                    name="male" 
                    size={20} 
                    color={gender === 'male' ? '#fff' : '#888'} 
                  />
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
                  <Ionicons 
                    name="female" 
                    size={20} 
                    color={gender === 'female' ? '#fff' : '#888'} 
                  />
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
            </View>

            {/* Age */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="calendar-outline" size={18} color="#4CAF50" />
                <Text style={styles.label}>Age</Text>
              </View>
              <TextInput
                style={styles.input}
                value={age}
                onChangeText={setAge}
                keyboardType="numeric"
                placeholder="Your age in years"
                placeholderTextColor="#666"
              />
            </View>

            {/* Weight */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="scale-outline" size={18} color="#4CAF50" />
                <Text style={styles.label}>
                  Weight {unitSystem === 'metric' ? '(kg)' : '(lbs)'}
                </Text>
              </View>
              <TextInput
                style={styles.input}
                value={weight}
                onChangeText={setWeight}
                keyboardType="decimal-pad"
                placeholder={unitSystem === 'metric' ? 'e.g., 70' : 'e.g., 154'}
                placeholderTextColor="#666"
              />
            </View>

            {/* Height */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="resize-outline" size={18} color="#4CAF50" />
                <Text style={styles.label}>
                  Height {unitSystem === 'metric' ? '(cm)' : '(ft & in)'}
                </Text>
              </View>
              {unitSystem === 'metric' ? (
                <TextInput
                  style={styles.input}
                  value={height}
                  onChangeText={setHeight}
                  keyboardType="numeric"
                  placeholder="e.g., 175"
                  placeholderTextColor="#666"
                />
              ) : (
                <View style={styles.heightImperialContainer}>
                  <View style={styles.heightImperialInput}>
                    <TextInput
                      style={styles.input}
                      value={heightFt}
                      onChangeText={setHeightFt}
                      keyboardType="numeric"
                      placeholder="Feet"
                      placeholderTextColor="#666"
                    />
                    <Text style={styles.heightUnit}>ft</Text>
                  </View>
                  <View style={styles.heightImperialInput}>
                    <TextInput
                      style={styles.input}
                      value={heightIn}
                      onChangeText={setHeightIn}
                      keyboardType="numeric"
                      placeholder="Inches"
                      placeholderTextColor="#666"
                    />
                    <Text style={styles.heightUnit}>in</Text>
                  </View>
                </View>
              )}
            </View>

            {/* Activity Level */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="fitness-outline" size={18} color="#4CAF50" />
                <Text style={styles.label}>Activity Level</Text>
              </View>
              <Text style={styles.fieldDescription}>
                Activity multipliers account for additional energy expenditure beyond resting metabolism
              </Text>
              {ACTIVITY_LEVELS.map((level) => (
                <TouchableOpacity
                  key={level.label}
                  style={[
                    styles.activityButton,
                    activityLevel === level.value && styles.activityButtonActive,
                  ]}
                  onPress={() => setActivityLevel(level.value)}
                >
                  <View style={styles.activityButtonContent}>
                    <Ionicons 
                      name={level.icon as any} 
                      size={22} 
                      color={activityLevel === level.value ? '#4CAF50' : '#888'} 
                    />
                    <View style={styles.activityTextContainer}>
                      <Text
                        style={[
                          styles.activityButtonLabel,
                          activityLevel === level.value && styles.activityButtonTextActive,
                        ]}
                      >
                        {level.label}
                      </Text>
                      <Text style={styles.activityButtonDescription}>
                        {level.description}
                      </Text>
                      {activityLevel === level.value && (
                        <Text style={styles.activityExplanation}>
                          {level.explanation}
                        </Text>
                      )}
                    </View>
                    <Text style={styles.activityMultiplier}>×{level.value}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* Extra Calories */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="add-circle-outline" size={18} color="#4CAF50" />
                <Text style={styles.label}>Extra Calories (Optional)</Text>
              </View>
              <Text style={styles.fieldDescription}>
                Add extra calories for specific activities not covered by your activity level
              </Text>
              <TextInput
                style={styles.input}
                value={extraCalories}
                onChangeText={setExtraCalories}
                keyboardType="numeric"
                placeholder="e.g., 200"
                placeholderTextColor="#666"
              />
            </View>

            {/* Calculate Button */}
            <TouchableOpacity style={styles.calculateButton} onPress={calculateTDEE}>
              <Ionicons name="calculator" size={20} color="#fff" />
              <Text style={styles.calculateButtonText}>Calculate TDEE</Text>
            </TouchableOpacity>
          </View>

          {/* Results */}
          {results && (
            <View style={styles.resultsContainer}>
              <View style={styles.resultsHeader}>
                <Ionicons name="checkmark-circle" size={28} color="#4CAF50" />
                <Text style={styles.resultsTitle}>Your Results</Text>
              </View>

              <View style={styles.resultCard}>
                <View style={styles.resultIconRow}>
                  <Ionicons name="heart-outline" size={24} color="#4CAF50" />
                  <Text style={styles.resultLabel}>Base Metabolic Rate</Text>
                </View>
                <Text style={styles.resultValue}>{results.bmr}</Text>
                <Text style={styles.resultUnit}>calories/day at rest</Text>
              </View>

              <View style={styles.resultCard}>
                <View style={styles.resultIconRow}>
                  <Ionicons name="flame-outline" size={24} color="#FFA000" />
                  <Text style={styles.resultLabel}>Total Daily Energy</Text>
                </View>
                <Text style={styles.resultValue}>{results.tdee}</Text>
                <Text style={styles.resultUnit}>
                  cal/day (with ×{results.activityFactor} activity)
                </Text>
              </View>

              {results.extraCalories > 0 && (
                <View style={styles.extraCalBadge}>
                  <Ionicons name="add-circle" size={16} color="#4CAF50" />
                  <Text style={styles.extraCalText}>
                    +{results.extraCalories} extra calories included
                  </Text>
                </View>
              )}

              <View style={styles.goalsContainer}>
                <View style={styles.goalsHeader}>
                  <Ionicons name="trophy-outline" size={20} color="#fff" />
                  <Text style={styles.goalsTitle}>Your Calorie Goals</Text>
                </View>

                <TouchableOpacity style={[styles.goalCard, styles.maintainCard]}>
                  <View style={styles.goalHeader}>
                    <Ionicons name="pause-circle-outline" size={28} color="#3498db" />
                    <View style={styles.goalTextContainer}>
                      <Text style={styles.goalLabel}>Maintain Weight</Text>
                      <Text style={styles.goalDescription}>Stay at current weight</Text>
                    </View>
                  </View>
                  <Text style={styles.goalValue}>{results.maintain}</Text>
                  <Text style={styles.goalUnit}>cal/day</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.goalCard, styles.leanBulkCard]}>
                  <View style={styles.goalHeader}>
                    <Ionicons name="trending-up-outline" size={28} color="#9b59b6" />
                    <View style={styles.goalTextContainer}>
                      <Text style={styles.goalLabel}>Lean Bulk</Text>
                      <Text style={styles.goalDescription}>Build muscle with minimal fat</Text>
                    </View>
                  </View>
                  <Text style={styles.goalValue}>{results.leanBulk}</Text>
                  <Text style={styles.goalUnit}>cal/day</Text>
                  <View style={styles.goalBadge}>
                    <Text style={styles.goalBadgeText}>+200 cal surplus</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.goalCard, styles.bulkCard]}>
                  <View style={styles.goalHeader}>
                    <Ionicons name="arrow-up-circle-outline" size={28} color="#4CAF50" />
                    <View style={styles.goalTextContainer}>
                      <Text style={styles.goalLabel}>Bulk (Gain)</Text>
                      <Text style={styles.goalDescription}>Build muscle mass faster</Text>
                    </View>
                  </View>
                  <Text style={styles.goalValue}>{results.bulk}</Text>
                  <Text style={styles.goalUnit}>cal/day</Text>
                  <View style={styles.goalBadge}>
                    <Text style={styles.goalBadgeText}>+350 cal surplus</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.goalCard, styles.cutCard]}>
                  <View style={styles.goalHeader}>
                    <Ionicons name="arrow-down-circle-outline" size={28} color="#e74c3c" />
                    <View style={styles.goalTextContainer}>
                      <Text style={styles.goalLabel}>Cut (Lose)</Text>
                      <Text style={styles.goalDescription}>Reduce body fat</Text>
                    </View>
                  </View>
                  <Text style={styles.goalValue}>{results.cut}</Text>
                  <Text style={styles.goalUnit}>cal/day</Text>
                  <View style={styles.goalBadge}>
                    <Text style={styles.goalBadgeText}>-400 cal deficit</Text>
                  </View>
                </TouchableOpacity>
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
  formulaCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#333',
  },
  formulaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  formulaTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  formulaStep: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 12,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 13,
    color: '#888',
    marginBottom: 6,
  },
  stepFormula: {
    fontSize: 13,
    color: '#4CAF50',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginBottom: 4,
  },
  stepUnits: {
    fontSize: 11,
    color: '#666',
    fontStyle: 'italic',
  },
  form: {
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  fieldDescription: {
    fontSize: 13,
    color: '#888',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#fff',
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#1a1a1a',
    borderWidth: 2,
    borderColor: '#333',
  },
  genderButtonActive: {
    backgroundColor: '#1a3a1a',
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
  heightImperialContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  heightImperialInput: {
    flex: 1,
    position: 'relative',
  },
  heightUnit: {
    position: 'absolute',
    right: 14,
    top: 14,
    fontSize: 16,
    color: '#888',
    fontWeight: '600',
  },
  activityButton: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#1a1a1a',
    borderWidth: 2,
    borderColor: '#333',
    marginBottom: 10,
  },
  activityButtonActive: {
    backgroundColor: '#1a2a1a',
    borderColor: '#4CAF50',
  },
  activityButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activityTextContainer: {
    flex: 1,
  },
  activityButtonLabel: {
    fontSize: 15,
    color: '#ccc',
    fontWeight: '600',
    marginBottom: 2,
  },
  activityButtonDescription: {
    fontSize: 12,
    color: '#666',
  },
  activityExplanation: {
    fontSize: 11,
    color: '#4CAF50',
    marginTop: 8,
    lineHeight: 16,
    fontStyle: 'italic',
  },
  activityButtonTextActive: {
    color: '#fff',
  },
  activityMultiplier: {
    fontSize: 14,
    color: '#888',
    fontWeight: 'bold',
  },
  calculateButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  calculateButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  resultsContainer: {
    marginTop: 8,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  resultsTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
  },
  resultCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  resultIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  resultLabel: {
    fontSize: 15,
    color: '#888',
    fontWeight: '600',
  },
  resultValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  resultUnit: {
    fontSize: 13,
    color: '#666',
  },
  extraCalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1a2a1a',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  extraCalText: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '600',
  },
  goalsContainer: {
    marginTop: 8,
  },
  goalsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  goalsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  goalCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 14,
    borderWidth: 2,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  goalTextContainer: {
    flex: 1,
  },
  goalLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 2,
  },
  goalDescription: {
    fontSize: 12,
    color: '#aaa',
  },
  goalValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  goalUnit: {
    fontSize: 14,
    color: '#888',
    marginBottom: 8,
  },
  goalBadge: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  goalBadgeText: {
    fontSize: 12,
    color: '#ccc',
    fontWeight: '600',
  },
  maintainCard: {
    backgroundColor: '#1a2230',
    borderColor: '#3498db',
  },
  leanBulkCard: {
    backgroundColor: '#2a1a2a',
    borderColor: '#9b59b6',
  },
  bulkCard: {
    backgroundColor: '#1a2a1a',
    borderColor: '#4CAF50',
  },
  cutCard: {
    backgroundColor: '#2a1a1a',
    borderColor: '#e74c3c',
  },
});
