import React, { useEffect, useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  Animated,
  AppState,
  View,
  Text,
  Pressable,
  ActivityIndicator,
  Image,
  Alert,
  Modal,
  Easing,
} from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Pedometer } from 'expo-sensors';
import TaskInfoModal from './TaskInfoModal';
import { auth } from '../../../firebase_config/firebase';
import { statsService } from '../../../api/Stats/statsService';
import { userService } from '../../../api/User/userService';
import { motionValidationService } from '../../../api/Tasks/motionValidationService';
import { motionTrackingService } from '../../../api/Tasks/motionTrackingService';
import { createRealtimeStepDetector } from '../../../api/Tasks/realtimeStepDetector';
import { getPolishedMessage } from '../../../api/Tasks/motionValidationMessages';
import { visualValidationService } from '../../../api/VisualValidation/visualValidationService';
import {
  calculateDistanceFromStepsMeters,
  calculateDistanceFromStepsKm,
  formatDistanceLabel,
  formatDuration,
} from '../../../api/Tasks/motionMetrics';
import styles from './Styles/TaskCardStyles';

const PERMISSION_RECHECK_MS = 60000;
const TRACKING_SYNC_MS = 4000;
const MIN_ROUTE_POINTS = 2;
const FALLBACK_COMPANY_ID = 'greenhabits';
const MOTION_LISTENER_TIMEOUT_MS = 120000;
const STEP_PERSIST_INTERVAL_MS = 2000;
const STEP_RECONCILE_MS = 5000;
const PEDOMETER_STALE_MS = 5000;
const REALTIME_MAX_STEPS_WITHOUT_PEDOMETER = 12;
const REALTIME_STEP_SAMPLE_RATE_MS = 30;
const REALTIME_STEP_MIN_INTERVAL_MS = 360;
const START_LOADER_SPIN_MS = 1200;
const START_LOADER_PULSE_MS = 1400;
const LOADING_LOGO_SOURCE = require('../../../../assets/icon.png');

const normalizeAwardValue = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value.replace(/,/g, '.'));
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
};

