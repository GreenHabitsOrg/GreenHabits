import { ref as storageRef, uploadBytes } from 'firebase/storage';
import { doc, onSnapshot } from 'firebase/firestore';
import { storage, db } from '../../firebase_config/firebase';
import { FIREBASE_PROJECT_ID, VISUAL_INGEST_FUNCTION_URL } from '@env';

const VISUAL_JOBS_COLLECTION = 'validation_jobs';
const DEFAULT_VERDICT_TIMEOUT_MS = 90000;
const TERMINAL_STATUSES = new Set(['validated', 'rejected', 'error']);

function createVisualError(code, userMessage, metadata = {}) {
  const error = new Error(userMessage);
  error.name = 'VisualValidationError';
  error.code = code;
  error.userMessage = userMessage;
  Object.assign(error, metadata);
  return error;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function getVisualIngestUrl() {
  if (isNonEmptyString(VISUAL_INGEST_FUNCTION_URL)) {
    return VISUAL_INGEST_FUNCTION_URL.trim();
  }

  if (!isNonEmptyString(FIREBASE_PROJECT_ID)) {
    throw createVisualError(
      'config_error',
      'Missing Firebase project configuration for visual validation endpoint.'
    );
  }

  return `https://us-central1-${FIREBASE_PROJECT_ID}.cloudfunctions.net/ingest_visual_task`;
}

async function uploadImageToStorage(userId, imageUri) {
  // The real Firestore jobId only exists after the ingest call returns,
  // so the Storage path uses a client-generated upload id instead. The
  // jobId in Firestore is the source of truth — this id is only used as
  // a unique filename inside the user's folder.
  const uploadId = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const path = `visual_validations/${userId}/${uploadId}.jpg`;
  const ref = storageRef(storage, path);

  let response;
  try {
    response = await fetch(imageUri);
  } catch (error) {
    throw createVisualError('image_read_failed', 'Unable to read captured photo.', {
      cause: error,
    });
  }

  if (!response?.ok) {
    throw createVisualError('image_read_failed', 'Unable to read captured photo.', {
      statusCode: response?.status,
      statusText: response?.statusText,
    });
  }

  const arrayBuffer = await response.arrayBuffer();
  if (!arrayBuffer || arrayBuffer.byteLength === 0) {
    throw createVisualError('image_read_failed', 'Captured photo appears to be empty.');
  }

  const bytes = new Uint8Array(arrayBuffer);
  await uploadBytes(ref, bytes, { contentType: 'image/jpeg' });
  return path;
}

function base64ToUint8Array(base64) {
  const cleaned = base64.replace(/^data:[^;]+;base64,/, '').trim();
  if (!cleaned) {
    return null;
  }

  if (typeof Buffer !== 'undefined') {
    const buffer = Buffer.from(cleaned, 'base64');
    return new Uint8Array(buffer);
  }

  if (typeof atob !== 'function') {
    return null;
  }

  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let idx = 0; idx < binary.length; idx += 1) {
    bytes[idx] = binary.charCodeAt(idx);
  }
  return bytes;
}

function normalizeVerdict(rawVerdict) {
  if (!rawVerdict || typeof rawVerdict !== 'object') {
    return null;
  }

  const decision = typeof rawVerdict.decision === 'string' ? rawVerdict.decision : null;
  const confidence = Number(rawVerdict.confidence);
  const reasoning = typeof rawVerdict.reasoning === 'string' ? rawVerdict.reasoning : null;

  if (!decision || !reasoning || !Number.isFinite(confidence)) {
    return null;
  }

  return { decision, confidence, reasoning };
}

function normalizeJobUpdate(jobId, data) {
  const status = typeof data?.status === 'string' ? data.status.trim().toLowerCase() : 'pending';
  return {
    jobId,
    status: status || 'pending',
    verdict: normalizeVerdict(data?.verdict),
    errorCode: typeof data?.errorCode === 'string' ? data.errorCode : null,
    errorMessageSafe:
      typeof data?.errorMessageSafe === 'string' ? data.errorMessageSafe : null,
    raw: data || {},
  };
}

function createTimeoutUpdate(jobId) {
  return {
    jobId,
    status: 'error',
    verdict: null,
    errorCode: 'timeout',
    errorMessageSafe: 'Validation timed out. Please try again.',
    raw: { timeout: true },
  };
}

function createListenerErrorUpdate(jobId, error) {
  return {
    jobId,
    status: 'error',
    verdict: null,
    errorCode: 'listener_error',
    errorMessageSafe: 'Realtime connection failed. Please try again.',
    raw: { listenerError: error?.message || String(error || 'unknown_error') },
  };
}

