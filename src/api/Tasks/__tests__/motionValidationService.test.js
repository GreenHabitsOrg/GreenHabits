jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));

const mockNetInfoAddEventListener = jest.fn();
const mockNetInfoFetch = jest.fn();

jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: {
    addEventListener: (...args) => mockNetInfoAddEventListener(...args),
    fetch: (...args) => mockNetInfoFetch(...args),
  },
}));

jest.mock('../../../firebase_config/firebase', () => ({
  db: {},
}));

jest.mock('@env', () => ({
  FIREBASE_PROJECT_ID: 'greenhabits-627a4',
  MOTION_VALIDATION_FUNCTION_URL: 'https://example.com/function',
}), { virtual: true });

jest.mock('firebase/firestore', () => ({
  doc: jest.fn((db, collectionName, docId) => ({ db, collectionName, docId })),
  onSnapshot: jest.fn(),
}));

import { motionValidationService } from '../motionValidationService';
import { onSnapshot } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MOTION_QUEUE_STORAGE_KEY = 'motion_validation_queue_v1';
const RECONNECT_FLUSH_DELAY_MS = 750;

function createValidPayload() {
  return {
    userId: 'u1',
    companyId: 'c1',
    taskId: 't1',
    taskType: 'motion',
    routeTimeline: [
      { latitude: 10, longitude: 20, timestamp: 1000 },
      { latitude: 11, longitude: 21, timestamp: 2000 },
    ],
    stepCount: 500,
    isMocked: false,
  };
}

async function flushPromises() {
  await Promise.resolve();
  await Promise.resolve();
}

function makeSnapshot(statusPayload) {
  return {
    exists: () => true,
    data: () => statusPayload,
  };
}

