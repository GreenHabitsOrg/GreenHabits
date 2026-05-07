import { Accelerometer } from 'expo-sensors';

const DEFAULT_OPTIONS = {
  sampleRateMs: 30,
  minStepIntervalMs: 360,
  highPassAlpha: 0.9,
  minStepThreshold: 0.48,
  emaAlpha: 0.85,
  varianceAlpha: 0.85,
  stdDevMultiplier: 1.05,
};

export function createRealtimeStepDetector({ onStep, options = {} } = {}) {
  const settings = { ...DEFAULT_OPTIONS, ...options };
  let subscription = null;
  let gravity = { x: 0, y: 0, z: 0 };
  let ema = 0;
  let variance = 0;
  let lastStepAt = 0;
  let prevMagnitude = null;
  let prevPrevMagnitude = null;

  const reset = () => {
    gravity = { x: 0, y: 0, z: 0 };
    ema = 0;
    variance = 0;
    lastStepAt = 0;
    prevMagnitude = null;
    prevPrevMagnitude = null;
  };

  const handleSample = (sample) => {
    if (!sample) {
      return;
    }

    const x = Number(sample.x);
    const y = Number(sample.y);
    const z = Number(sample.z);

    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
      return;
    }

    const alpha = settings.highPassAlpha;
    gravity.x = alpha * gravity.x + (1 - alpha) * x;
    gravity.y = alpha * gravity.y + (1 - alpha) * y;
    gravity.z = alpha * gravity.z + (1 - alpha) * z;

    const linearX = x - gravity.x;
    const linearY = y - gravity.y;
    const linearZ = z - gravity.z;

    const magnitude = Math.sqrt(
      linearX * linearX +
      linearY * linearY +
      linearZ * linearZ
    );

    ema = ema * settings.emaAlpha + magnitude * (1 - settings.emaAlpha);
    const delta = magnitude - ema;
    variance = variance * settings.varianceAlpha + delta * delta * (1 - settings.varianceAlpha);

    const stdDev = Math.sqrt(variance);
    const dynamicThreshold = Math.max(
      settings.minStepThreshold,
      ema + stdDev * settings.stdDevMultiplier
    );
    const now = Date.now();
    if (
      prevPrevMagnitude !== null &&
      prevMagnitude !== null &&
      prevMagnitude > prevPrevMagnitude &&
      prevMagnitude > magnitude &&
      prevMagnitude > dynamicThreshold &&
      now - lastStepAt >= settings.minStepIntervalMs
    ) {
      lastStepAt = now;
      if (typeof onStep === 'function') {
        onStep();
      }
    }

    prevPrevMagnitude = prevMagnitude;
    prevMagnitude = magnitude;
  };

  const start = async () => {
    if (subscription) {
      return true;
    }

    const available = await Accelerometer.isAvailableAsync();
    if (!available) {
      return false;
    }

    Accelerometer.setUpdateInterval(settings.sampleRateMs);
    subscription = Accelerometer.addListener(handleSample);
    return true;
  };

  const stop = () => {
    if (subscription) {
      subscription.remove();
      subscription = null;
    }
    reset();
  };

  return { start, stop, reset };
}