export const visualValidationService = {
  /**
   * Phase 2 async submission: uploads the image to Firebase Storage,
   * then asks the backend to create a `validation_jobs/` document.
   *
   * @returns {Promise<{ jobId: string, imagePath: string }>}
   */
  async submitValidation({ userId, taskId, imageUri, taskTypeId, taskDescription }) {
    if (!isNonEmptyString(userId)) {
      throw createVisualError('invalid_payload', 'User id is required.');
    }
    if (!isNonEmptyString(taskId)) {
      throw createVisualError('invalid_payload', 'Task id is required.');
    }
    if (!isNonEmptyString(imageUri)) {
      throw createVisualError('invalid_payload', 'Image is required.');
    }
    if (!isNonEmptyString(taskTypeId) && !isNonEmptyString(taskDescription)) {
      throw createVisualError('invalid_payload', 'Task configuration is missing.');
    }

    let imagePath;
    try {
      imagePath = await uploadImageToStorage(userId.trim(), imageUri);
    } catch (error) {
      throw createVisualError(
        'upload_failed',
        'Image upload failed. Please try again.',
        { cause: error }
      );
    }

    let response;
    try {
      response = await fetch(getVisualIngestUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userId.trim(),
          taskId: taskId.trim(),
          taskTypeId: taskTypeId ? taskTypeId.trim() : undefined,
          imagePath,
          taskDescription: taskDescription ? taskDescription.trim() : undefined,
        }),
      });
    } catch (error) {
      throw createVisualError(
        'network_error',
        'No network connection. Please try again.',
        { cause: error }
      );
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok || !data?.jobId) {
      const reason =
        data?.reason ||
        data?.error ||
        `Visual validation submission failed (${response.status}).`;
      throw createVisualError('ingest_failed', reason, {
        statusCode: response.status,
        backendReason: reason,
        raw: data || {},
      });
    }

    return { jobId: data.jobId, imagePath };
  },

  /**
   * Phase 1 synchronous validation: uploads base64 payload directly.
   * Kept because TaskCard currently captures base64.
   */
  async validateImage(base64Image, taskDescription, options = {}) {
    const bytes = base64ToUint8Array(base64Image);
    if (!bytes) {
      throw createVisualError('invalid_payload', 'Captured photo is missing.');
    }

    const response = await fetch(getVisualIngestUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64: base64Image,
        taskDescription: taskDescription || '',
        mediaType: options.mediaType || 'image/jpeg',
      }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw createVisualError(
        'ingest_failed',
        data?.reason || data?.error || `Visual validation failed (${response.status}).`,
        { statusCode: response.status, raw: data || {} }
      );
    }

    const verdict = normalizeVerdict(data);
    if (!verdict) {
      throw createVisualError('invalid_response', 'Unexpected visual validation response.', {
        raw: data || {},
      });
    }
    return verdict;
  },

  /**
   * Subscribe to real-time verdict updates on a visual validation job.
   * Mirrors `motionValidationService.subscribeToValidationJob` so callers
   * can use the same mental model across walking and visual validation.
   *
   * @returns {() => void} cleanup function
   */
  subscribeToVerdict(jobId, onUpdate, options = {}) {
    if (typeof jobId !== 'string' || !jobId.trim()) {
      throw new Error('A valid jobId is required to subscribe to verdict updates.');
    }
    if (typeof onUpdate !== 'function') {
      throw new Error('onUpdate callback is required.');
    }

    const timeoutMs =
      Number.isFinite(options.timeoutMs) && options.timeoutMs > 0
        ? options.timeoutMs
        : DEFAULT_VERDICT_TIMEOUT_MS;

    let isActive = true;
    let timeoutId = null;
    let unsubscribeSnapshot = () => {};

    const cleanup = () => {
      if (!isActive) return;
      isActive = false;
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      unsubscribeSnapshot();
    };

    const emit = (update) => {
      if (!isActive) return;
      try {
        onUpdate(update);
      } catch (callbackError) {
        console.error('Visual verdict callback failed:', callbackError);
      }
      if (TERMINAL_STATUSES.has(update.status)) {
        cleanup();
      }
    };

    timeoutId = setTimeout(() => {
      emit(createTimeoutUpdate(jobId));
    }, timeoutMs);

    const ref = doc(db, VISUAL_JOBS_COLLECTION, jobId);
    unsubscribeSnapshot = onSnapshot(
      ref,
      (snapshot) => {
        if (!isActive || !snapshot.exists()) return;
        emit(normalizeJobUpdate(jobId, snapshot.data()));
      },
      (error) => {
        emit(createListenerErrorUpdate(jobId, error));
      }
    );

    return cleanup;
  },

  /**
   * Convenience wrapper: submit + await the terminal verdict in one call.
   * Resolves with the normalized job update once status is terminal.
   */
  awaitVerdict(params, options = {}) {
    return new Promise((resolve, reject) => {
      let cleanup = null;
      let settled = false;

      const settle = (fn, value) => {
        if (settled) return;
        settled = true;
        if (cleanup) cleanup();
        fn(value);
      };

      this.submitValidation(params)
        .then(({ jobId, imagePath }) => {
          cleanup = this.subscribeToVerdict(
            jobId,
            (update) => {
              if (!TERMINAL_STATUSES.has(update.status)) return;
              if (update.status === 'error') {
                settle(reject, new Error(update.errorMessageSafe || 'Validation failed.'));
                return;
              }
              settle(resolve, { ...update, imagePath });
            },
            options
          );
        })
        .catch((error) => settle(reject, error));
    });
  },
};
