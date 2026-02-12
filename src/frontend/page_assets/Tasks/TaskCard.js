import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, Alert } from 'react-native';
import TaskInfoModal from './TaskInfoModal';
import { auth } from '../../../firebase_config/firebase';
import { statsService } from '../../../api/Stats/statsService';
import { userService } from '../../../api/User/userService';

export default function TaskCard({ category, title, description, points, emoji, taskId, co2, study, onTaskCompleted }) {
  const [showInfo, setShowInfo] = useState(false);
  const [validating, setValidating] = useState(false);

  const handleValidate = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Error', 'You must be logged in to complete tasks');
      return;
    }

    setValidating(true);
    try {
      // 1. Salvează completarea task-ului în Stats
      await statsService.logTaskCompletion(user.uid, taskId);
      
      // 2. Actualizează punctele și CO2 user-ului în userService
      await userService.updateUserPoints(user.uid, points, co2 || 0);
      
      Alert.alert(
        'Success! 🎉',
        `Task completed!\n+${points} points earned\n${co2 ? `${co2} kg CO₂ saved` : ''}`,
        [{ text: 'OK' }]
      );

      // Callback pentru refresh (opțional)
      if (onTaskCompleted) {
        onTaskCompleted();
      }
    } catch (error) {
      console.error('Error validating task:', error);
      Alert.alert(
        'Error',
        'Failed to validate task. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setValidating(false);
    }
  };

  return (
    <>
      <View style={styles.card}>
        {/* Title + Category on same line */}
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.category}> • {category}</Text>
        </View>
        
        {/* Description */}
        <Pressable onPress={() => setShowInfo(true)}>
          <Text style={styles.description} numberOfLines={2}>{description}</Text>
        </Pressable>

        {/* Footer: Points + Action */}
        <View style={styles.footer}>
          <View style={styles.rewardSection}>
            <Text style={styles.emoji}>{emoji}</Text>
            <Text style={styles.rewardLabel}>REWARD</Text>
            <Text style={styles.pointsText}>
              {points} <Text style={styles.pointsUnit}>pts</Text>
            </Text>
            {co2 && (
              <Text style={styles.co2Text}>🌱 {co2} kg CO₂</Text>
            )}
          </View>

          <View style={styles.actionButtons}>
            <Pressable 
              style={styles.infoButton}
              onPress={() => setShowInfo(true)}
              hitSlop={10}
            >
              <Text style={styles.infoIcon}>ℹ</Text>
            </Pressable>
            
            <Pressable 
              style={[styles.validateButton, validating && styles.validatingButton]}
              onPress={handleValidate}
              disabled={validating}
            >
              {validating ? (
                <ActivityIndicator size="small" color="#F5EFE6" />
              ) : (
                <Text style={styles.validateText}>Complete</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>

      <TaskInfoModal 
        visible={showInfo}
        onClose={() => setShowInfo(false)}
        title={title}
        description={description}
        category={category}
        points={points}
        co2={co2}
        study={study}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(197, 217, 208, 0.4)',
    borderColor: 'rgba(37, 89, 56, 0.2)',
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 14,
    paddingTop: 14,
    marginBottom: 14,
    overflow: 'hidden',
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  emoji: {
    fontSize: 28,
    marginRight: 0,
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#255938',
    lineHeight: 24,
  },
  category: {
    fontSize: 12,
    fontWeight: '600',
    color: '#B39283',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  description: {
    fontSize: 14,
    color: '#5c7a65',
    lineHeight: 20,
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  rewardSection: {
    alignItems: 'flex-start',
  },
  rewardLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#B39283',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
    textAlign: 'left',
  },
  pointsText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#255938',
    marginBottom: 2,
    textAlign: 'left',
  },
  pointsUnit: {
    fontSize: 14,
    fontWeight: '400',
    color: '#5c7a65',
  },
  co2Text: {
    fontSize: 12,
    fontWeight: '600',
    color: '#255938',
    textAlign: 'left',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  infoButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#B39283',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoIcon: {
    fontSize: 18,
    color: '#B39283',
    fontWeight: '900',
  },
  validateButton: {
    backgroundColor: '#255938',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  validateText: {
    color: '#F5EFE6',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  validatingButton: {
    opacity: 0.6,
  },
});