describe('motionValidationService R2 listener contract', () => {
  let storage;
  let netInfoListener;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();

    storage = {};
    netInfoListener = null;

    global.fetch = jest.fn();

    AsyncStorage.getItem.mockImplementation(async (key) =>
      Object.prototype.hasOwnProperty.call(storage, key) ? storage[key] : null
    );
    AsyncStorage.setItem.mockImplementation(async (key, value) => {
      storage[key] = value;
    });

    mockNetInfoAddEventListener.mockImplementation((listener) => {
      netInfoListener = listener;
      return jest.fn();
    });
    mockNetInfoFetch.mockResolvedValue({
      isConnected: false,
      isInternetReachable: false,
    });

    jest.spyOn(console, 'info').mockImplementation(() => {});

    motionValidationService.stopQueueAutoRetry();
  });

  afterEach(() => {
    motionValidationService.stopQueueAutoRetry();
    jest.restoreAllMocks();
  });

  test('subscribeToValidationJob emits pending/validating/validated and auto-cleans up', () => {
    const updates = [];
    const unsubscribe = jest.fn();
    let nextCallback;

    onSnapshot.mockImplementation((ref, onNext) => {
      nextCallback = onNext;
      return unsubscribe;
    });

    const cleanup = motionValidationService.subscribeToValidationJob(
      'job-123',
      (update) => updates.push(update),
      { timeoutMs: 10000 }
    );

    nextCallback(makeSnapshot({ status: 'pending' }));
    nextCallback(makeSnapshot({ status: 'validating' }));
    nextCallback(
      makeSnapshot({
        status: 'validated',
        result: {
          version: 'v2',
          status: 'validated',
          code: 'validated',
          message: 'Validation completed successfully.',
          metrics: {
            pointsEarned: 12,
            co2SavedKg: 1.5,
            distanceKm: 2.1,
            durationHours: 0.4,
            averageSpeedKmh: 5.25,
            stepsPerKm: 2200,
            stepCount: 4620,
          },
        },
      })
    );

    // Should be ignored after terminal status auto-cleanup
    nextCallback(makeSnapshot({ status: 'rejected', rejectionReason: 'too fast' }));

    expect(updates.map((update) => update.status)).toEqual(['pending', 'validating', 'validated']);
    expect(updates[2].pointsEarned).toBe(12);
    expect(updates[2].co2SavedKg).toBe(1.5);
    expect(updates[2].resultCode).toBe('validated');
    expect(updates[2].distanceKm).toBe(2.1);
    expect(unsubscribe).toHaveBeenCalledTimes(1);

    // Idempotent cleanup
    cleanup();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  test('subscribeToValidationJob emits timeout error and unsubscribes', () => {
    jest.useFakeTimers();

    const updates = [];
    const unsubscribe = jest.fn();

    onSnapshot.mockImplementation(() => unsubscribe);

    motionValidationService.subscribeToValidationJob(
      'job-timeout',
      (update) => updates.push(update),
      { timeoutMs: 1000 }
    );

    jest.advanceTimersByTime(1000);

    expect(updates).toHaveLength(1);
    expect(updates[0].status).toBe('error');
    expect(updates[0].errorCode).toBe('timeout');
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  test('awaitValidationJob resolves on validated and maps normalized fields', async () => {
    const unsubscribe = jest.fn();
    let nextCallback;

    onSnapshot.mockImplementation((ref, onNext) => {
      nextCallback = onNext;
      return unsubscribe;
    });

    const promise = motionValidationService.awaitValidationJob('job-ok', 10000);

    nextCallback(makeSnapshot({ status: 'pending' }));
    nextCallback(
      makeSnapshot({
        status: 'validated',
        result: {
          version: 'v2',
          status: 'validated',
          code: 'validated',
          message: 'Validation completed successfully.',
          metrics: {
            pointsEarned: 25,
            co2SavedKg: 3.4,
          },
        },
      })
    );

    await expect(promise).resolves.toMatchObject({
      jobId: 'job-ok',
      status: 'validated',
      points: 25,
      co2_saved: 3.4,
    });

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  test('awaitValidationJob rejects when listener times out', async () => {
    jest.useFakeTimers();

    const unsubscribe = jest.fn();
    onSnapshot.mockImplementation(() => unsubscribe);

    const promise = motionValidationService.awaitValidationJob('job-timeout-await', 1000);

    jest.advanceTimersByTime(1000);

    await expect(promise).rejects.toThrow('Validation timed out. Please try again.');
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  test('submitValidation queues payload when submit fails with network_error', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    const result = await motionValidationService.submitValidation(createValidPayload());

    expect(result.queued).toBe(true);
    expect(result.status).toBe('queued');
    expect(result.reason).toContain('retry automatically');
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);

    const queue = JSON.parse(storage[MOTION_QUEUE_STORAGE_KEY]);
    expect(queue).toHaveLength(1);
    expect(queue[0].state).toBe('queued');
    expect(queue[0].attemptCount).toBe(0);
  });

  test('auto-flushes queued payload when internet reconnects', async () => {
    jest.useFakeTimers();

    global.fetch = jest
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValue({
        status: 202,
        json: async () => ({
          status: 'accepted',
          jobId: 'job-after-reconnect',
        }),
      });

    const result = await motionValidationService.submitValidation(createValidPayload());

    expect(result.queued).toBe(true);
    expect(typeof netInfoListener).toBe('function');

    netInfoListener({ isConnected: false, isInternetReachable: false });
    netInfoListener({ isConnected: true, isInternetReachable: true });

    jest.advanceTimersByTime(RECONNECT_FLUSH_DELAY_MS + 50);
    await flushPromises();
    await motionValidationService.flushQueuedValidations({ trigger: 'phase6_reconnect_assert' });

    expect(global.fetch).toHaveBeenCalledTimes(2);

    const queueStatus = await motionValidationService.getOfflineQueueStatus();
    expect(queueStatus.activeCount).toBe(0);
    expect(queueStatus.failedTerminalCount).toBe(0);
  });

  test('applies backoff and marks queue item failed-terminal after max retries', async () => {
    jest.useFakeTimers();

    global.fetch = jest.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    await motionValidationService.submitValidation(createValidPayload());
    await motionValidationService.flushQueuedValidations({ trigger: 'phase6_retry_1' });

    let queue = JSON.parse(storage[MOTION_QUEUE_STORAGE_KEY]);
    expect(queue).toHaveLength(1);
    expect(queue[0].state).toBe('queued');
    expect(queue[0].attemptCount).toBe(1);
    expect(queue[0].nextAttemptAt).toBeGreaterThan(Date.now());

    await motionValidationService.flushQueuedValidations({ trigger: 'phase6_retry_2' });
    expect(global.fetch).toHaveBeenCalledTimes(2);

    queue = JSON.parse(storage[MOTION_QUEUE_STORAGE_KEY]);
    queue[0].attemptCount = 4;
    queue[0].nextAttemptAt = Date.now() - 1;
    storage[MOTION_QUEUE_STORAGE_KEY] = JSON.stringify(queue);

    await motionValidationService.flushQueuedValidations({ trigger: 'phase6_retry_limit' });

    const queueStatus = await motionValidationService.getOfflineQueueStatus();
    expect(queueStatus.activeCount).toBe(0);
    expect(queueStatus.failedTerminalCount).toBe(1);

    queue = JSON.parse(storage[MOTION_QUEUE_STORAGE_KEY]);
    expect(queue[0].state).toBe('failed-terminal');
    expect(queue[0].terminalReason).toBe('max_retries_exceeded');
  });

  test('marks very old queued item as failed-terminal without submitting', async () => {
    const now = Date.now();
    storage[MOTION_QUEUE_STORAGE_KEY] = JSON.stringify([
      {
        id: 'stale-item',
        payload: createValidPayload(),
        state: 'queued',
        queuedAt: now - (24 * 60 * 60 * 1000 + 1000),
        nextAttemptAt: now,
        attemptCount: 0,
        lastAttemptAt: null,
        terminalAt: null,
        terminalReason: null,
        lastErrorCode: null,
        lastErrorMessage: null,
      },
    ]);

    await motionValidationService.flushQueuedValidations({ trigger: 'phase6_stale' });

    expect(global.fetch).not.toHaveBeenCalled();

    const queueStatus = await motionValidationService.getOfflineQueueStatus();
    expect(queueStatus.activeCount).toBe(0);
    expect(queueStatus.failedTerminalCount).toBe(1);

    const queue = JSON.parse(storage[MOTION_QUEUE_STORAGE_KEY]);
    expect(queue[0].state).toBe('failed-terminal');
    expect(queue[0].terminalReason).toBe('stale_item');
  });
});
