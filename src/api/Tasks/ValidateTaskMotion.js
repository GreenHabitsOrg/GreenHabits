'use strict';

/**
 * ESG Task Motion Validator
 *
 * Architectural Rules enforced:
 *  - Thin Client + Cloud Arbitrator: All math/validation in this function.
 *  - Zero Data Retention (ZDR/GDPR): Raw GPS arrays and Base64 images are NEVER
 *    written to Firestore. They are held in RAM for processing only.
 *  - Stateless: No module-level mutable state.
 */

const admin = require('firebase-admin');
const functions = require('firebase-functions');
const axios = require('axios');

// ─── Constants ────────────────────────────────────────────────────────────────
const MAX_SPEED_KMH = 30;
const EARTH_RADIUS_KM = 6371;
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

// ─── Geo Helpers ──────────────────────────────────────────────────────────────

/**
 * Haversine distance in kilometres between two GPS points.
 * @param {{lat: number, lng: number}} a
 * @param {{lat: number, lng: number}} b
 * @returns {number} distance in km
 */
function haversineKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const chord =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(chord));
}

// ─── Validation Layer ─────────────────────────────────────────────────────────

/**
 * Validates and analyses a GPS array.
 * Throws firebase-functions HttpsError on any violation.
 *
 * @param {Array} gpsData
 * @returns {{ totalDistanceMeters: number, validatedDurationSeconds: number }}
 */
function validateGps(gpsData) {
  const { HttpsError } = functions.https;

  if (!Array.isArray(gpsData) || gpsData.length === 0) {
    throw new HttpsError(
      'invalid-argument',
      'Invalid payload: GPS array cannot be empty.'
    );
  }

  for (const point of gpsData) {
    if (
      point.lat === null ||
      point.lat === undefined ||
      point.lng === null ||
      point.lng === undefined ||
      typeof point.timestamp !== 'number'
    ) {
      throw new HttpsError(
        'invalid-argument',
        'Invalid payload: Missing or corrupted GPS data.'
      );
    }
  }

  // Sort by timestamp to handle any out-of-order segments
  const sorted = [...gpsData].sort((a, b) => a.timestamp - b.timestamp);

  let totalDistanceKm = 0;

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];

    const distKm = haversineKm(prev, curr);
    const deltaSec = (curr.timestamp - prev.timestamp) / 1000;

    if (deltaSec > 0) {
      const speedKmh = (distKm / deltaSec) * 3600;
      if (speedKmh > MAX_SPEED_KMH) {
        throw new HttpsError(
          'invalid-argument',
          'Motion validation failed: Speed exceeds 30km/h threshold. Potential spoofing detected.'
        );
      }
    }

    totalDistanceKm += distKm;
  }

  const totalDistanceMeters = totalDistanceKm * 1000;
  const validatedDurationSeconds =
    (sorted[sorted.length - 1].timestamp - sorted[0].timestamp) / 1000;

  return { totalDistanceMeters, validatedDurationSeconds };
}

// ─── External AI Visual Verification ─────────────────────────────────────────

/**
 * Sends the evidence image (base64) to the OpenRouter AI API for visual
 * verification. The base64 string is consumed here in RAM and NEVER persisted.
 *
 * @param {string} evidenceImage - Base64-encoded image string
 * @returns {Promise<boolean>} Whether AI assessed the evidence as valid
 */
async function verifyImageWithAI(evidenceImage) {
  const response = await axios.post(OPENROUTER_URL, {
    model: 'openai/gpt-4o',
    messages: [
      {
        role: 'user',
        content: 'Verify this ESG activity evidence.',
        image_url: `data:image/jpeg;base64,${evidenceImage}`,
      },
    ],
  });

  try {
    const parsed = JSON.parse(
      response.data.choices[0].message.content
    );
    return parsed.valid === true;
  } catch {
    return false;
  }
}

// ─── Orchestrator Entry Point ─────────────────────────────────────────────────

/**
 * Firebase HTTPS Callable — ESG Task Motion Validator.
 *
 * Accepts: { userId, taskId, gpsData, evidenceImage }
 * Persists: { totalDistanceMeters, validatedDurationSeconds, esgVerified }
 *           NOTE: gpsData and evidenceImage are NEVER written to Firestore (ZDR).
 */
const validateTaskMotion = functions.https.onCall(async (data) => {
  const { userId, taskId, gpsData, evidenceImage } = data;

  // ── 1. GPS Anti-Cheat Validation (throws on failure) ──────────────────────
  const { totalDistanceMeters, validatedDurationSeconds } = validateGps(gpsData);

  // ── 2. AI Visual Evidence Verification (RAM only — no persistence) ────────
  const esgVerified = await verifyImageWithAI(evidenceImage);

  // ── 3. Persist ONLY aggregated ESG summary — Zero Data Retention ──────────
  //    Raw gpsData and evidenceImage are deliberately excluded.
  const esgSummary = {
    userId,
    taskId,
    totalDistanceMeters,
    validatedDurationSeconds,
    esgVerified,
    verifiedAt: Date.now(),
  };

  const db = admin.firestore();
  await db
    .collection('esgVerifications')
    .doc(`${userId}_${taskId}`)
    .set(esgSummary);

  return esgSummary;
});

module.exports = { validateTaskMotion };
