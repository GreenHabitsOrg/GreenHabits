import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase_config/firebase';
import { FIREBASE_PROJECT_ID, MOTION_VALIDATION_FUNCTION_URL } from '@env';

const MOTION_QUEUE_STORAGE_KEY = 'motion_validation_queue_v1';
const DEFAULT_JOB_TIMEOUT_MS = 120000;
const VALIDATION_COLLECTION = 'ValidationJob';

function getFunctionUrl() {
  if (MOTION_VALIDATION_FUNCTION_URL) {
    return MOTION_VALIDATION_FUNCTION_URL;
  }

  if (!FIREBASE_PROJECT_ID) {
    throw new Error('Missing Firebase project configuration for motion validation endpoint.');
  }

  return `https://us-central1-${FIREBASE_PROJECT_ID}.cloudfunctions.net/validate_walking_task_http`;
}

function isLikelyNetworkError(error) {
  if (!error) {
    return false;
  }

  const message = String(error.message || '').toLowerCase();
  return (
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
  const response = await fetch(getFunctionUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const reason = data?.reason || data?.error || `Validation request failed (${response.status}).`;
    throw new Error(reason);
  }

  return data || { status: 'pending' };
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
    status: data?.status || 'pending',
    jobId: data?.jobId || data?.jobID || null,
    reason: data?.reason || null,
    points: data?.points || 0,
    co2_saved: data?.co2_saved || 0,
    raw: data || {},
  };
}

export const motionValidationService = {
  async submitValidation(payload) {
    await flushQueue();

    try {
      const responseData = await submitPayload(payload);
      return {
        queued: false,
        ...normalizeSubmitResponse(responseData),
      };
    } catch (error) {
      if (!isLikelyNetworkError(error)) {
        throw error;
      }

      await enqueuePayload(payload);
      return {
        queued: true,
        status: 'queued',
        reason: 'No network connection. Validation was queued and will retry later.',
        jobId: null,
      };
    }
  },

  awaitValidationJob(jobId, timeoutMs = DEFAULT_JOB_TIMEOUT_MS) {
    return new Promise((resolve, reject) => {
      let settled = false;

      const cleanupAndResolve = (value) => {
        if (settled) {
          return;
        }

        settled = true;
        clearTimeout(timeoutId);
        unsubscribe();
        resolve(value);
      };

      const cleanupAndReject = (error) => {
        if (settled) {
          return;
        }

        settled = true;
        clearTimeout(timeoutId);
        unsubscribe();
        reject(error);
      };

      const timeoutId = setTimeout(() => {
        cleanupAndReject(new Error('Validation timed out. Please try again.'));
      }, timeoutMs);

      const ref = doc(db, VALIDATION_COLLECTION, jobId);
      const unsubscribe = onSnapshot(
        ref,
        (snapshot) => {
          if (!snapshot.exists()) {
            return;
          }

          const data = snapshot.data();
          const status = data?.status || 'pending';
          if (status === 'pending') {
            return;
          }

          cleanupAndResolve({
            jobId,
            status,
            reason: data?.reason || null,
            points: data?.points || 0,
            co2_saved: data?.co2_saved || 0,
            raw: data,
          });
        },
        (error) => {
          cleanupAndReject(error);
        }
      );
    });
  },
};
