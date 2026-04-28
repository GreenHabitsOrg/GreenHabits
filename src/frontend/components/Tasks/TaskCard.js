import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, Alert, Modal } from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Pedometer } from 'expo-sensors';
import TaskInfoModal from './TaskInfoModal';
import { auth } from '../../../firebase_config/firebase';
import { statsService } from '../../../api/Stats/statsService';
import { userService } from '../../../api/User/userService';
import { motionValidationService } from '../../../api/Tasks/motionValidationService';
import { visualValidationService } from '../../../api/VisualValidation/visualValidationService';
import styles from './Styles/TaskCardStyles';

const LOCATION_UPDATE_MS = 5000;
const LOCATION_UPDATE_METERS = 5;
const PERMISSION_RECHECK_MS = 60000;
const MIN_ROUTE_POINTS = 2;
const FALLBACK_COMPANY_ID = 'greenhabits';
const MOTION_LISTENER_TIMEOUT_MS = 120000;

export default function TaskCard({ category, title, description, points, emoji, taskId, co2, study, taskType, onTaskCompleted }) {
  const [showInfo, setShowInfo] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validationStatus, setValidationStatus] = useState('idle');
  const [validationMessage, setValidationMessage] = useState('');
  const [validationError, setValidationError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successResult, setSuccessResult] = useState(null);
  const [stepCount, setStepCount] = useState(0);
  const [collectedPoints, setCollectedPoints] = useState(0);

  const locationSubscriptionRef = useRef(null);
  const pedometerSubscriptionRef = useRef(null);
  const permissionIntervalRef = useRef(null);
  const validationUnsubscribeRef = useRef(null);
  const activeJobIdRef = useRef(null);
  const completionLoggedRef = useRef(false);
  const routePointsRef = useRef([]);
  const mockDetectedRef = useRef(false);

  const normalizedTaskType = typeof taskType === 'string' ? taskType.trim().toLowerCase() : '';
  const isMotionTask = normalizedTaskType === 'motion';
  const isVisionTask = normalizedTaskType === 'vision';

  useEffect(() => {
    return () => {
      cleanupTracking();
      cleanupValidationListener();
    };
  }, []);

  const clearCollectedMotionData = () => {
    routePointsRef.current = [];
    mockDetectedRef.current = false;
    setCollectedPoints(0);
    setStepCount(0);
  };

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

  const cleanupValidationListener = () => {
    if (typeof validationUnsubscribeRef.current === 'function') {
      validationUnsubscribeRef.current();
    }
    validationUnsubscribeRef.current = null;
    activeJobIdRef.current = null;
  };

  const showValidationFailure = (message) => {
    const safeMessage = message || 'Trip was not validated.';
    setValidationError(safeMessage);
    setValidationMessage(safeMessage);
    Alert.alert('Validation Failed', safeMessage);
  };

  const openSuccessModal = (result) => {
    setSuccessResult(result);
    setShowSuccessModal(true);
  };

  const getStatusMessage = (status) => {
    if (status === 'submitting' || status === 'pending') {
      return 'Sending data...';
    }

    if (status === 'validating') {
      return 'Analyzing your walk...';
    }

    if (status === 'queued') {
      return 'Saved offline. We will retry automatically when you are back online.';
    }

    return '';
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

  const isPermissionGranted = (permissionResult) => {
    return permissionResult?.granted === true || permissionResult?.status === 'granted';
  };

  const hasPedometerPermission = async () => {
    if (typeof Pedometer.getPermissionsAsync !== 'function') {
      return true;
    }

    const currentPermission = await Pedometer.getPermissionsAsync();
    return isPermissionGranted(currentPermission);
  };

  const ensurePedometerPermission = async () => {
    if (typeof Pedometer.requestPermissionsAsync !== 'function') {
      return true;
    }

    if (typeof Pedometer.getPermissionsAsync === 'function') {
      const currentPermission = await Pedometer.getPermissionsAsync();
      if (isPermissionGranted(currentPermission)) {
        return true;
      }

      if (currentPermission?.canAskAgain === false) {
        return false;
      }
    }

    const requestedPermission = await Pedometer.requestPermissionsAsync();
    return isPermissionGranted(requestedPermission);
  };

  const checkMidTaskPermissions = async () => {
    const locationPermission = await Location.getForegroundPermissionsAsync();
    const pedometerAvailable = await Pedometer.isAvailableAsync();
    const pedometerPermissionGranted = await hasPedometerPermission();

    if (!isPermissionGranted(locationPermission) || !pedometerAvailable || !pedometerPermissionGranted) {
      cleanupTracking();
      setIsTracking(false);
      setValidationStatus('idle');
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
      if (!isPermissionGranted(locationPermission)) {
        Alert.alert('Permission Required', 'Location permission is required for motion validation.');
        return;
      }

      const pedometerAvailable = await Pedometer.isAvailableAsync();
      if (!pedometerAvailable) {
        Alert.alert('Not Available', 'Pedometer is not available on this device.');
        return;
      }

      const pedometerPermissionGranted = await ensurePedometerPermission();
      if (!pedometerPermissionGranted) {
        Alert.alert('Permission Required', 'Motion permission is required for step tracking.');
        return;
      }

      routePointsRef.current = [];
      mockDetectedRef.current = false;
      setCollectedPoints(0);
      setStepCount(0);
      setValidationError('');
      setValidationMessage('');
      setValidationStatus('tracking');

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

  const completeNonMotionTask = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Error', 'You must be logged in to complete tasks');
      return;
    }

    setValidating(true);
    setValidationStatus('submitting');
    setValidationMessage('Completing task...');
    setValidationError('');

    try {
      await statsService.logTaskCompletion(user.uid, taskId);

      if (onTaskCompleted) {
        onTaskCompleted();
      }

      setValidationStatus('validated');
      setValidationMessage('');
      openSuccessModal({
        isMotion: false,
        earnedPoints: points || 0,
        savedCo2Kg: co2 || 0,
        distanceKm: null,
      });
    } catch (error) {
      console.error('Error completing non-motion task:', error);
      setValidationStatus('error');
      showValidationFailure('Failed to complete task. Please try again.');
    } finally {
      setValidating(false);
    }
  };

  const formatConfidencePercent = (confidence) => {
    if (typeof confidence !== 'number' || !Number.isFinite(confidence)) {
      return null;
    }
    return `${Math.round(Math.max(0, Math.min(1, confidence)) * 100)}%`;
  };

  const validateVisionTask = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Error', 'You must be logged in to validate tasks');
      return;
    }

    const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
    if (!isPermissionGranted(cameraPermission)) {
      Alert.alert('Permission Required', 'Camera permission is required to validate this task.');
      return;
    }

    let captureResult;
    try {
      captureResult = await ImagePicker.launchCameraAsync({
        base64: true,
        quality: 0.7,
        allowsEditing: false,
        exif: false,
      });
    } catch (error) {
      console.error('Error launching camera for vision task:', error);
      Alert.alert('Error', 'Could not open the camera. Please try again.');
      return;
    }

    if (captureResult?.canceled) {
      return;
    }

    const asset = captureResult?.assets?.[0];
    if (!asset?.base64) {
      Alert.alert('Error', 'Could not read the captured photo. Please try again.');
      return;
    }

    const mediaType = asset.mimeType || 'image/jpeg';

    setValidating(true);
    setValidationStatus('validating');
    setValidationMessage('Analyzing your photo...');
    setValidationError('');

    try {
      const verdict = await visualValidationService.validateImage(
        asset.base64,
        description || title || '',
        { mediaType }
      );

      const confidencePercent = formatConfidencePercent(verdict.confidence);

      if (verdict.decision === 'approved') {
        try {
          await statsService.logTaskCompletion(user.uid, taskId);
          if (onTaskCompleted) {
            onTaskCompleted();
          }
        } catch (error) {
          console.error('Error logging vision task completion:', error);
        }

        setValidationStatus('validated');
        setValidationMessage('');
        openSuccessModal({
          isMotion: false,
          earnedPoints: points || 0,
          savedCo2Kg: co2 || 0,
          distanceKm: null,
          verdictReasoning: verdict.reasoning,
          verdictConfidence: confidencePercent,
        });
        return;
      }

      const reasoningSuffix = confidencePercent
        ? `\n\n(${confidencePercent} încredere)`
        : '';

      if (verdict.decision === 'rejected') {
        setValidationStatus('rejected');
        showValidationFailure(`${verdict.reasoning}${reasoningSuffix}`);
        return;
      }

      setValidationStatus('error');
      setValidationMessage('');
      Alert.alert(
        'Verdict incert',
        `${verdict.reasoning}${reasoningSuffix}`
      );
    } catch (error) {
      console.error('Error in vision validation flow:', error);
      setValidationStatus('error');
      showValidationFailure(
        error?.userMessage || error?.message || 'Failed to validate photo. Please try again.'
      );
    } finally {
      setValidating(false);
    }
  };

  const startValidationListener = (jobId, userId) => {
    cleanupValidationListener();
    activeJobIdRef.current = jobId;

    validationUnsubscribeRef.current = motionValidationService.subscribeToValidationJob(
      jobId,
      async (update) => {
        const status = update.status;

        if (status === 'pending' || status === 'validating') {
          setValidationStatus(status);
          setValidationMessage(getStatusMessage(status));
          return;
        }

        cleanupValidationListener();
        setValidating(false);

        if (status === 'validated') {
          setValidationStatus('validated');
          setValidationMessage('');
          setValidationError('');

          const earnedPoints = update.pointsEarned || points || 0;
          const savedCo2Kg = update.co2SavedKg || co2 || 0;
          const distanceKm = typeof update.distanceKm === 'number' ? update.distanceKm : null;

          if (!completionLoggedRef.current) {
            completionLoggedRef.current = true;
            try {
              await statsService.logTaskCompletion(userId, taskId);
              if (onTaskCompleted) {
                onTaskCompleted();
              }
            } catch (error) {
              console.error('Error logging validated motion task completion:', error);
            }
          }

          openSuccessModal({
            isMotion: true,
            earnedPoints,
            savedCo2Kg,
            distanceKm,
          });
          clearCollectedMotionData();
          return;
        }

        if (status === 'rejected') {
          setValidationStatus('rejected');
          showValidationFailure(update.rejectionReason || 'Trip was not validated.');
          clearCollectedMotionData();
          return;
        }

        setValidationStatus('error');
        showValidationFailure(update.errorMessageSafe || 'Validation failed. Please try again.');
        clearCollectedMotionData();
      },
      { timeoutMs: MOTION_LISTENER_TIMEOUT_MS }
    );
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
    setValidationStatus('submitting');
    setValidationMessage(getStatusMessage('submitting'));
    setValidationError('');
    completionLoggedRef.current = false;

    try {
      const userProfile = await userService.getUserProfile(user.uid);
      const companyId = userProfile?.businessId || FALLBACK_COMPANY_ID;

      const submitResult = await motionValidationService.submitValidation({
        userId: user.uid,
        companyId,
        taskId,
        taskType: 'motion',
        gpsStartArray: startArray,
        gpsStopArray: stopArray,
        stepCount,
        isMocked: mockDetectedRef.current,
      });

      clearCollectedMotionData();

      if (submitResult.queued) {
        setValidating(false);
        setValidationStatus('queued');
        setValidationMessage(getStatusMessage('queued'));
        Alert.alert('Queued Offline', 'No connection. Your validation request was saved and will retry automatically.');
        return;
      }

      if (!submitResult.jobId) {
        throw new Error('Validation request failed: missing jobId.');
      }

      startValidationListener(submitResult.jobId, user.uid);
    } catch (error) {
      console.error('Error in motion validation flow:', error);
      cleanupValidationListener();
      setValidating(false);
      setValidationStatus('error');
      showValidationFailure(error?.userMessage || error?.message || 'Failed to validate motion task. Please try again.');
      clearCollectedMotionData();
    }
  };

  const handleActionPress = async () => {
    if (validating) {
      return;
    }

    if (isVisionTask) {
      await validateVisionTask();
      return;
    }

    if (!isMotionTask) {
      await completeNonMotionTask();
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
            {!!validationMessage && (
              <Text
                style={[
                  styles.validationStatusText,
                  (validationStatus === 'error' || validationStatus === 'rejected') && styles.validationStatusTextError,
                ]}
              >
                {validationMessage}
              </Text>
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
                <Text style={styles.validateText}>
                  {isMotionTask
                    ? (isTracking ? 'Stop & Validate' : 'Start Walk')
                    : isVisionTask
                      ? 'Take Photo'
                      : 'Complete'}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>

      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.successModalOverlay}>
          <View style={styles.successModalCard}>
            <Text style={styles.successTitle}>
              {successResult?.isMotion ? 'Walk Validated' : 'Task Completed'}
            </Text>
            <Text style={styles.successPrimaryValue}>+{successResult?.earnedPoints || 0} points</Text>
            {!!successResult?.savedCo2Kg && (
              <Text style={styles.successSecondaryValue}>{successResult.savedCo2Kg} kg CO₂ saved</Text>
            )}
            {typeof successResult?.distanceKm === 'number' && (
              <Text style={styles.successSecondaryValue}>Distance: {successResult.distanceKm.toFixed(2)} km</Text>
            )}
            {!!successResult?.verdictReasoning && (
              <Text style={styles.successSecondaryValue}>{successResult.verdictReasoning}</Text>
            )}
            {!!successResult?.verdictConfidence && (
              <Text style={styles.successSecondaryValue}>{successResult.verdictConfidence} încredere</Text>
            )}
            <Pressable style={styles.successActionButton} onPress={() => setShowSuccessModal(false)}>
              <Text style={styles.successActionText}>Awesome</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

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
