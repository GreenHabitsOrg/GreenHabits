import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

export const MOTION_BACKGROUND_LOCATION_TASK = 'greenhabits-motion-location-task-v1';
export const MOTION_TRACKING_SESSION_STORAGE_KEY = 'motion_tracking_session_v1';

const LOCATION_UPDATE_MS = 10000;
const LOCATION_SAMPLE_MIN_MS = 10000;
const LOCATION_UPDATE_METERS = 5;

let sessionMutationChain = Promise.resolve();

function createTrackingError(code, message, metadata = {}) {
  const error = new Error(message);
  error.name = 'MotionTrackingError';
  error.code = code;
  Object.assign(error, metadata);
  return error;
}

function isValidPoint(point) {
  if (!point || typeof point !== 'object') {
    return false;
  }

  return (
    Number.isFinite(Number(point.latitude)) &&
    Number.isFinite(Number(point.longitude)) &&
    Number.isFinite(Number(point.timestamp))
  );
}

function normalizeSession(rawSession) {
  if (!rawSession || typeof rawSession !== 'object') {
    return null;
  }

  const routeTimeline = Array.isArray(rawSession.routeTimeline)
    ? rawSession.routeTimeline.filter(isValidPoint).map((point) => ({
        latitude: Number(point.latitude),
        longitude: Number(point.longitude),
        timestamp: Number(point.timestamp),
        accuracy: Number.isFinite(Number(point.accuracy)) && Number(point.accuracy) >= 0
          ? Number(point.accuracy)
          : undefined,
        speed: Number.isFinite(Number(point.speed)) && Number(point.speed) >= 0
          ? Number(point.speed)
          : undefined,
      }))
    : [];

  return {
    sessionId: typeof rawSession.sessionId === 'string' ? rawSession.sessionId : null,
    taskId: typeof rawSession.taskId === 'string' ? rawSession.taskId : null,
    userId: typeof rawSession.userId === 'string' ? rawSession.userId : null,
    startedAt: Number(rawSession.startedAt) || Date.now(),
    updatedAt: Number(rawSession.updatedAt) || Date.now(),
    routeTimeline,
    stepCount: Number.isFinite(Number(rawSession.stepCount)) && Number(rawSession.stepCount) >= 0
      ? Math.floor(Number(rawSession.stepCount))
      : 0,
    isMocked: rawSession.isMocked === true,
  };
}

function normalizeLocationPoint(location) {
  const latitude = Number(location?.coords?.latitude);
  const longitude = Number(location?.coords?.longitude);
  const timestamp = Number(location?.timestamp || Date.now());
  const accuracy = Number(location?.coords?.accuracy);
  const speed = Number(location?.coords?.speed);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !Number.isFinite(timestamp)) {
    return null;
  }

  const normalized = {
    latitude,
    longitude,
    timestamp,
  };

  if (Number.isFinite(accuracy) && accuracy >= 0) {
    normalized.accuracy = accuracy;
  }

  if (Number.isFinite(speed) && speed >= 0) {
    normalized.speed = speed;
  }

  return normalized;
}

function createLocationTaskOptions() {
  const options = {
    accuracy: Location.Accuracy.High,
    timeInterval: LOCATION_UPDATE_MS,
    distanceInterval: LOCATION_UPDATE_METERS,
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: true,
    foregroundService: {
      notificationTitle: 'GreenHabits tracking is active',
      notificationBody: 'Walking validation is recording your route in the background.',
      notificationColor: '#2E7D32',
    },
  };

  if (Location.ActivityType?.Fitness) {
    options.activityType = Location.ActivityType.Fitness;
  }

  return options;
}

async function readSessionUnsafe() {
  const rawValue = await AsyncStorage.getItem(MOTION_TRACKING_SESSION_STORAGE_KEY);
  if (!rawValue) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawValue);
    return normalizeSession(parsed);
  } catch {
    return null;
  }
}

async function writeSessionUnsafe(session) {
  if (!session) {
    await AsyncStorage.removeItem(MOTION_TRACKING_SESSION_STORAGE_KEY);
    return;
  }

  await AsyncStorage.setItem(MOTION_TRACKING_SESSION_STORAGE_KEY, JSON.stringify(session));
}

function queueSessionMutation(mutator) {
  const run = async () => {
    const currentSession = await readSessionUnsafe();
    const nextSession = await mutator(currentSession);
    await writeSessionUnsafe(nextSession);
    return nextSession;
  };

  sessionMutationChain = sessionMutationChain.then(run, run);
  return sessionMutationChain;
}

async function readSession() {
  await sessionMutationChain.catch(() => null);
  return readSessionUnsafe();
}

