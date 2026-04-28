import { FIREBASE_PROJECT_ID, VISUAL_VALIDATION_FUNCTION_URL } from '@env';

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

export function getVisualValidationUrl() {
  if (isNonEmptyString(VISUAL_VALIDATION_FUNCTION_URL)) {
    return VISUAL_VALIDATION_FUNCTION_URL.trim();
  }

  if (!isNonEmptyString(FIREBASE_PROJECT_ID)) {
    throw createVisualError(
      'config_error',
      'Missing Firebase project configuration for visual validation endpoint.'
    );
  }

  return `https://us-central1-${FIREBASE_PROJECT_ID}.cloudfunctions.net/validate_visual_task`;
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

  return {
    decision,
    confidence,
    reasoning,
  };
}

export const visualValidationService = {
  async validateImage(imageBase64, taskDescription, options = {}) {
    if (!isNonEmptyString(imageBase64)) {
      throw createVisualError('invalid_payload', 'Image data is missing.');
    }
    if (!isNonEmptyString(taskDescription)) {
      throw createVisualError('invalid_payload', 'Task description is missing.');
    }

    const payload = {
      imageBase64,
      taskDescription,
    };
    if (isNonEmptyString(options.mediaType)) {
      payload.mediaType = options.mediaType.trim();
    }

    let response;
    try {
      response = await fetch(getVisualValidationUrl(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      throw createVisualError('network_error', 'No network connection. Please try again.', {
        cause: error,
      });
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const reason =
        data?.reason ||
        data?.error ||
        `Visual validation failed (${response.status}).`;
      throw createVisualError('backend_rejected', reason, {
        statusCode: response.status,
        backendReason: reason,
        raw: data || {},
      });
    }

    const verdict = normalizeVerdict(data?.verdict);
    if (!verdict) {
      throw createVisualError(
        'malformed_response',
        'Visual validation response was not in the expected shape.',
        { raw: data || {} }
      );
    }

    return verdict;
  },
};
