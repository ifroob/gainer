import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

type GoalType = 'maintain' | 'leanBulk' | 'bulk' | 'cut';
type Pace = 'light' | 'moderate' | 'aggressive';

interface GoalPlan {
  goalType: GoalType;
  currentWeight: number;
  targetWeight: number;
  currentBodyFat?: number;
  targetBodyFat?: number;
  pace: Pace;
  startDate: string;
  estimatedWeeks: number;
  weeklyChange: number;
  dailyCalories: number;
}

const PACE_CONFIG = {
  cut: {
    light: { weeklyLoss: 0.25, description: 'Slow & steady, minimal muscle loss', calDeficit: 250 },
    moderate: { weeklyLoss: 0.5, description: 'Balanced approach, recommended', calDeficit: 500 },
    aggressive: { weeklyLoss: 0.75, description: 'Fast results, requires discipline', calDeficit: 750 },
  },
  bulk: {
    light: { weeklyGain: 0.25, description: 'Minimal fat gain, slower progress', calSurplus: 250 },
    moderate: { weeklyGain: 0.5, description: 'Balanced muscle/fat ratio', calSurplus: 500 },
    aggressive: { weeklyGain: 0.75, description: 'Fast gains, more fat gain', calSurplus: 750 },
  },
  leanBulk: {
    light: { weeklyGain: 0.15, description: 'Ultra-lean gains, very slow', calSurplus: 150 },
    moderate: { weeklyGain: 0.25, description: 'Optimal lean bulk pace', calSurplus: 250 },
    aggressive: { weeklyGain: 0.35, description: 'Faster lean gains', calSurplus: 350 },
  },
};

