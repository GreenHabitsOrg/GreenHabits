import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, Alert } from 'react-native';
import * as Location from 'expo-location';
import { Pedometer } from 'expo-sensors';
import TaskInfoModal from './TaskInfoModal';
import { auth } from '../../../firebase_config/firebase';
import { statsService } from '../../../api/Stats/statsService';
import { userService } from '../../../api/User/userService';
import { motionValidationService } from '../../../api/Tasks/motionValidationService';

const LOCATION_UPDATE_MS = 5000;
const LOCATION_UPDATE_METERS = 5;
const PERMISSION_RECHECK_MS = 60000;
const MIN_ROUTE_POINTS = 2;
const FALLBACK_COMPANY_ID = 'greenhabits';

export default function TaskCard({ category, title, description, points, emoji, taskId, co2, study, onTaskCompleted }) {
  const [showInfo, setShowInfo] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [validating, setValidating] = useState(false);
  const [stepCount, setStepCount] = useState(0);
  const [collectedPoints, setCollectedPoints] = useState(0);

  const locationSubscriptionRef = useRef(null);
  const pedometerSubscriptionRef = useRef(null);
  const permissionIntervalRef = useRef(null);
  const routePointsRef = useRef([]);
  const mockDetectedRef = useRef(false);

  useEffect(() => {
    return () => {
      cleanupTracking();
    };
  }, []);

  const cleanupTracking = () => {
    if (locationSubscriptionRef.current) {
      locationSubscriptionRef.current.remove();
      locationSubscriptionRef.current = null;
    }

    if (pedometerSubscriptionRef.current) {
      pedometerSubscriptionRef.current.remove();
      pedometerSubscriptionRef.current = null;
    }

    if (permissionIntervalRef.current) {
      clearInterval(permissionIntervalRef.current);
      permissionIntervalRef.current = null;
    }
  };

  const splitRouteInArrays = (routePoints) => {
    const middle = Math.ceil(routePoints.length / 2);
    const startArray = routePoints.slice(0, middle);
    const stopArray = routePoints.slice(middle);

    if (stopArray.length === 0 && routePoints.length > 0) {
      stopArray.push(routePoints[routePoints.length - 1]);
    }

    return { startArray, stopArray };
  };

  const checkMidTaskPermissions = async () => {
    const locationPermission = await Location.getForegroundPermissionsAsync();
    const pedometerAvailable = await Pedometer.isAvailableAsync();

    if (locationPermission.status !== 'granted' || !pedometerAvailable) {
      cleanupTracking();
      setIsTracking(false);
      Alert.alert('Tracking Stopped', 'Permissions were revoked during tracking. Start again to continue.');
      return false;
    }

    return true;
  };

  const startTracking = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Error', 'You must be logged in to validate tasks');
      return;
    }

    try {
      const locationPermission = await Location.requestForegroundPermissionsAsync();
      if (locationPermission.status !== 'granted') {
        Alert.alert('Permission Required', 'Location permission is required for motion validation.');
        return;
      }

      const pedometerAvailable = await Pedometer.isAvailableAsync();
      if (!pedometerAvailable) {
        Alert.alert('Not Available', 'Pedometer is not available on this device.');
        return;
      }

      if (typeof Pedometer.requestPermissionsAsync === 'function') {
        const pedometerPermission = await Pedometer.requestPermissionsAsync();
        if (pedometerPermission.status !== 'granted') {
          Alert.alert('Permission Required', 'Motion permission is required for step tracking.');
          return;
        }
      }

      routePointsRef.current = [];
      mockDetectedRef.current = false;
      setCollectedPoints(0);
      setStepCount(0);

      locationSubscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: LOCATION_UPDATE_MS,
          distanceInterval: LOCATION_UPDATE_METERS,
        },
        (location) => {
          const point = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            timestamp: location.timestamp || Date.now(),
          };

          routePointsRef.current = [...routePointsRef.current, point];
          setCollectedPoints(routePointsRef.current.length);

          if (location.mocked === true) {
            mockDetectedRef.current = true;
          }
        }
      );

      pedometerSubscriptionRef.current = Pedometer.watchStepCount((result) => {
        setStepCount(result.steps || 0);
      });

      permissionIntervalRef.current = setInterval(() => {
        checkMidTaskPermissions();
      }, PERMISSION_RECHECK_MS);

      setIsTracking(true);
    } catch (error) {
      console.error('Error starting motion tracking:', error);
      cleanupTracking();
      Alert.alert('Error', 'Unable to start motion tracking. Please try again.');
    }
  };

  const stopTrackingAndValidate = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Error', 'You must be logged in to validate tasks');
      return;
    }

    cleanupTracking();
    setIsTracking(false);

    const routePoints = routePointsRef.current;
    if (routePoints.length < MIN_ROUTE_POINTS) {
      Alert.alert('Not enough data', 'Move a bit more before stopping so we can validate the trip.');
      return;
    }

    const { startArray, stopArray } = splitRouteInArrays(routePoints);

    setValidating(true);
    try {
      const userProfile = await userService.getUserProfile(user.uid);
      const companyId = userProfile?.businessId || FALLBACK_COMPANY_ID;

      const submitResult = await motionValidationService.submitValidation({
        userId: user.uid,
        companyId,
        taskId,
        startArray,
        stopArray,
        stepCount,
        isMocked: mockDetectedRef.current,
      });

      if (submitResult.queued) {
        Alert.alert('Queued Offline', 'No connection. Your validation request was saved and will retry automatically.');
        return;
      }

      let validationResult = submitResult;
      if (submitResult.jobId) {
        validationResult = await motionValidationService.awaitValidationJob(submitResult.jobId);
      }

      if (validationResult.status !== 'validated') {
        Alert.alert('Validation Failed', validationResult.reason || 'Trip was not validated.');
        return;
      }

      await statsService.logTaskCompletion(user.uid, taskId);

      const earnedPoints = validationResult.points || points || 0;
      const savedCo2 = validationResult.co2_saved || co2 || 0;

      Alert.alert(
        'Success! 🎉',
        `Task validated!\n+${earnedPoints} points earned\n${savedCo2 ? `${savedCo2} kg CO₂ saved` : ''}`,
        [{ text: 'OK' }]
      );

      if (onTaskCompleted) {
        onTaskCompleted();
      }
    } catch (error) {
      console.error('Error in motion validation flow:', error);
      Alert.alert(
        'Error',
        'Failed to validate motion task. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setValidating(false);
      routePointsRef.current = [];
      mockDetectedRef.current = false;
      setCollectedPoints(0);
      setStepCount(0);
    }
  };

  const handleActionPress = async () => {
    if (validating) {
      return;
    }

    if (isTracking) {
      await stopTrackingAndValidate();
      return;
    }

    await startTracking();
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
            {isTracking && (
              <Text style={styles.trackingMetaText}>📍 {collectedPoints} gps • 👣 {stepCount} steps</Text>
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
              style={[
                styles.validateButton,
                isTracking && styles.stopButton,
                validating && styles.validatingButton,
              ]}
              onPress={handleActionPress}
              disabled={validating}
            >
              {validating ? (
                <ActivityIndicator size="small" color="#F5EFE6" />
              ) : (
                <Text style={styles.validateText}>{isTracking ? 'Stop & Validate' : 'Start Walk'}</Text>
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
  trackingMetaText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5c7a65',
    marginTop: 6,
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
  stopButton: {
    backgroundColor: '#B39283',
    shadowColor: '#B39283',
  },
});