export default function TaskCard({
  category,
  title,
  description,
  points,
  taskId,
  co2,
  study,
  taskType,
  onTaskCompleted,
  showReward = true,
  showPointsInDetails = true,
}) {
  const [showInfo, setShowInfo] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [validating, setValidating] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [validationStatus, setValidationStatus] = useState('idle');
  const [validationMessage, setValidationMessage] = useState('');
  const [validationError, setValidationError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successResult, setSuccessResult] = useState(null);
  const [pedometerStepCount, setPedometerStepCount] = useState(0);
  const [liveStepCount, setLiveStepCount] = useState(0);
  const [collectedPoints, setCollectedPoints] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [trackingStartedAt, setTrackingStartedAt] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const pedometerSubscriptionRef = useRef(null);
  const permissionIntervalRef = useRef(null);
  const trackingSyncIntervalRef = useRef(null);
  const stepReconcileIntervalRef = useRef(null);
  const appStateSubscriptionRef = useRef(null);
  const validationUnsubscribeRef = useRef(null);
  const activeJobIdRef = useRef(null);
  const completionLoggedRef = useRef(false);
  const pedometerBaseRef = useRef(0);
  const pedometerStepRef = useRef(0);
  const pedometerLastUpdateAtRef = useRef(0);
  const pedometerLastObservedRef = useRef(null);
  const liveStepRef = useRef(0);
  const realtimeStepBurstRef = useRef(0);
  const lastPersistAtRef = useRef(0);
  const realtimeStepDetectorRef = useRef(null);
  const routePointsRef = useRef([]);
  const mockDetectedRef = useRef(false);
  const startSpinAnim = useRef(new Animated.Value(0)).current;
  const startPulseAnim = useRef(new Animated.Value(0)).current;

  const normalizedTaskType = typeof taskType === 'string' ? taskType.trim().toLowerCase() : '';
  const isMotionTask = normalizedTaskType === 'motion';
  const isVisionTask = normalizedTaskType === 'vision';
  const isSimpleTask = normalizedTaskType === 'simple';
  const isCompletionLoading =
    !isStarting && ['submitting', 'pending', 'validating'].includes(validationStatus);
  const isLoaderActive = isStarting || isCompletionLoading;

  useEffect(() => {
    return () => {
      cleanupTracking();
      cleanupValidationListener();

      if (appStateSubscriptionRef.current) {
        appStateSubscriptionRef.current.remove();
        appStateSubscriptionRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isLoaderActive) {
      startSpinAnim.stopAnimation();
      startPulseAnim.stopAnimation();
      startSpinAnim.setValue(0);
      startPulseAnim.setValue(0);
      return undefined;
    }

    const spinLoop = Animated.loop(
      Animated.timing(startSpinAnim, {
        toValue: 1,
        duration: START_LOADER_SPIN_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(startPulseAnim, {
          toValue: 1,
          duration: START_LOADER_PULSE_MS / 2,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(startPulseAnim, {
          toValue: 0,
          duration: START_LOADER_PULSE_MS / 2,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );

    spinLoop.start();
    pulseLoop.start();

    return () => {
      spinLoop.stop();
      pulseLoop.stop();
    };
  }, [isLoaderActive, startPulseAnim, startSpinAnim]);

  const clearCollectedMotionData = () => {
    routePointsRef.current = [];
    mockDetectedRef.current = false;
    pedometerBaseRef.current = 0;
    pedometerStepRef.current = 0;
    pedometerLastUpdateAtRef.current = 0;
    pedometerLastObservedRef.current = null;
    liveStepRef.current = 0;
    realtimeStepBurstRef.current = 0;
    lastPersistAtRef.current = 0;
    setCollectedPoints(0);
    setPedometerStepCount(0);
    setLiveStepCount(0);
    setDistanceKm(0);
    setTrackingStartedAt(null);
    setElapsedSeconds(0);
  };

  const cleanupTracking = () => {
    if (pedometerSubscriptionRef.current) {
      pedometerSubscriptionRef.current.remove();
      pedometerSubscriptionRef.current = null;
    }

    if (permissionIntervalRef.current) {
      clearInterval(permissionIntervalRef.current);
      permissionIntervalRef.current = null;
    }

    if (trackingSyncIntervalRef.current) {
      clearInterval(trackingSyncIntervalRef.current);
      trackingSyncIntervalRef.current = null;
    }

    if (stepReconcileIntervalRef.current) {
      clearInterval(stepReconcileIntervalRef.current);
      stepReconcileIntervalRef.current = null;
    }

    if (realtimeStepDetectorRef.current) {
      realtimeStepDetectorRef.current.stop();
      realtimeStepDetectorRef.current = null;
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
    if (status === 'submitting') {
      if (isVisionTask) {
        return 'Analyzing your photo...';
      }
      if (isMotionTask) {
        return 'Submitting your walk...';
      }
      return 'Completing task...';
    }

    if (status === 'pending') {
      if (isVisionTask) {
        return 'Analyzing your photo...';
      }
      if (isMotionTask) {
        return 'Waiting for validation...';
      }
      return 'Completing task...';
    }

    if (status === 'validating') {
      if (isVisionTask) {
        return 'Analyzing your photo...';
      }
      if (isMotionTask) {
        return 'Validating your walk...';
      }
      return 'Finalizing task...';
    }

    if (status === 'queued') {
      return 'Saved offline. We will retry automatically when you are back online.';
    }

    if (status === 'tracking') {
      return 'Tracking in background...';
    }

    if (status === 'starting') {
      return 'Preparing sensors...';
    }

    return '';
  };

  const toRouteTimeline = (routePoints) => {
    return [...routePoints].sort((a, b) => Number(a.timestamp) - Number(b.timestamp));
  };

  const isPermissionGranted = (permissionResult) => {
    return permissionResult?.granted === true || permissionResult?.status === 'granted';
  };

  const isPedometerFresh = () => {
    const lastUpdate = pedometerLastUpdateAtRef.current;
    return Number.isFinite(lastUpdate) && Date.now() - lastUpdate <= PEDOMETER_STALE_MS;
  };

  const persistEffectiveStepCount = (nextSteps, { force = false } = {}) => {
    const now = Date.now();
    if (!force && now - lastPersistAtRef.current < STEP_PERSIST_INTERVAL_MS) {
      return;
    }

    lastPersistAtRef.current = now;
    motionTrackingService.updateStepCount(nextSteps).catch((error) => {
      console.error('Failed to persist step count in tracking session:', error);
    });
  };

  const syncPedometerStepCount = (nextSteps, options = {}) => {
    const parsedSteps = Number(nextSteps);
    const safeSteps = Number.isFinite(parsedSteps) && parsedSteps >= 0 ? Math.floor(parsedSteps) : 0;

    pedometerStepRef.current = safeSteps;
    pedometerLastUpdateAtRef.current = Date.now();
    realtimeStepBurstRef.current = 0;
    setPedometerStepCount(safeSteps);

    const nextLiveSteps = Math.max(liveStepRef.current, safeSteps);
    if (nextLiveSteps !== liveStepRef.current || options.force) {
      liveStepRef.current = nextLiveSteps;
      setLiveStepCount(nextLiveSteps);
    }

    persistEffectiveStepCount(nextLiveSteps, options);
  };

  const incrementLiveStepCount = () => {
    if (isPedometerFresh()) {
      return;
    }

    if (realtimeStepBurstRef.current >= REALTIME_MAX_STEPS_WITHOUT_PEDOMETER) {
      return;
    }

    const nextSteps = liveStepRef.current + 1;
    liveStepRef.current = nextSteps;
    realtimeStepBurstRef.current += 1;
    setLiveStepCount(nextSteps);
    persistEffectiveStepCount(nextSteps);
  };

  const startPermissionMonitor = () => {
    if (permissionIntervalRef.current) {
      clearInterval(permissionIntervalRef.current);
    }

    permissionIntervalRef.current = setInterval(() => {
      checkMidTaskPermissions();
    }, PERMISSION_RECHECK_MS);
  };

  const syncTrackingStateFromStorage = async ({ silent = false, updateTimer = true } = {}) => {
    const activeSession = await motionTrackingService.getActiveSession();

    if (!activeSession) {
      if (!silent) {
        setIsTracking(false);
        if (validationStatus === 'tracking') {
          setValidationStatus('idle');
          setValidationMessage('');
        }
      }
      pedometerStepRef.current = 0;
      pedometerLastUpdateAtRef.current = 0;
      pedometerLastObservedRef.current = null;
      liveStepRef.current = 0;
      realtimeStepBurstRef.current = 0;
      setCollectedPoints(0);
      setPedometerStepCount(0);
      setLiveStepCount(0);
      setDistanceKm(0);
      setTrackingStartedAt(null);
      setElapsedSeconds(0);
      return null;
    }

    if (activeSession.taskId !== taskId) {
      if (!silent && isTracking) {
        setIsTracking(false);
        setValidationStatus('idle');
        setValidationMessage('');
      }
      pedometerStepRef.current = 0;
      pedometerLastUpdateAtRef.current = 0;
      pedometerLastObservedRef.current = null;
      liveStepRef.current = 0;
      realtimeStepBurstRef.current = 0;
      setCollectedPoints(0);
      setPedometerStepCount(0);
      setLiveStepCount(0);
      setDistanceKm(0);
      setTrackingStartedAt(null);
      setElapsedSeconds(0);
      return activeSession;
    }

    const routeTimeline = Array.isArray(activeSession.routeTimeline) ? activeSession.routeTimeline : [];
    const nextStepCount =
      Number.isInteger(activeSession.stepCount) && activeSession.stepCount >= 0
        ? activeSession.stepCount
        : 0;
    const startedAt = Number.isFinite(activeSession.startedAt) ? activeSession.startedAt : Date.now();

    routePointsRef.current = routeTimeline;
    mockDetectedRef.current = activeSession.isMocked === true;
    setCollectedPoints(routeTimeline.length);
    pedometerStepRef.current = nextStepCount;
    liveStepRef.current = Math.max(liveStepRef.current, nextStepCount);
    setPedometerStepCount(nextStepCount);
    setLiveStepCount(liveStepRef.current);
    if (updateTimer) {
      setTrackingStartedAt(startedAt);
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
    }
    setIsTracking(true);
    setValidationStatus('tracking');
    setValidationMessage(getStatusMessage('tracking'));

    return activeSession;
  };

  const startTrackingSync = () => {
    if (trackingSyncIntervalRef.current) {
      clearInterval(trackingSyncIntervalRef.current);
    }

    trackingSyncIntervalRef.current = setInterval(() => {
      syncTrackingStateFromStorage({ silent: true, updateTimer: false }).catch((error) => {
        console.error('Failed to sync tracking session from storage:', error);
      });
    }, TRACKING_SYNC_MS);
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

  const recoverStepCountFromHistory = async (startedAt, fallbackSteps) => {
    if (typeof Pedometer.getStepCountAsync !== 'function') {
      return fallbackSteps;
    }

    if (!Number.isFinite(Number(startedAt))) {
      return fallbackSteps;
    }

    try {
      const result = await Pedometer.getStepCountAsync(new Date(Number(startedAt)), new Date());
      if (Number.isInteger(result?.steps) && result.steps > fallbackSteps) {
        return result.steps;
      }
    } catch {
      // Some platforms do not support historical pedometer totals.
    }

    return fallbackSteps;
  };

  const startPedometerTracking = async (initialSteps = 0, startedAt = Date.now()) => {
    if (pedometerSubscriptionRef.current) {
      pedometerSubscriptionRef.current.remove();
      pedometerSubscriptionRef.current = null;
    }

    pedometerLastObservedRef.current = null;
    const recoveredSteps = await recoverStepCountFromHistory(startedAt, initialSteps);
    pedometerBaseRef.current = recoveredSteps;
    syncPedometerStepCount(recoveredSteps, { force: true });

    if (typeof Pedometer.watchStepCount !== 'function') {
      return;
    }

    pedometerSubscriptionRef.current = Pedometer.watchStepCount((result) => {
      const observedSteps = Number.isInteger(result?.steps) && result.steps >= 0 ? result.steps : 0;
      const lastObserved = pedometerLastObservedRef.current;
      if (typeof lastObserved === 'number' && observedSteps < lastObserved) {
        pedometerBaseRef.current = pedometerStepRef.current;
      }

      pedometerLastObservedRef.current = observedSteps;
      const nextTotalSteps = Math.max(pedometerStepRef.current, pedometerBaseRef.current + observedSteps);

      syncPedometerStepCount(nextTotalSteps);
    });
  };

  const reconcilePedometerStepCount = async (startedAt) => {
    if (!Number.isFinite(Number(startedAt))) {
      return;
    }

    if (typeof Pedometer.getStepCountAsync !== 'function') {
      return;
    }

    try {
      const result = await Pedometer.getStepCountAsync(new Date(Number(startedAt)), new Date());
      if (Number.isInteger(result?.steps) && result.steps > pedometerStepRef.current) {
        syncPedometerStepCount(result.steps);
      }
    } catch {
      // Some platforms do not support historical pedometer totals.
    }
  };

  const startStepReconcile = (startedAt) => {
    if (stepReconcileIntervalRef.current) {
      clearInterval(stepReconcileIntervalRef.current);
    }

    stepReconcileIntervalRef.current = setInterval(async () => {
      await reconcilePedometerStepCount(startedAt);
    }, STEP_RECONCILE_MS);
  };

  const stopRealtimeStepTracking = () => {
    if (realtimeStepDetectorRef.current) {
      realtimeStepDetectorRef.current.stop();
      realtimeStepDetectorRef.current = null;
    }
  };

  const startRealtimeStepTracking = async () => {
    stopRealtimeStepTracking();

    const detector = createRealtimeStepDetector({
      onStep: incrementLiveStepCount,
      options: {
        sampleRateMs: REALTIME_STEP_SAMPLE_RATE_MS,
        minStepIntervalMs: REALTIME_STEP_MIN_INTERVAL_MS,
      },
    });

    const started = await detector.start();
    if (!started) {
      return false;
    }

    realtimeStepDetectorRef.current = detector;
    return true;
  };

  const checkMidTaskPermissions = async (options = {}) => {
    const { silent = false } = options;

    const activeSession = await motionTrackingService.getActiveSession();
    if (!activeSession || activeSession.taskId !== taskId) {
      return true;
    }

    const foregroundPermission = await Location.getForegroundPermissionsAsync();
    const backgroundPermission = await Location.getBackgroundPermissionsAsync();
    const pedometerAvailable = await Pedometer.isAvailableAsync();
    const pedometerPermissionGranted = await hasPedometerPermission();

    const hasLocationPermissions =
      isPermissionGranted(foregroundPermission) && isPermissionGranted(backgroundPermission);

    if (!hasLocationPermissions || !pedometerAvailable || !pedometerPermissionGranted) {
      await motionTrackingService.abandonTrackingSession();
      cleanupTracking();
      setIsTracking(false);
      clearCollectedMotionData();
      setValidationStatus('idle');
      setValidationMessage('');

      if (!silent) {
        Alert.alert(
          'Tracking Stopped',
          'Permissions were revoked during tracking. Enable foreground, background location, and motion permissions, then start again.'
        );
      }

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
      const activeSession = await motionTrackingService.getActiveSession();
      if (activeSession && activeSession.taskId !== taskId) {
        Alert.alert(
          'Tracking Already Active',
          'Another motion task is currently tracking. Stop it before starting a new one.'
        );
        return;
      }

      const foregroundPermission = await Location.requestForegroundPermissionsAsync();
      if (!isPermissionGranted(foregroundPermission)) {
        Alert.alert('Permission Required', 'Location permission is required for motion validation.');
        return;
      }

      const backgroundPermission = await Location.requestBackgroundPermissionsAsync();
      if (!isPermissionGranted(backgroundPermission)) {
        Alert.alert(
          'Background Permission Required',
          'Background location permission is required so tracking continues when the app is minimized or the phone is locked.'
        );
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

      setIsStarting(true);
      routePointsRef.current = [];
      mockDetectedRef.current = false;
      pedometerStepRef.current = 0;
      pedometerLastUpdateAtRef.current = 0;
      pedometerLastObservedRef.current = null;
      liveStepRef.current = 0;
      realtimeStepBurstRef.current = 0;
      setCollectedPoints(0);
      setPedometerStepCount(0);
      setLiveStepCount(0);
      setDistanceKm(0);
      setTrackingStartedAt(null);
      setElapsedSeconds(0);
      setValidationError('');
      setValidationStatus('starting');
      setValidationMessage(getStatusMessage('starting'));

      const startedSession = await motionTrackingService.startTrackingSession({
        taskId,
        userId: user.uid,
      });

      const startedAt = Number.isFinite(startedSession?.startedAt) ? startedSession.startedAt : Date.now();

      await motionTrackingService.ensureLocationUpdatesRunning();
      await syncTrackingStateFromStorage({ silent: true, updateTimer: false });
      await startPedometerTracking(startedSession?.stepCount || 0, startedAt);
      await startRealtimeStepTracking();
      startStepReconcile(startedAt);
      startPermissionMonitor();
      startTrackingSync();

      setTrackingStartedAt(Date.now());
      setElapsedSeconds(0);
      setIsTracking(true);
      setValidationStatus('tracking');
      setValidationMessage(getStatusMessage('tracking'));
    } catch (error) {
      console.error('Error starting motion tracking:', error);
      cleanupTracking();
      setValidationStatus('idle');
      setValidationMessage('');

      if (error?.code === 'active_session_exists') {
        Alert.alert(
          'Tracking Already Active',
          'Another motion task is currently tracking. Stop it before starting a new one.'
        );
        return;
      }

      Alert.alert('Error', 'Unable to start background motion tracking. Please try again.');
    } finally {
      setIsStarting(false);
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
    setValidationMessage(getStatusMessage('submitting'));
    setValidationError('');

    try {
      await statsService.logTaskCompletion(user.uid, taskId);

      const pointsToAward = normalizeAwardValue(points);
      const co2ToAward = normalizeAwardValue(co2);
      await userService.updateUserPoints(user.uid, pointsToAward, co2ToAward);

      if (onTaskCompleted) {
        onTaskCompleted();
      }

      setValidationStatus('validated');
      setValidationMessage('');
      openSuccessModal({
        isMotion: false,
        earnedPoints: pointsToAward,
        savedCo2Kg: co2ToAward,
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

  // ── Simple task completion (test task #6) ─────────────────
  // Awards points + CO2 + streak via userService.updateUserPoints.
  // Prevents duplicate rewards by checking today's taskCompletions
  // before writing anything to Firebase.
  const completeSimpleTask = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Error', 'You must be logged in to complete tasks');
      return;
    }

    setValidating(true);
    setValidationStatus('submitting');
    setValidationMessage('Saving your progress...');
    setValidationError('');

    try {
      // ── Log completion record ────────────────────────────
      await statsService.logTaskCompletion(user.uid, taskId);

      // ── Award points, CO2, and update streak ─────────────
      const pointsToAward = normalizeAwardValue(points);
      // co2 prop may be a display string (e.g. "0.5 kg CO₂") on Firebase tasks
      // or a plain number on the hardcoded test task. Parse safely.
      const co2ToAward = normalizeAwardValue(co2);
      await userService.updateUserPoints(user.uid, pointsToAward, co2ToAward);

      if (onTaskCompleted) {
        onTaskCompleted();
      }

      setValidationStatus('validated');
      setValidationMessage('');
      openSuccessModal({
        isMotion: false,
        earnedPoints: pointsToAward,
        savedCo2Kg: co2ToAward,
        distanceKm: null,
      });
    } catch (error) {
      console.error('Error completing simple task:', error);
      setValidationStatus('error');
      showValidationFailure('Failed to save progress. Please try again.');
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
    setValidationStatus('submitting');
    setValidationMessage(getStatusMessage('submitting'));
    setValidationError('');

    try {
      const submission = await visualValidationService.submitValidation({
        userId: user.uid,
        taskId,
        imageUri: asset.uri,
        taskTypeId: taskId, // Assuming taskId aligns with the visual task ID naming
        taskDescription: description || title || '',
      });

      startVisualValidationListener(submission.jobId);
    } catch (error) {
      console.error('Error in vision validation flow:', error);
      setValidationStatus('error');
      showValidationFailure(
        error?.userMessage || error?.message || 'Failed to submit photo. Please try again.'
      );
      setValidating(false);
    }
  };

  const startVisualValidationListener = (jobId) => {
    cleanupValidationListener();
    activeJobIdRef.current = jobId;

    validationUnsubscribeRef.current = visualValidationService.subscribeToVerdict(
      jobId,
      async (update) => {
        const { status, verdict, errorCode, errorMessageSafe } = update;

        if (status === 'pending' || status === 'validating') {
          setValidationStatus(status);
          setValidationMessage(getStatusMessage(status));
          return;
        }

        cleanupValidationListener();
        setValidating(false);

        if (status === 'validated' && verdict?.decision === 'approved') {
          setValidationStatus('validated');
          setValidationMessage('');
          
          const pointsToAward = normalizeAwardValue(points);
          const co2ToAward = normalizeAwardValue(co2);

          try {
            await statsService.logTaskCompletion(auth.currentUser.uid, taskId);
            await userService.updateUserPoints(auth.currentUser.uid, pointsToAward, co2ToAward);
            if (onTaskCompleted) {
              onTaskCompleted();
            }
          } catch (error) {
            console.error('Error logging vision task completion:', error);
            setValidationStatus('error');
            showValidationFailure('Failed to save task rewards. Please try again.');
            return;
          }

          const confidencePercent = formatConfidencePercent(verdict.confidence);
          openSuccessModal({
            isMotion: false,
            earnedPoints: pointsToAward,
            savedCo2Kg: co2ToAward,
            distanceKm: null,
            verdictReasoning: verdict.reasoning,
            verdictConfidence: confidencePercent,
          });
          return;
        }

        if (status === 'rejected') {
          setValidationStatus('rejected');
          const confidencePercent = formatConfidencePercent(verdict?.confidence);
          const reasoningSuffix = confidencePercent ? `\n\n(${confidencePercent} încredere)` : '';
          showValidationFailure(`${verdict?.reasoning || 'Validation rejected.'}${reasoningSuffix}`);
          return;
        }

        setValidationStatus('error');
        showValidationFailure(errorMessageSafe || 'An error occurred during validation.');
      }
    );
  };

  const startValidationListener = (jobId) => {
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
            if (onTaskCompleted) {
              onTaskCompleted();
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
          const finalMsg = getPolishedMessage(update.rejectionReasonCode, update.rejectionReason || 'Trip was not validated.');
          showValidationFailure(finalMsg);
          clearCollectedMotionData();
          return;
        }

        setValidationStatus('error');
        const finalMsg = getPolishedMessage(update.errorCode, update.errorMessageSafe || 'Validation failed. Please try again.');
        showValidationFailure(finalMsg);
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

    let trackingSnapshot = null;

    try {
      trackingSnapshot = await motionTrackingService.stopTrackingSession();
    } catch (stopError) {
      console.error('Error while stopping background tracking session:', stopError);
    }

    cleanupTracking();
    setIsTracking(false);
    setTrackingStartedAt(null);
    setElapsedSeconds(0);

    const routePoints = Array.isArray(trackingSnapshot?.routeTimeline)
      ? trackingSnapshot.routeTimeline
      : routePointsRef.current;
    const trackedStepCount =
      Number.isInteger(trackingSnapshot?.stepCount) && trackingSnapshot.stepCount >= 0
        ? trackingSnapshot.stepCount
        : pedometerStepCount;
    const latestLiveSteps = Math.max(liveStepRef.current, liveStepCount);
    const latestPedometerSteps = Math.max(pedometerStepRef.current, trackedStepCount);
    const pedometerFresh = isPedometerFresh();
    const uiStepCount = pedometerFresh
      ? latestPedometerSteps
      : Math.max(latestLiveSteps, latestPedometerSteps);
    const uiDistanceMeters = calculateDistanceFromStepsMeters(uiStepCount);

    routePointsRef.current = routePoints;
    mockDetectedRef.current = trackingSnapshot?.isMocked === true || mockDetectedRef.current;
    setCollectedPoints(routePoints.length);
    pedometerStepRef.current = latestPedometerSteps;
    liveStepRef.current = uiStepCount;
    setPedometerStepCount(latestPedometerSteps);
    setLiveStepCount(uiStepCount);

    if (routePoints.length < MIN_ROUTE_POINTS) {
      Alert.alert('Not enough data', 'Move a bit more before stopping so we can validate the trip.');
      clearCollectedMotionData();
      return;
    }

    const routeTimeline = toRouteTimeline(routePoints);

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
        routeTimeline,
        stepCount: uiStepCount,
        distanceMeters: uiDistanceMeters,
        isMocked: trackingSnapshot?.isMocked === true || mockDetectedRef.current,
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

      startValidationListener(submitResult.jobId);
    } catch (error) {
      console.error('Error in motion validation flow:', error);
      cleanupValidationListener();
      setValidating(false);
      setValidationStatus('error');
      const finalMsg = getPolishedMessage(error?.code, error?.userMessage || error?.message || 'Failed to validate motion task. Please try again.');
      showValidationFailure(finalMsg);
      clearCollectedMotionData();
    }
  };

  useEffect(() => {
    if (!isMotionTask) {
      return undefined;
    }

    let isCancelled = false;

    const bootstrapActiveSession = async () => {
      const activeSession = await motionTrackingService.getActiveSession();
      if (!activeSession || activeSession.taskId !== taskId || isCancelled) {
        return;
      }

      const permissionsStillGranted = await checkMidTaskPermissions({ silent: true });
      if (!permissionsStillGranted || isCancelled) {
        return;
      }

      await motionTrackingService.ensureLocationUpdatesRunning();

      const syncedSession = await syncTrackingStateFromStorage({ silent: true });
      if (!syncedSession || isCancelled) {
        return;
      }

      await startPedometerTracking(
        syncedSession.stepCount || 0,
        syncedSession.startedAt || Date.now()
      );
      await startRealtimeStepTracking();
      startStepReconcile(syncedSession.startedAt || Date.now());
      startPermissionMonitor();
      startTrackingSync();
    };

    bootstrapActiveSession().catch((error) => {
      console.error('Failed to restore active background tracking session:', error);
    });

    if (appStateSubscriptionRef.current) {
      appStateSubscriptionRef.current.remove();
    }

    appStateSubscriptionRef.current = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') {
        return;
      }

      checkMidTaskPermissions({ silent: true }).catch((error) => {
        console.error('Failed mid-session permission check on app resume:', error);
      });

      syncTrackingStateFromStorage({ silent: true, updateTimer: false })
        .then((session) => {
          if (session?.startedAt) {
            return reconcilePedometerStepCount(session.startedAt);
          }
          return null;
        })
        .catch((error) => {
          console.error('Failed to sync tracking state on app resume:', error);
        });
    });

    return () => {
      isCancelled = true;

      if (appStateSubscriptionRef.current) {
        appStateSubscriptionRef.current.remove();
        appStateSubscriptionRef.current = null;
      }
    };
  }, [isMotionTask, taskId]);

  useEffect(() => {
    if (!isTracking || !Number.isFinite(trackingStartedAt)) {
      setElapsedSeconds(0);
      return undefined;
    }

    const timer = setInterval(() => {
      const nextElapsed = Math.max(0, Math.floor((Date.now() - trackingStartedAt) / 1000));
      setElapsedSeconds(nextElapsed);
    }, 1000);

    return () => clearInterval(timer);
  }, [isTracking, trackingStartedAt]);

  useEffect(() => {
    if (!isMotionTask) {
      setDistanceKm(0);
      return;
    }

    setDistanceKm(calculateDistanceFromStepsKm(liveStepCount));
  }, [isMotionTask, liveStepCount]);

  const motionMetrics = [
    { key: 'gps', label: 'GPS points', value: String(collectedPoints) },
    { key: 'steps', label: 'Steps', value: String(liveStepCount) },
    { key: 'time', label: 'Time', value: formatDuration(elapsedSeconds) },
    { key: 'distance', label: 'Distance', value: formatDistanceLabel(distanceKm) },
  ];

  const loaderSpin = startSpinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const loaderPulseScale = startPulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1.15],
  });
  const loaderPulseOpacity = startPulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.75],
  });
  const completionKicker = isMotionTask
    ? 'Motion validation'
    : isVisionTask
      ? 'Photo validation'
      : 'Task completion';
  const completionTitle = isMotionTask
    ? 'Validating your walk'
    : isVisionTask
      ? 'Reviewing your photo'
      : 'Completing task';
  const completionSubtitle =
    validationMessage || getStatusMessage(validationStatus) || 'Working on it...';

  const handleActionPress = async () => {
    if (validating || isStarting) {
      return;
    }

    if (isSimpleTask) {
      await completeSimpleTask();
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
        <View style={styles.cardGlow} />

        <View style={styles.headerRow}>
          <View style={styles.titleGroup}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.category}>{category}</Text>
          </View>

          {/* Green reward pill — shows "{points} pts". Hidden for motion tasks per request.
              <View style={styles.rewardPill}>
                <Text style={styles.rewardPillLabel}>Reward</Text>
                <Text style={styles.rewardPillValue}>{points} pts</Text>
              </View>
          */}
          {!isMotionTask && showReward && (
            <View style={styles.rewardPill}>
              <Text style={styles.rewardPillLabel}>Reward</Text>
              <Text style={styles.rewardPillValue}>{points} pts</Text>
            </View>
          )}
        </View>

        <Pressable onPress={() => setShowInfo(true)}>
          <Text style={styles.description} numberOfLines={2}>{description}</Text>
        </Pressable>

        {co2 && (
          <View style={styles.metaRow}>
            <View style={styles.metaPill}>
              <View style={styles.metaDot} />
              <Text style={styles.metaText}>{co2}</Text>
            </View>
          </View>
        )}

        <View style={styles.studySection}>
          <View style={styles.studyIconBadge}>
            <Ionicons name="flask-outline" size={16} color="#255938" />
          </View>
          <View style={styles.studyContent}>
            <Text style={styles.studyLabel}>Science-backed</Text>
            {study ? (
              <Text style={styles.studyText}>
                Based on{' '}
                <Text style={styles.studyHighlight}>{study}</Text>
              </Text>
            ) : (
              <Text style={styles.studyText}>
                Impacts & rewards are calculated in real-time
              </Text>
            )}
          </View>
        </View>


        {isMotionTask && isTracking && (
          <View style={styles.metricsGrid}>
            {motionMetrics.map((metric) => (
              <View key={metric.key} style={styles.metricCard}>
                <Text style={styles.metricLabel}>{metric.label}</Text>
                <Text style={styles.metricValue}>{metric.value}</Text>
              </View>
            ))}
          </View>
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

        <View style={[styles.footer, isSimpleTask && styles.footerCentered]}>
          {!isSimpleTask && (
            <Pressable
              style={styles.detailsButton}
              onPress={() => setShowInfo(true)}
              hitSlop={10}
            >
              <Text style={styles.detailsButtonText}>Details</Text>
            </Pressable>
          )}

          {isSimpleTask ? (
            // ── Simple task: full-width Done button, no Details ──
            <Pressable
              style={[
                styles.primaryButton,
                styles.simpleTaskButton,
                validating && styles.primaryButtonDisabled,
              ]}
              onPress={handleActionPress}
              disabled={validating}
            >
              {validating ? (
                <ActivityIndicator size="small" color="#F7F6F2" />
              ) : (
                <Text style={styles.primaryButtonText}>Done ✓</Text>
              )}
            </Pressable>
          ) : (
            <Pressable
              style={[
                styles.primaryButton,
                isTracking && styles.stopButton,
                (validating || isStarting) && styles.primaryButtonDisabled,
              ]}
              onPress={handleActionPress}
              disabled={validating || isStarting}
            >
              {validating && !isCompletionLoading ? (
                <ActivityIndicator size="small" color="#F7F6F2" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {isMotionTask
                    ? (isTracking ? 'Stop & Validate' : 'Start')
                    : isVisionTask
                      ? 'Take Photo'
                      : 'Complete'}
                </Text>
              )}
            </Pressable>
          )}
        </View>
      </View>

      <Modal
        visible={isStarting}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <View style={styles.loadingHeader}>
              <Animated.View
                style={[
                  styles.loadingPulse,
                  {
                    opacity: loaderPulseOpacity,
                    transform: [{ scale: loaderPulseScale }],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.loadingRing,
                  {
                    transform: [{ rotate: loaderSpin }],
                  },
                ]}
              />
              <View style={styles.loadingLogoShell}>
                <Image
                  source={LOADING_LOGO_SOURCE}
                  style={styles.loadingLogo}
                  resizeMode="cover"
                />
              </View>
            </View>
            <Text style={styles.loadingTitle}>Preparing your walk</Text>
            <Text style={styles.loadingSubtitle}>Calibrating sensors and syncing GPS...</Text>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isCompletionLoading}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <View style={styles.loadingHeader}>
              <Animated.View
                style={[
                  styles.loadingPulse,
                  {
                    opacity: loaderPulseOpacity,
                    transform: [{ scale: loaderPulseScale }],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.loadingRing,
                  {
                    transform: [{ rotate: loaderSpin }],
                  },
                ]}
              />
              <View style={styles.loadingLogoShell}>
                <Image
                  source={LOADING_LOGO_SOURCE}
                  style={styles.loadingLogo}
                  resizeMode="cover"
                />
              </View>
            </View>
            <Text style={styles.loadingKicker}>{completionKicker}</Text>
            <Text style={styles.loadingTitle}>{completionTitle}</Text>
            <Text style={styles.loadingSubtitle}>{completionSubtitle}</Text>
          </View>
        </View>
      </Modal>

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
              <Text style={styles.successSecondaryValue}>{successResult.savedCo2Kg} kg CO2 saved</Text>
            )}
            {typeof successResult?.distanceKm === 'number' && (
              <Text style={styles.successSecondaryValue}>Distance: {formatDistanceLabel(successResult.distanceKm)}</Text>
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
        showPointsInDetails={showPointsInDetails}
      />
    </>
  );
}