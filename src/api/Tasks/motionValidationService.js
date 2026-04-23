import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase_config/firebase';
import {
  normalizeMotionValidationPayload,
  submitMotionValidationJob,
} from './motionTaskSubmissionService';

const MOTION_QUEUE_STORAGE_KEY = 'motion_validation_queue_v1';
const DEFAULT_JOB_TIMEOUT_MS = 120000;
const VALIDATION_COLLECTION = 'validation_jobs';
const NON_TERMINAL_STATUSES = new Set(['pending', 'validating']);
const TERMINAL_STATUSES = new Set(['validated', 'rejected', 'error']);

function isLikelyNetworkError(error) {
  if (!error) {
    return false;
  }

  if (error.code === 'network_error') {
    return true;
  }

  const message = String(error.message || '').toLowerCase();
  return (
    message.includes('no network connection') ||
    message.includes('network request failed') ||
    message.includes('failed to fetch') ||
    message.includes('networkerror') ||
    message.includes('timeout')
  );
}

async function readQueue() {
  const raw = await AsyncStorage.getItem(MOTION_QUEUE_STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeQueue(queue) {
  await AsyncStorage.setItem(MOTION_QUEUE_STORAGE_KEY, JSON.stringify(queue));
}

async function enqueuePayload(payload) {
  const queue = await readQueue();
  queue.push({ payload, queuedAt: Date.now() });
  await writeQueue(queue);
}

async function submitPayload(payload) {
  return submitMotionValidationJob(payload);
}

async function flushQueue() {
  const queue = await readQueue();
  if (queue.length === 0) {
    return;
  }

  const remaining = [];

  for (const item of queue) {
    try {
      await submitPayload(item.payload);
    } catch (error) {
      if (isLikelyNetworkError(error)) {
        remaining.push(item);
      }
    }
  }

  await writeQueue(remaining);
}

function normalizeSubmitResponse(data) {
  return {
    status: data?.status || 'accepted',
    jobId: data?.jobId || data?.jobID || null,
    reason: data?.reason || data?.raw?.reason || null,
    points: data?.points || 0,
    co2_saved: data?.co2_saved || 0,
    raw: data || {},
  };
}

function getNormalizedStatus(status) {
  if (typeof status !== 'string') {
    return 'pending';
  }

  const normalized = status.trim().toLowerCase();
  return normalized || 'pending';
}

function normalizeMetrics(data, resultPayload) {
  const metrics = resultPayload?.metrics && typeof resultPayload.metrics === 'object'
    ? resultPayload.metrics
    : data?.metrics;

  return {
    distanceKm: metrics?.distanceKm ?? data?.distanceKm ?? null,
    durationHours: metrics?.durationHours ?? data?.durationHours ?? null,
    averageSpeedKmh: metrics?.averageSpeedKmh ?? data?.averageSpeedKmh ?? null,
    stepsPerKm: metrics?.stepsPerKm ?? data?.stepsPerKm ?? null,
    stepCount: metrics?.stepCount ?? data?.stepCount ?? null,
    pointsEarned: metrics?.pointsEarned ?? data?.pointsEarned ?? data?.points ?? 0,
    co2SavedKg: metrics?.co2SavedKg ?? data?.co2SavedKg ?? data?.co2_saved ?? 0,
  };
}

function normalizeValidationJobUpdate(jobId, data) {
  const resultPayload = data?.result && typeof data.result === 'object' ? data.result : null;
  const status = getNormalizedStatus(data?.status ?? resultPayload?.status);
  const metrics = normalizeMetrics(data, resultPayload);

  const resultCode = resultPayload?.code ?? data?.resultCode ?? null;
  const resultMessage = resultPayload?.message ?? data?.resultMessage ?? null;

  const rejectionReasonCode =
    status === 'rejected'
      ? resultCode ?? data?.rejectionReasonCode ?? null
      : data?.rejectionReasonCode ?? null;

  const rejectionReason =
    status === 'rejected'
      ? resultMessage ?? data?.rejectionReason ?? data?.reason ?? null
      : data?.rejectionReason ?? data?.reason ?? null;

  const errorCode =
    status === 'error'
      ? resultCode ?? data?.errorCode ?? null
      : data?.errorCode ?? null;

  const errorMessageSafe =
    status === 'error'
      ? resultMessage ?? data?.errorMessageSafe ?? null
      : data?.errorMessageSafe ?? null;

  return {
    jobId,
    status,
    resultVersion: resultPayload?.version ?? null,
    resultCode,
    resultMessage,
    metrics,
    pointsEarned: metrics.pointsEarned,
    co2SavedKg: metrics.co2SavedKg,
    distanceKm: metrics.distanceKm,
    durationHours: metrics.durationHours,
    averageSpeedKmh: metrics.averageSpeedKmh,
    stepsPerKm: metrics.stepsPerKm,
    stepCount: metrics.stepCount,
    rejectionReasonCode,
    rejectionReason,
    errorCode,
    errorMessageSafe,
    raw: data || {},
  };
}

function createTimeoutUpdate(jobId) {
  return {
    jobId,
    status: 'error',
    pointsEarned: 0,
    co2SavedKg: 0,
    distanceKm: null,
    rejectionReason: null,
    errorCode: 'timeout',
    errorMessageSafe: 'Validation timed out. Please try again.',
    raw: { timeout: true },
  };
}

function createListenerErrorUpdate(jobId, error) {
  return {
    jobId,
    status: 'error',
    pointsEarned: 0,
    co2SavedKg: 0,
    distanceKm: null,
    rejectionReason: null,
    errorCode: 'listener_error',
    errorMessageSafe: 'Realtime connection failed. Please try again.',
    raw: {
      listenerError: error?.message || String(error || 'unknown_error'),
    },
  };
}

export const motionValidationService = {
  async submitValidation(payload) {
    const normalizedPayload = normalizeMotionValidationPayload(payload);
    await flushQueue();

    try {
      const responseData = await submitPayload(normalizedPayload);
      return {
        queued: false,
        ...normalizeSubmitResponse(responseData),
      };
    } catch (error) {
      if (!isLikelyNetworkError(error)) {
        throw error;
      }

      await enqueuePayload(normalizedPayload);
      return {
        queued: true,
        status: 'queued',
        reason: 'No network connection. Validation was queued and will retry later.',
        jobId: null,
      };
    }
  },

  subscribeToValidationJob(jobId, onStatusChange, options = {}) {
    if (typeof jobId !== 'string' || !jobId.trim()) {
      throw new Error('A valid jobId is required to subscribe to validation updates.');
    }

    if (typeof onStatusChange !== 'function') {
      throw new Error('onStatusChange callback is required.');
    }

    const timeoutMs =
      Number.isFinite(options.timeoutMs) && options.timeoutMs > 0
        ? options.timeoutMs
        : DEFAULT_JOB_TIMEOUT_MS;

    let isActive = true;
    let timeoutId = null;
    let unsubscribeSnapshot = () => {};

    const cleanup = () => {
      if (!isActive) {
        return;
      }

      isActive = false;
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      unsubscribeSnapshot();
    };

    const emitUpdate = (update) => {
      if (!isActive) {
        return;
      }

      try {
        onStatusChange(update);
      } catch (callbackError) {
        console.error('Validation status callback failed:', callbackError);
      }

      if (TERMINAL_STATUSES.has(update.status)) {
        cleanup();
      }
    };

    timeoutId = setTimeout(() => {
      emitUpdate(createTimeoutUpdate(jobId));
      cleanup();
    }, timeoutMs);

    const ref = doc(db, VALIDATION_COLLECTION, jobId);
    unsubscribeSnapshot = onSnapshot(
      ref,
      (snapshot) => {
        if (!isActive || !snapshot.exists()) {
          return;
        }

        const update = normalizeValidationJobUpdate(jobId, snapshot.data());
        emitUpdate(update);
      },
      (error) => {
        emitUpdate(createListenerErrorUpdate(jobId, error));
        cleanup();
      }
    );

    return cleanup;
  },

  awaitValidationJob(jobId, timeoutMs = DEFAULT_JOB_TIMEOUT_MS) {
    return new Promise((resolve, reject) => {
      let settled = false;

      const settleResolve = (value) => {
        if (settled) {
          return;
        }
        settled = true;
        resolve(value);
      };

      const settleReject = (error) => {
        if (settled) {
          return;
        }
        settled = true;
        reject(error);
      };

      try {
        this.subscribeToValidationJob(
          jobId,
          (update) => {
            if (NON_TERMINAL_STATUSES.has(update.status)) {
              return;
            }

            if (update.status === 'error') {
              settleReject(new Error(update.errorMessageSafe || 'Validation failed.'));
              return;
            }

            settleResolve({
              jobId: update.jobId,
              status: update.status,
              reason: update.rejectionReason,
              points: update.pointsEarned,
              co2_saved: update.co2SavedKg,
              raw: update.raw,
            });
          },
          { timeoutMs }
        );
      } catch (error) {
        settleReject(error);
      }
    });
  },
};
