import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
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

const QUEUE_STATE_QUEUED = 'queued';
const QUEUE_STATE_ATTEMPTING = 'attempting';
const QUEUE_STATE_FAILED_TERMINAL = 'failed-terminal';
const QUEUE_RETRY_STATES = new Set([QUEUE_STATE_QUEUED, QUEUE_STATE_ATTEMPTING]);

const MAX_QUEUE_RETRY_ATTEMPTS = 5;
const QUEUE_BACKOFF_BASE_MS = 15000;
const QUEUE_BACKOFF_MAX_MS = 5 * 60 * 1000;
const QUEUE_STALE_AFTER_MS = 24 * 60 * 60 * 1000;
const QUEUE_TERMINAL_RETENTION_MS = 6 * 60 * 60 * 1000;
const QUEUE_RECONNECT_FLUSH_DELAY_MS = 750;

const TERMINAL_QUEUE_ERROR_CODES = new Set([
  'invalid_payload',
  'backend_rejected',
  'config_error',
  'malformed_response',
]);

let queueFlushInFlight = null;
let queueFlushTimer = null;
let connectivityObserverStarted = false;
let connectivityUnsubscribe = null;
let lastConnectivityOnline = null;

function isQueueState(value) {
  return (
    value === QUEUE_STATE_QUEUED ||
    value === QUEUE_STATE_ATTEMPTING ||
    value === QUEUE_STATE_FAILED_TERMINAL
  );
}

function toSafeErrorMessage(error) {
  if (!error) {
    return null;
  }

  if (typeof error.userMessage === 'string' && error.userMessage.trim()) {
    return error.userMessage.trim();
  }

  if (typeof error.message === 'string' && error.message.trim()) {
    return error.message.trim();
  }

  return String(error);
}

function computeBackoffDelayMs(attemptCount) {
  const safeAttemptCount = Number.isInteger(attemptCount) && attemptCount > 0 ? attemptCount : 1;
  const exponentialFactor = Math.max(0, safeAttemptCount - 1);
  const rawDelay = QUEUE_BACKOFF_BASE_MS * (2 ** exponentialFactor);
  return Math.min(rawDelay, QUEUE_BACKOFF_MAX_MS);
}

function createQueueItem(payload) {
  const now = Date.now();
  return {
    id: `mvq_${now}_${Math.random().toString(36).slice(2, 8)}`,
    payload,
    state: QUEUE_STATE_QUEUED,
    queuedAt: now,
    nextAttemptAt: now,
    attemptCount: 0,
    lastAttemptAt: null,
    terminalAt: null,
    terminalReason: null,
    lastErrorCode: null,
    lastErrorMessage: null,
  };
}

function normalizeQueuedPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  if (Array.isArray(payload.routeTimeline)) {
    try {
      return normalizeMotionValidationPayload(payload);
    } catch {
      return null;
    }
  }

  const startArray = Array.isArray(payload.startArray) ? payload.startArray : [];
  const stopArray = Array.isArray(payload.stopArray) ? payload.stopArray : [];
  const legacyTimeline = [...startArray, ...stopArray];

  if (legacyTimeline.length === 0) {
    try {
      return normalizeMotionValidationPayload(payload);
    } catch {
      return null;
    }
  }

  try {
    return normalizeMotionValidationPayload({
      ...payload,
      routeTimeline: legacyTimeline,
    });
  } catch {
    return null;
  }
}

function normalizeQueueItem(item, index) {
  if (!item || typeof item !== 'object') {
    return null;
  }

  const normalizedPayload = normalizeQueuedPayload(item.payload);
  if (!normalizedPayload) {
    return null;
  }

  const queuedAt = Number.isFinite(item.queuedAt) ? item.queuedAt : Date.now();
  const attemptCount = Number.isInteger(item.attemptCount) && item.attemptCount >= 0 ? item.attemptCount : 0;
  const state = isQueueState(item.state) ? item.state : QUEUE_STATE_QUEUED;
  const nextAttemptAt = Number.isFinite(item.nextAttemptAt) ? item.nextAttemptAt : queuedAt;
  const lastAttemptAt = Number.isFinite(item.lastAttemptAt) ? item.lastAttemptAt : null;
  const terminalAt = Number.isFinite(item.terminalAt) ? item.terminalAt : null;

  return {
    id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `legacy_${queuedAt}_${index}`,
    payload: normalizedPayload,
    state,
    queuedAt,
    nextAttemptAt,
    attemptCount,
    lastAttemptAt,
    terminalAt,
    terminalReason: typeof item.terminalReason === 'string' ? item.terminalReason : null,
    lastErrorCode: typeof item.lastErrorCode === 'string' ? item.lastErrorCode : null,
    lastErrorMessage: typeof item.lastErrorMessage === 'string' ? item.lastErrorMessage : null,
  };
}

