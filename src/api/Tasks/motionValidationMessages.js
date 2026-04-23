export const MOTION_VALIDATION_MESSAGES = {
  // Backend Rejections (Orchestrator)
  'distance_too_short': 'Trip too short. Minimum 50 meters is required for ESG reporting.',
  'no_steps_detected': 'No steps detected. Please ensure pedometer tracking is enabled.',
  'steps_per_km_too_low': 'Step density too low for walking. Please verify tracking data.',
  'speed_too_high': 'Speed too high, please select biking/driving for this trip.',
  'mocked_gps_detected': 'Mocked GPS detected. Invalid for ESG reporting.',
  
  // Backend Errors (Ingest / Orchestrator)
  'method_not_allowed': 'Method not allowed. Please update your app.',
  'malformed_json': 'Failed to submit data due to format issues.',
  'invalid_payload': 'Invalid trip data format. Please try tracking again.',
  'internal_error': 'Internal validation error. Please try again later.',
  
  // Client/Network Errors
  'network_error': 'No network connection. Please try again or wait for automatic retry.',
  'backend_rejected': 'Validation request was rejected by the server.',
  'malformed_response': 'Server returned an unexpected response. Please try again.',
  'timeout': 'Validation timed out. Please try again.',
  'listener_error': 'Realtime connection failed. Please try again.',
  
  // Fallbacks
  'active_session_exists': 'Another motion tracking session is already active.',
  'config_error': 'App configuration error.'
};

export function getPolishedMessage(code, fallbackMessage) {
  if (code && MOTION_VALIDATION_MESSAGES[code]) {
    return MOTION_VALIDATION_MESSAGES[code];
  }
  return fallbackMessage || 'An unknown error occurred during validation.';
}