export default function GoalPlanner() {
  const [goalType, setGoalType] = useState<GoalType>('maintain');
  const [currentWeight, setCurrentWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');
  const [currentBodyFat, setCurrentBodyFat] = useState('');
  const [targetBodyFat, setTargetBodyFat] = useState('');
  const [pace, setPace] = useState<Pace>('moderate');
  const [plan, setPlan] = useState<GoalPlan | null>(null);
  const [tdee, setTdee] = useState(0);
  const [showPlanModal, setShowPlanModal] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const stored = await AsyncStorage.getItem('userProfile');
      if (stored) {
        const profile = JSON.parse(stored);
        setCurrentWeight(profile.weightKg?.toString() || '');
        setTdee(profile.results?.tdee || 0);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const calculatePlan = () => {
    const current = parseFloat(currentWeight);
    const target = parseFloat(targetWeight);
    const currentBF = parseFloat(currentBodyFat);
    const targetBF = parseFloat(targetBodyFat);

    if (!current || !target) {
      Alert.alert('Error', 'Please enter current and target weight');
      return;
    }

    if (!tdee) {
      Alert.alert('Error', 'Please calculate your TDEE in the Calculator tab first');
      return;
    }

    const weightDiff = Math.abs(target - current);
    let weeklyChange = 0;
    let dailyCalories = tdee;
    
    if (goalType === 'cut') {
      const config = PACE_CONFIG.cut[pace];
      weeklyChange = -config.weeklyLoss;
      dailyCalories = tdee - config.calDeficit;
    } else if (goalType === 'bulk') {
      const config = PACE_CONFIG.bulk[pace];
      weeklyChange = config.weeklyGain;
      dailyCalories = tdee + config.calSurplus;
    } else if (goalType === 'leanBulk') {
      const config = PACE_CONFIG.leanBulk[pace];
      weeklyChange = config.weeklyGain;
      dailyCalories = tdee + config.calSurplus;
    }

    const estimatedWeeks = Math.ceil(weightDiff / Math.abs(weeklyChange));

    const newPlan: GoalPlan = {
      goalType,
      currentWeight: current,
      targetWeight: target,
      currentBodyFat: currentBF || undefined,
      targetBodyFat: targetBF || undefined,
      pace,
      startDate: new Date().toISOString(),
      estimatedWeeks,
      weeklyChange,
      dailyCalories: Math.round(dailyCalories),
    };

    setPlan(newPlan);
    setShowPlanModal(true);
    savePlan(newPlan);
  };

  const savePlan = async (planToSave: GoalPlan) => {
    try {
      await AsyncStorage.setItem('goalPlan', JSON.stringify(planToSave));
    } catch (error) {
      console.error('Error saving plan:', error);
    }
  };

  const getMilestones = () => {
    if (!plan) return [];
    
    const milestones = [];
    const totalWeeks = plan.estimatedWeeks;
    const checkpoints = [0.25, 0.5, 0.75, 1.0];
    
    for (const checkpoint of checkpoints) {
      const week = Math.round(totalWeeks * checkpoint);
      const weightChange = plan.weeklyChange * week;
      const weight = plan.currentWeight + weightChange;
      
      milestones.push({
        week,
        weight: Math.round(weight * 10) / 10,
        percentage: checkpoint * 100,
      });
    }
    
    return milestones;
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
            <View>
              <Text style={styles.title}>Goal Planner</Text>
              <Text style={styles.subtitle}>Create your optimal fitness plan</Text>
            </View>
          </View>

          {/* Goal Type Selection */}
          <View style={styles.section}>
            <View style={styles.labelRow}>
              <Ionicons name="flag-outline" size={18} color="#4CAF50" />
              <Text style={styles.label}>Select Your Goal</Text>
            </View>
            
            <View style={styles.goalTypeContainer}>
              <TouchableOpacity
                style={[
                  styles.goalTypeButton,
                  goalType === 'cut' && styles.goalTypeButtonActive,
                ]}
                onPress={() => setGoalType('cut')}
              >
                <Ionicons 
                  name="arrow-down-circle" 
                  size={24} 
                  color={goalType === 'cut' ? '#e74c3c' : '#666'} 
                />
                <Text
                  style={[
                    styles.goalTypeText,
                    goalType === 'cut' && styles.goalTypeTextActive,
                  ]}
                >
                  Cut (Lose)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.goalTypeButton,
                  goalType === 'maintain' && styles.goalTypeButtonActive,
                ]}
                onPress={() => setGoalType('maintain')}
              >
                <Ionicons 
                  name="pause-circle" 
                  size={24} 
                  color={goalType === 'maintain' ? '#3498db' : '#666'} 
                />
                <Text
                  style={[
                    styles.goalTypeText,
                    goalType === 'maintain' && styles.goalTypeTextActive,
                  ]}
                >
                  Maintain
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.goalTypeButton,
                  goalType === 'leanBulk' && styles.goalTypeButtonActive,
                ]}
                onPress={() => setGoalType('leanBulk')}
              >
                <Ionicons 
                  name="trending-up" 
                  size={24} 
                  color={goalType === 'leanBulk' ? '#9b59b6' : '#666'} 
                />
                <Text
                  style={[
                    styles.goalTypeText,
                    goalType === 'leanBulk' && styles.goalTypeTextActive,
                  ]}
                >
                  Lean Bulk
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.goalTypeButton,
                  goalType === 'bulk' && styles.goalTypeButtonActive,
                ]}
                onPress={() => setGoalType('bulk')}
              >
                <Ionicons 
                  name="arrow-up-circle" 
                  size={24} 
                  color={goalType === 'bulk' ? '#4CAF50' : '#666'} 
                />
                <Text
                  style={[
                    styles.goalTypeText,
                    goalType === 'bulk' && styles.goalTypeTextActive,
                  ]}
                >
                  Bulk
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {goalType !== 'maintain' && (
            <>
              {/* Weight Inputs */}
              <View style={styles.section}>
                <View style={styles.labelRow}>
                  <Ionicons name="scale-outline" size={18} color="#4CAF50" />
                  <Text style={styles.label}>Weight Goals (kg)</Text>
                </View>

                <View style={styles.inputRow}>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputLabel}>Current Weight</Text>
                    <TextInput
                      style={styles.input}
                      value={currentWeight}
                      onChangeText={setCurrentWeight}
                      keyboardType="decimal-pad"
                      placeholder="70"
                      placeholderTextColor="#666"
                    />
                  </View>

                  <Ionicons name="arrow-forward" size={20} color="#4CAF50" />

                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputLabel}>Target Weight</Text>
                    <TextInput
                      style={styles.input}
                      value={targetWeight}
                      onChangeText={setTargetWeight}
                      keyboardType="decimal-pad"
                      placeholder={goalType === 'cut' ? '65' : '75'}
                      placeholderTextColor="#666"
                    />
                  </View>
                </View>
              </View>

              {/* Body Fat % (Optional) */}
              <View style={styles.section}>
                <View style={styles.labelRow}>
                  <Ionicons name="body-outline" size={18} color="#4CAF50" />
                  <Text style={styles.label}>Body Fat % (Optional)</Text>
                </View>
                <Text style={styles.fieldDescription}>
                  Track body composition changes alongside weight
                </Text>

                <View style={styles.inputRow}>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputLabel}>Current BF%</Text>
                    <TextInput
                      style={styles.input}
                      value={currentBodyFat}
                      onChangeText={setCurrentBodyFat}
                      keyboardType="decimal-pad"
                      placeholder="20"
                      placeholderTextColor="#666"
                    />
                  </View>

                  <Ionicons name="arrow-forward" size={20} color="#4CAF50" />

                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputLabel}>Target BF%</Text>
                    <TextInput
                      style={styles.input}
                      value={targetBodyFat}
                      onChangeText={setTargetBodyFat}
                      keyboardType="decimal-pad"
                      placeholder={goalType === 'cut' ? '15' : '18'}
                      placeholderTextColor="#666"
                    />
                  </View>
                </View>
              </View>

              {/* Pace Selection */}
              <View style={styles.section}>
                <View style={styles.labelRow}>
                  <Ionicons name="speedometer-outline" size={18} color="#4CAF50" />
                  <Text style={styles.label}>Choose Your Pace</Text>
                </View>

                {Object.entries(PACE_CONFIG[goalType === 'maintain' ? 'cut' : goalType]).map(
                  ([paceKey, config]) => (
                    <TouchableOpacity
                      key={paceKey}
                      style={[
                        styles.paceButton,
                        pace === paceKey && styles.paceButtonActive,
                      ]}
                      onPress={() => setPace(paceKey as Pace)}
                    >
                      <View style={styles.paceContent}>
                        <View style={styles.paceHeader}>
                          <Text
                            style={[
                              styles.paceTitle,
                              pace === paceKey && styles.paceTextActive,
                            ]}
                          >
                            {paceKey.charAt(0).toUpperCase() + paceKey.slice(1)}
                          </Text>
                          <Text style={styles.paceRate}>
                            {goalType === 'cut'
                              ? `${(config as any).weeklyLoss} kg/week`
                              : `${(config as any).weeklyGain} kg/week`}
                          </Text>
                        </View>
                        <Text style={styles.paceDescription}>
                          {config.description}
                        </Text>
                        <Text style={styles.paceCalories}>
                          {goalType === 'cut'
                            ? `-${(config as any).calDeficit} cal/day`
                            : `+${(config as any).calSurplus} cal/day`}
                        </Text>
                      </View>
                      {pace === paceKey && (
                        <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                      )}
                    </TouchableOpacity>
                  )
                )}
              </View>

              {/* Calculate Button */}
              <TouchableOpacity style={styles.calculateButton} onPress={calculatePlan}>
                <Ionicons name="calculator" size={20} color="#fff" />
                <Text style={styles.calculateButtonText}>Generate Plan</Text>
              </TouchableOpacity>
            </>
          )}

          {goalType === 'maintain' && (
            <View style={styles.maintainMessage}>
              <Ionicons name="information-circle" size={48} color="#3498db" />
              <Text style={styles.maintainTitle}>Maintenance Mode</Text>
              <Text style={styles.maintainText}>
                No planning needed for maintenance. Simply eat at your TDEE to maintain
                your current weight. Use the Calculator tab to find your maintenance calories.
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Plan Results Modal */}
      <Modal
        visible={showPlanModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPlanModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              <View style={styles.modalHeader}>
                <Ionicons name="trophy" size={32} color="#4CAF50" />
                <Text style={styles.modalTitle}>Your Optimal Plan</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setShowPlanModal(false)}
                >
                  <Ionicons name="close" size={28} color="#fff" />
                </TouchableOpacity>
              </View>

              {plan && (
                <>
                  <View style={styles.planSummary}>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Goal:</Text>
                      <Text style={styles.summaryValue}>
                        {plan.goalType === 'cut'
                          ? 'Lose Weight'
                          : plan.goalType === 'leanBulk'
                          ? 'Lean Bulk'
                          : 'Bulk (Gain)'}
                      </Text>
                    </View>

                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Target Weight:</Text>
                      <Text style={styles.summaryValue}>
                        {plan.currentWeight} kg → {plan.targetWeight} kg
                      </Text>
                    </View>

                    {plan.targetBodyFat && (
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Body Fat Target:</Text>
                        <Text style={styles.summaryValue}>
                          {plan.currentBodyFat}% → {plan.targetBodyFat}%
                        </Text>
                      </View>
                    )}

                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Estimated Timeline:</Text>
                      <Text style={styles.summaryValue}>
                        {plan.estimatedWeeks} weeks
                        {plan.estimatedWeeks >= 4 &&
                          ` (~${Math.round(plan.estimatedWeeks / 4)} months)`}
                      </Text>
                    </View>

                    <View style={styles.calorieCard}>
                      <Text style={styles.calorieLabel}>Daily Calorie Target</Text>
                      <Text style={styles.calorieValue}>{plan.dailyCalories}</Text>
                      <Text style={styles.calorieUnit}>calories/day</Text>
                    </View>
                  </View>

                  <View style={styles.milestonesSection}>
                    <Text style={styles.milestonesTitle}>Progress Milestones</Text>
                    {getMilestones().map((milestone, index) => (
                      <View key={index} style={styles.milestoneItem}>
                        <View style={styles.milestoneIcon}>
                          <Ionicons name="flag" size={16} color="#4CAF50" />
                        </View>
                        <View style={styles.milestoneContent}>
                          <Text style={styles.milestoneWeek}>Week {milestone.week}</Text>
                          <Text style={styles.milestoneWeight}>
                            {milestone.weight} kg ({milestone.percentage}%)
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>

                  <View style={styles.tipsSection}>
                    <Text style={styles.tipsTitle}>Success Tips</Text>
                    <View style={styles.tip}>
                      <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                      <Text style={styles.tipText}>
                        Weigh yourself daily in the morning after bathroom
                      </Text>
                    </View>
                    <View style={styles.tip}>
                      <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                      <Text style={styles.tipText}>
                        Track your weight in the Tracker tab
                      </Text>
                    </View>
                    <View style={styles.tip}>
                      <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                      <Text style={styles.tipText}>
                        Adjust calories if you're not seeing expected progress after 2 weeks
                      </Text>
                    </View>
                    <View style={styles.tip}>
                      <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                      <Text style={styles.tipText}>
                        {plan.goalType === 'cut'
                          ? 'Prioritize protein (1.6-2.2g per kg) to preserve muscle'
                          : 'Get 0.8-1g protein per kg for optimal muscle growth'}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.startButton}
                    onPress={() => {
                      setShowPlanModal(false);
                      Alert.alert(
                        'Plan Saved!',
                        'Your plan has been saved. Start tracking your progress in the Tracker tab.'
                      );
                    }}
                  >
                    <Text style={styles.startButtonText}>Start Your Journey</Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    marginBottom: 24,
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
  section: {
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
    marginBottom: 12,
  },
  goalTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  goalTypeButton: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#1a1a1a',
    borderWidth: 2,
    borderColor: '#333',
  },
  goalTypeButtonActive: {
    borderColor: '#4CAF50',
    backgroundColor: '#1a2a1a',
  },
  goalTypeText: {
    fontSize: 14,
    color: '#888',
    fontWeight: '600',
  },
  goalTypeTextActive: {
    color: '#fff',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 6,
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
  paceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#1a1a1a',
    borderWidth: 2,
    borderColor: '#333',
    marginBottom: 12,
  },
  paceButtonActive: {
    borderColor: '#4CAF50',
    backgroundColor: '#1a2a1a',
  },
  paceContent: {
    flex: 1,
  },
  paceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  paceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#888',
  },
  paceTextActive: {
    color: '#fff',
  },
  paceRate: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  paceDescription: {
    fontSize: 13,
    color: '#888',
    marginBottom: 4,
  },
  paceCalories: {
    fontSize: 12,
    color: '#666',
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
  maintainMessage: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  maintainTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3498db',
    marginTop: 16,
    marginBottom: 12,
  },
  maintainText: {
    fontSize: 15,
    color: '#aaa',
    textAlign: 'center',
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    padding: 24,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
    position: 'relative',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
  },
  closeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
  planSummary: {
    backgroundColor: '#0c0c0c',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#888',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  calorieCard: {
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 2,
    borderTopColor: '#4CAF50',
  },
  calorieLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 8,
  },
  calorieValue: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4,
  },
  calorieUnit: {
    fontSize: 13,
    color: '#666',
  },
  milestonesSection: {
    marginBottom: 20,
  },
  milestonesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#0c0c0c',
    borderRadius: 8,
    marginBottom: 8,
  },
  milestoneIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1a2a1a',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  milestoneContent: {
    flex: 1,
  },
  milestoneWeek: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  milestoneWeight: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  tipsSection: {
    marginBottom: 20,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 10,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: '#aaa',
    lineHeight: 18,
  },
  startButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
});