function markItemFailedTerminal(item, reason, error) {
  const now = Date.now();
  return {
    ...item,
    state: QUEUE_STATE_FAILED_TERMINAL,
    terminalAt: now,
    terminalReason: reason,
    nextAttemptAt: now,
    lastErrorCode: error?.code || item.lastErrorCode || null,
    lastErrorMessage: toSafeErrorMessage(error) || item.lastErrorMessage || null,
  };
}

function isQueueItemStale(item, nowMs) {
  return nowMs - item.queuedAt >= QUEUE_STALE_AFTER_MS;
}

function shouldDropFailedTerminalItem(item, nowMs) {
  if (item.state !== QUEUE_STATE_FAILED_TERMINAL) {
    return false;
  }

  if (!Number.isFinite(item.terminalAt)) {
    return true;
  }

  return nowMs - item.terminalAt >= QUEUE_TERMINAL_RETENTION_MS;
}

function isTerminalQueueError(error) {
  return TERMINAL_QUEUE_ERROR_CODES.has(error?.code);
}

function logQueueEvent(event, details = {}) {
  try {
    console.info('[motionValidationQueue]', JSON.stringify({ event, ...details }));
  } catch {
    // Avoid throwing due to logging serialization issues.
  }
}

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
    if (!Array.isArray(parsed)) {
      return [];
    }

    const normalizedQueue = parsed
      .map((item, index) => normalizeQueueItem(item, index))
      .filter(Boolean);

    return normalizedQueue;
  } catch {
    return [];
  }
}

async function writeQueue(queue) {
  await AsyncStorage.setItem(MOTION_QUEUE_STORAGE_KEY, JSON.stringify(queue));
}

async function enqueuePayload(payload) {
  const queue = await readQueue();
  const queueItem = createQueueItem(payload);
  queue.push(queueItem);
  await writeQueue(queue);
  logQueueEvent('queued', {
    queueItemId: queueItem.id,
    queueLength: queue.length,
  });
  return queueItem;
}

async function submitPayload(payload) {
  return submitMotionValidationJob(payload);
}

function scheduleQueueFlush(trigger, delayMs = 0) {
  if (queueFlushTimer) {
    clearTimeout(queueFlushTimer);
    queueFlushTimer = null;
  }

  const safeDelay = Number.isFinite(delayMs) && delayMs > 0 ? delayMs : 0;
  queueFlushTimer = setTimeout(() => {
    queueFlushTimer = null;
    flushQueue({ trigger }).catch((error) => {
      console.warn('Automatic motion validation queue flush failed:', error);
    });
  }, safeDelay);
}

function isOnlineState(state) {
  if (!state || typeof state !== 'object') {
    return false;
  }

  return state.isConnected === true && state.isInternetReachable !== false;
}

function startConnectivityObserver() {
  if (connectivityObserverStarted) {
    return;
  }

  connectivityObserverStarted = true;
  connectivityUnsubscribe = NetInfo.addEventListener((state) => {
    const online = isOnlineState(state);
    const wasOnline = lastConnectivityOnline;
    lastConnectivityOnline = online;

    if (online && wasOnline === false) {
      scheduleQueueFlush('netinfo_reconnected', QUEUE_RECONNECT_FLUSH_DELAY_MS);
    }
  });

  NetInfo.fetch()
    .then((state) => {
      const online = isOnlineState(state);
      lastConnectivityOnline = online;

      if (online) {
        scheduleQueueFlush('netinfo_initial_online');
      }
    })
    .catch((error) => {
      console.warn('Unable to read initial network state for motion queue:', error);
    });
}

function stopConnectivityObserver() {
  if (typeof connectivityUnsubscribe === 'function') {
    connectivityUnsubscribe();
  }

  connectivityUnsubscribe = null;
  connectivityObserverStarted = false;
  lastConnectivityOnline = null;

  if (queueFlushTimer) {
    clearTimeout(queueFlushTimer);
    queueFlushTimer = null;
  }
}

