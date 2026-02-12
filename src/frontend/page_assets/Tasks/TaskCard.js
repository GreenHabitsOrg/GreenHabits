import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, Alert } from 'react-native';
import TaskInfoModal from './TaskInfoModal';
import { auth } from '../../../firebase_config/firebase';
import { statsService } from '../../../api/Stats/statsService';
import { userService } from '../../../api/User/userService';

export default function TaskCard({ category, title, description, points, emoji, taskId, co2, onTaskCompleted }) {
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
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={styles.category}>{category} </Text>
            <Text style={styles.title}>{title}</Text>
          </View>
          <View style={styles.badgeContainer}>
            <Text style={styles.points}>X {emoji}</Text>
          </View>
        </View>
        
        <Text style={styles.description}>{description}</Text>
        
        <View style={styles.footer}>
          <Pressable 
            style={styles.infoButton}
            onPress={() => setShowInfo(true)}
          >
            <Text style={styles.infoText}>?</Text>
          </Pressable>
          
          <Pressable 
            style={[styles.validateButton, validating && styles.validatingButton]}
            onPress={handleValidate}
            disabled={validating}
          >
            {validating ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.validateText}>Validate</Text>
            )}
          </Pressable>
        </View>
      </View>

      <TaskInfoModal 
        visible={showInfo}
        onClose={() => setShowInfo(false)}
        title={title}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#C5D9D0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    flexWrap: 'wrap',
  },
  category: {
    fontSize: 14,
    fontWeight: '700',
    color: '#255938',
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  points: {
    fontSize: 14,
    fontWeight: '600',
    color: '#255938',
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: '#255938',
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    color: '#255938',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  validateButton: {
    backgroundColor: '#255938',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  validateText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  validatingButton: {
    opacity: 0.6,
  },
  infoButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#255938',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
