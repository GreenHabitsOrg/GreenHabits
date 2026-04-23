jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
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

function makeSnapshot(statusPayload) {
  return {
    exists: () => true,
    data: () => statusPayload,
  };
}

describe('motionValidationService R2 listener contract', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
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

    const result = await motionValidationService.submitValidation({
      userId: 'u1',
      companyId: 'c1',
      taskId: 't1',
      startArray: [{ latitude: 10, longitude: 20, timestamp: 1000 }],
      stopArray: [{ latitude: 11, longitude: 21, timestamp: 2000 }],
      stepCount: 500,
      isMocked: false,
    });

    expect(result.queued).toBe(true);
    expect(result.status).toBe('queued');
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
  });
});
