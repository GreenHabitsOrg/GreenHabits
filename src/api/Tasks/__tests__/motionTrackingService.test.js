import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { motionTrackingService, MOTION_TRACKING_SESSION_STORAGE_KEY, MOTION_BACKGROUND_LOCATION_TASK } from '../motionTrackingService';

let mockStorage = {};
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(key => Promise.resolve(mockStorage[key] || null)),
  setItem: jest.fn((key, val) => {
    mockStorage[key] = val;
    return Promise.resolve();
  }),
  removeItem: jest.fn(key => {
    delete mockStorage[key];
    return Promise.resolve();
  }),
}));

jest.mock('expo-location', () => ({
  Accuracy: { High: 6 },
  ActivityType: { Fitness: 3 },
  hasStartedLocationUpdatesAsync: jest.fn(),
  startLocationUpdatesAsync: jest.fn(),
  stopLocationUpdatesAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

jest.mock('expo-task-manager', () => ({
  defineTask: jest.fn(),
  isTaskDefined: jest.fn(() => false),
}));

describe('motionTrackingService - Phase 2 Background Tracking', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockStorage = {};
  });

  afterEach(async () => {
    await motionTrackingService.stopTrackingSession();
  });

  describe('startTrackingSession', () => {
    it('throws error if a session is already active for another task', async () => {
      mockStorage[MOTION_TRACKING_SESSION_STORAGE_KEY] = JSON.stringify({
        sessionId: 'oldTask-123',
        taskId: 'oldTask',
        userId: 'user1',
        startedAt: 1000,
        routeTimeline: [],
        stepCount: 0,
        isMocked: false
      });

      await expect(motionTrackingService.startTrackingSession({ taskId: 'newTask', userId: 'user1' }))
        .rejects.toThrow('Another motion tracking session is already active.');
    });

    it('resumes location updates if the exact same session is active', async () => {
      mockStorage[MOTION_TRACKING_SESSION_STORAGE_KEY] = JSON.stringify({
        sessionId: 'myTask-123',
        taskId: 'myTask',
        userId: 'user1',
        startedAt: 1000,
        routeTimeline: [],
        stepCount: 0,
        isMocked: false
      });

      Location.hasStartedLocationUpdatesAsync.mockResolvedValueOnce(false);

      const session = await motionTrackingService.startTrackingSession({ taskId: 'myTask', userId: 'user1' });
      expect(session.taskId).toBe('myTask');
      expect(Location.startLocationUpdatesAsync).toHaveBeenCalled();
    });

    it('starts a new session and requests background location updates', async () => {
      Location.getCurrentPositionAsync.mockResolvedValueOnce({
        coords: { latitude: 10, longitude: 20 },
        timestamp: 2000,
      });

      const session = await motionTrackingService.startTrackingSession({ taskId: 'brandNewTask', userId: 'u1' });
      
      expect(session.taskId).toBe('brandNewTask');
      expect(session.userId).toBe('u1');
      expect(Location.startLocationUpdatesAsync).toHaveBeenCalledWith(
        MOTION_BACKGROUND_LOCATION_TASK,
        expect.objectContaining({
          showsBackgroundLocationIndicator: true,
          foregroundService: expect.any(Object)
        })
      );
      
      // Initial point is appended, testing AsyncStorage logic implicitly
      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('updateStepCount', () => {
    it('updates step count correctly', async () => {
      mockStorage[MOTION_TRACKING_SESSION_STORAGE_KEY] = JSON.stringify({
        sessionId: 'taskA-123',
        taskId: 'taskA',
        userId: 'u1',
        startedAt: 1000,
        routeTimeline: [],
        stepCount: 0,
        isMocked: false
      });

      const updated = await motionTrackingService.updateStepCount(150);
      expect(updated.stepCount).toBe(150);
      
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        MOTION_TRACKING_SESSION_STORAGE_KEY,
        expect.stringContaining('"stepCount":150')
      );
    });
  });

  describe('stopTrackingSession', () => {
    it('stops location updates and clears session from storage', async () => {
      mockStorage[MOTION_TRACKING_SESSION_STORAGE_KEY] = JSON.stringify({
        sessionId: 'taskA-123',
        taskId: 'taskA',
        userId: 'u1',
        routeTimeline: [],
      });

      Location.hasStartedLocationUpdatesAsync.mockResolvedValue(true);

      const result = await motionTrackingService.stopTrackingSession();

      expect(Location.stopLocationUpdatesAsync).toHaveBeenCalledWith(MOTION_BACKGROUND_LOCATION_TASK);
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith(MOTION_TRACKING_SESSION_STORAGE_KEY);
      expect(result.taskId).toBe('taskA'); // returns the finalized session
    });
  });
});