async function flushQueue(options = {}) {
  const trigger = typeof options.trigger === 'string' && options.trigger.trim()
    ? options.trigger.trim()
    : 'manual';

  if (queueFlushInFlight) {
    return queueFlushInFlight;
  }

  queueFlushInFlight = (async () => {
    const queue = await readQueue();
    if (queue.length === 0) {
      return {
        trigger,
        submittedCount: 0,
        retryScheduledCount: 0,
        failedTerminalCount: 0,
        staleCount: 0,
        skippedByBackoffCount: 0,
        remainingCount: 0,
      };
    }

    const now = Date.now();
    const remaining = [];
    let submittedCount = 0;
    let retryScheduledCount = 0;
    let failedTerminalCount = 0;
    let staleCount = 0;
    let skippedByBackoffCount = 0;

    for (const queueItem of queue) {
      if (shouldDropFailedTerminalItem(queueItem, now)) {
        continue;
      }

      if (queueItem.state === QUEUE_STATE_FAILED_TERMINAL) {
        remaining.push(queueItem);
        continue;
      }

      if (isQueueItemStale(queueItem, now)) {
        staleCount += 1;
        failedTerminalCount += 1;
        remaining.push(markItemFailedTerminal(queueItem, 'stale_item'));
        continue;
      }

      if (!QUEUE_RETRY_STATES.has(queueItem.state)) {
        remaining.push(queueItem);
        continue;
      }

      if (queueItem.nextAttemptAt > now) {
        skippedByBackoffCount += 1;
        remaining.push(queueItem);
        continue;
      }

      const attemptCount = queueItem.attemptCount + 1;
      const attemptingItem = {
        ...queueItem,
        state: QUEUE_STATE_ATTEMPTING,
        attemptCount,
        lastAttemptAt: now,
      };

      try {
        await submitPayload(attemptingItem.payload);
        submittedCount += 1;
        logQueueEvent('submitted', {
          trigger,
          queueItemId: attemptingItem.id,
          attemptCount,
        });
      } catch (error) {
        const isRetryable = isLikelyNetworkError(error) || !isTerminalQueueError(error);
        const reachedRetryLimit = attemptCount >= MAX_QUEUE_RETRY_ATTEMPTS;

        if (isRetryable && !reachedRetryLimit) {
          const retryDelayMs = computeBackoffDelayMs(attemptCount);
          retryScheduledCount += 1;

          remaining.push({
            ...attemptingItem,
            state: QUEUE_STATE_QUEUED,
            nextAttemptAt: now + retryDelayMs,
            lastErrorCode: error?.code || null,
            lastErrorMessage: toSafeErrorMessage(error),
          });

          logQueueEvent('retry_scheduled', {
            trigger,
            queueItemId: attemptingItem.id,
            attemptCount,
            retryDelayMs,
            errorCode: error?.code || null,
          });
          continue;
        }

        failedTerminalCount += 1;
        const terminalReason = reachedRetryLimit ? 'max_retries_exceeded' : 'terminal_error';
        remaining.push(markItemFailedTerminal(attemptingItem, terminalReason, error));

        logQueueEvent('failed_terminal', {
          trigger,
          queueItemId: attemptingItem.id,
          attemptCount,
          reason: terminalReason,
          errorCode: error?.code || null,
        });
      }
    }

    await writeQueue(remaining);

    const summary = {
      trigger,
      submittedCount,
      retryScheduledCount,
      failedTerminalCount,
      staleCount,
      skippedByBackoffCount,
      remainingCount: remaining.length,
    };

    logQueueEvent('flush_summary', summary);
    return summary;
  })();

  try {
    return await queueFlushInFlight;
  } finally {
    queueFlushInFlight = null;
  }
}

async function getQueueStatus() {
  const queue = await readQueue();
  const now = Date.now();

  const queuedCount = queue.filter((item) => item.state === QUEUE_STATE_QUEUED).length;
  const attemptingCount = queue.filter((item) => item.state === QUEUE_STATE_ATTEMPTING).length;
  const failedTerminalCount = queue.filter((item) => item.state === QUEUE_STATE_FAILED_TERMINAL).length;
  const activeCount = queue.filter((item) => QUEUE_RETRY_STATES.has(item.state)).length;
  const readyToRetryCount = queue.filter(
    (item) => QUEUE_RETRY_STATES.has(item.state) && item.nextAttemptAt <= now
  ).length;

  return {
    totalCount: queue.length,
    activeCount,
    queuedCount,
    attemptingCount,
    failedTerminalCount,
    readyToRetryCount,
  };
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
  initializeQueueAutoRetry() {
    startConnectivityObserver();
  },

  stopQueueAutoRetry() {
    stopConnectivityObserver();
  },

  async flushQueuedValidations(options = {}) {
    startConnectivityObserver();
    return flushQueue({ trigger: options.trigger || 'manual_flush' });
  },

  async getOfflineQueueStatus() {
    return getQueueStatus();
  },

  async submitValidation(payload) {
    startConnectivityObserver();
    const normalizedPayload = normalizeMotionValidationPayload(payload);
    await flushQueue({ trigger: 'submit_preflight' });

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

      const queuedItem = await enqueuePayload(normalizedPayload);
      return {
        queued: true,
        status: 'queued',
        reason: 'No internet connection. Validation was queued and will retry automatically when connection is restored.',
        queueItemId: queuedItem.id,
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
