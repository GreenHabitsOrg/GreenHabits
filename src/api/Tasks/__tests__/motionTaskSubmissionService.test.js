jest.mock('@env', () => ({
  FIREBASE_PROJECT_ID: 'greenhabits-627a4',
  MOTION_VALIDATION_FUNCTION_URL: '',
}), { virtual: true });

import {
  getMotionValidationIngestUrl,
  submitMotionValidationJob,
} from '../motionTaskSubmissionService';

describe('motionTaskSubmissionService R1 submit contract', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('uses ingest_task fallback endpoint from FIREBASE_PROJECT_ID', () => {
    expect(getMotionValidationIngestUrl()).toBe(
      'https://us-central1-greenhabits-627a4.cloudfunctions.net/ingest_task'
    );
  });

  test('maps legacy startArray/stopArray payload to canonical routeTimeline and returns jobId on 202', async () => {
    global.fetch.mockResolvedValue({
      status: 202,
      json: async () => ({ status: 'accepted', jobId: 'job-123' }),
    });

    const legacyPayload = {
      userId: 'u1',
      companyId: 'c1',
      taskId: 't1',
      startArray: [{ latitude: 10, longitude: 20, timestamp: 1000 }],
      stopArray: [{ latitude: 11, longitude: 21, timestamp: 2000 }],
      stepCount: 500,
      isMocked: false,
    };

    await expect(submitMotionValidationJob(legacyPayload)).resolves.toMatchObject({
      jobId: 'job-123',
      status: 'accepted',
    });

    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [calledUrl, options] = global.fetch.mock.calls[0];
    expect(calledUrl).toContain('/ingest_task');

    const sentPayload = JSON.parse(options.body);
    expect(sentPayload).toMatchObject({
      userId: 'u1',
      companyId: 'c1',
      taskId: 't1',
      taskType: 'motion',
      stepCount: 500,
      isMocked: false,
    });
    expect(sentPayload.routeTimeline).toHaveLength(2);
    expect(sentPayload.routeTimeline[0].timestamp).toBe(1000);
    expect(sentPayload.routeTimeline[1].timestamp).toBe(2000);
    expect(sentPayload.gpsStartArray).toHaveLength(1);
    expect(sentPayload.gpsStopArray).toHaveLength(1);
  });

  test('accepts canonical routeTimeline payload', async () => {
    global.fetch.mockResolvedValue({
      status: 202,
      json: async () => ({ status: 'accepted', jobId: 'job-route-1', contractVersion: 'v2' }),
    });

    const payload = {
      userId: 'u1',
      companyId: 'c1',
      taskId: 't1',
      taskType: 'motion',
      routeTimeline: [
        { latitude: 11, longitude: 21, timestamp: 2000 },
        { latitude: 10, longitude: 20, timestamp: 1000 },
      ],
      stepCount: 500,
      isMocked: false,
    };

    const result = await submitMotionValidationJob(payload);

    expect(result).toMatchObject({
      jobId: 'job-route-1',
      status: 'accepted',
      contractVersion: 'v2',
    });

    const [, options] = global.fetch.mock.calls[0];
    const sentPayload = JSON.parse(options.body);
    expect(sentPayload.routeTimeline).toHaveLength(2);
    expect(sentPayload.routeTimeline[0].timestamp).toBe(1000);
    expect(sentPayload.routeTimeline[1].timestamp).toBe(2000);
  });

  test('throws backend reason for non-202 responses', async () => {
    global.fetch.mockResolvedValue({
      status: 422,
      json: async () => ({ reason: 'Invalid taskType.' }),
    });

    const payload = {
      userId: 'u1',
      companyId: 'c1',
      taskId: 't1',
      taskType: 'motion',
      gpsStartArray: [{ latitude: 10, longitude: 20, timestamp: 1000 }],
      gpsStopArray: [{ latitude: 11, longitude: 21, timestamp: 2000 }],
      stepCount: 500,
      isMocked: false,
    };

    try {
      await submitMotionValidationJob(payload);
      throw new Error('Expected submitMotionValidationJob to throw.');
    } catch (error) {
      expect(error.message).toBe('Invalid taskType.');
      expect(error.code).toBe('backend_rejected');
      expect(error.userMessage).toBe('Invalid taskType.');
      expect(error.statusCode).toBe(422);
    }
  });

  test('throws when 202 response is missing jobId', async () => {
    global.fetch.mockResolvedValue({
      status: 202,
      json: async () => ({ status: 'accepted' }),
    });

    const payload = {
      userId: 'u1',
      companyId: 'c1',
      taskId: 't1',
      taskType: 'motion',
      gpsStartArray: [{ latitude: 10, longitude: 20, timestamp: 1000 }],
      gpsStopArray: [{ latitude: 11, longitude: 21, timestamp: 2000 }],
      stepCount: 500,
      isMocked: false,
    };

    await expect(submitMotionValidationJob(payload)).rejects.toThrow(
      'Validation request failed: missing jobId in 202 response.'
    );
  });

  test('throws network_error with user-safe message when fetch fails', async () => {
    global.fetch.mockRejectedValue(new TypeError('Failed to fetch'));

    const payload = {
      userId: 'u1',
      companyId: 'c1',
      taskId: 't1',
      taskType: 'motion',
      gpsStartArray: [{ latitude: 10, longitude: 20, timestamp: 1000 }],
      gpsStopArray: [{ latitude: 11, longitude: 21, timestamp: 2000 }],
      stepCount: 500,
      isMocked: false,
    };

    try {
      await submitMotionValidationJob(payload);
      throw new Error('Expected submitMotionValidationJob to throw.');
    } catch (error) {
      expect(error.code).toBe('network_error');
      expect(error.userMessage).toBe('No network connection. Please try again.');
      expect(error.message).toBe('No network connection. Please try again.');
    }
  });
});