async function appendLocationsToSession(locations) {
  return queueSessionMutation((currentSession) => {
    const normalizedSession = normalizeSession(currentSession);
    if (!normalizedSession) {
      return null;
    }

    const nextRouteTimeline = [...normalizedSession.routeTimeline];
    let isMocked = normalizedSession.isMocked;
    let lastKeptTimestamp = nextRouteTimeline.length > 0
      ? Math.max(...nextRouteTimeline.map((point) => Number(point.timestamp) || 0))
      : null;

    for (const location of locations) {
      const point = normalizeLocationPoint(location);
      if (!point) {
        continue;
      }

      if (location?.mocked === true || location?.coords?.mocked === true) {
        isMocked = true;
      }

      const lastPoint = nextRouteTimeline[nextRouteTimeline.length - 1];
      const isDuplicate =
        lastPoint &&
        lastPoint.latitude === point.latitude &&
        lastPoint.longitude === point.longitude &&
        lastPoint.timestamp === point.timestamp;

      const isTooSoon =
        lastKeptTimestamp !== null && point.timestamp - lastKeptTimestamp < LOCATION_SAMPLE_MIN_MS;

      if (!isDuplicate && !isTooSoon) {
        nextRouteTimeline.push(point);
        lastKeptTimestamp = point.timestamp;
      }
    }

    nextRouteTimeline.sort((a, b) => Number(a.timestamp) - Number(b.timestamp));

    return {
      ...normalizedSession,
      routeTimeline: nextRouteTimeline,
      isMocked,
      updatedAt: Date.now(),
    };
  });
}

const canDefineBackgroundTask =
  typeof TaskManager?.defineTask === 'function' &&
  typeof TaskManager?.isTaskDefined === 'function';

if (canDefineBackgroundTask && !TaskManager.isTaskDefined(MOTION_BACKGROUND_LOCATION_TASK)) {
  TaskManager.defineTask(MOTION_BACKGROUND_LOCATION_TASK, async ({ data, error }) => {
    if (error) {
      console.error('Motion background location task error:', error);
      return;
    }

    const locations = data?.locations;
    if (!Array.isArray(locations) || locations.length === 0) {
      return;
    }

    try {
      await appendLocationsToSession(locations);
    } catch (appendError) {
      console.error('Failed to append background GPS locations:', appendError);
    }
  });
}

export const motionTrackingService = {
  async getActiveSession() {
    return readSession();
  },

  async hasStartedLocationUpdates() {
    try {
      return await Location.hasStartedLocationUpdatesAsync(MOTION_BACKGROUND_LOCATION_TASK);
    } catch {
      return false;
    }
  },

  async ensureLocationUpdatesRunning() {
    const session = await this.getActiveSession();
    if (!session) {
      return null;
    }

    const isRunning = await this.hasStartedLocationUpdates();
    if (!isRunning) {
      await Location.startLocationUpdatesAsync(MOTION_BACKGROUND_LOCATION_TASK, createLocationTaskOptions());
    }

    return session;
  },

  async startTrackingSession({ taskId, userId }) {
    if (typeof taskId !== 'string' || !taskId.trim()) {
      throw createTrackingError('invalid_task_id', 'A valid taskId is required.');
    }

    if (typeof userId !== 'string' || !userId.trim()) {
      throw createTrackingError('invalid_user_id', 'A valid userId is required.');
    }

    const existingSession = await this.getActiveSession();
    if (existingSession) {
      const sameTask = existingSession.taskId === taskId.trim();
      const sameUser = existingSession.userId === userId.trim();

      if (sameTask && sameUser) {
        await this.ensureLocationUpdatesRunning();
        return this.getActiveSession();
      }

      throw createTrackingError(
        'active_session_exists',
        'Another motion tracking session is already active.',
        { activeSession: existingSession }
      );
    }

    const now = Date.now();
    const newSession = {
      sessionId: `${taskId.trim()}-${now}`,
      taskId: taskId.trim(),
      userId: userId.trim(),
      startedAt: now,
      updatedAt: now,
      routeTimeline: [],
      stepCount: 0,
      isMocked: false,
    };

    await queueSessionMutation(() => newSession);

    try {
      await Location.startLocationUpdatesAsync(
        MOTION_BACKGROUND_LOCATION_TASK,
        createLocationTaskOptions()
      );
    } catch (startError) {
      await queueSessionMutation(() => null);
      throw startError;
    }

    try {
      const initialLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      await appendLocationsToSession([initialLocation]);
    } catch {
      // Initial fix is best-effort. Background task will append future points.
    }

    return this.getActiveSession();
  },

  async updateStepCount(stepCount) {
    const parsedSteps = Number(stepCount);
    if (!Number.isFinite(parsedSteps) || parsedSteps < 0) {
      return this.getActiveSession();
    }

    const normalizedSteps = Math.floor(parsedSteps);

    return queueSessionMutation((currentSession) => {
      const normalizedSession = normalizeSession(currentSession);
      if (!normalizedSession) {
        return null;
      }

      return {
        ...normalizedSession,
        stepCount: normalizedSteps,
        updatedAt: Date.now(),
      };
    });
  },

  async stopTrackingSession() {
    const sessionSnapshot = await this.getActiveSession();

    const isRunning = await this.hasStartedLocationUpdates();
    if (isRunning) {
      try {
        await Location.stopLocationUpdatesAsync(MOTION_BACKGROUND_LOCATION_TASK);
      } catch (stopError) {
        console.error('Failed to stop background location updates:', stopError);
      }
    }

    await queueSessionMutation(() => null);
    return normalizeSession(sessionSnapshot);
  },

  async abandonTrackingSession() {
    await this.stopTrackingSession();
  },
};
