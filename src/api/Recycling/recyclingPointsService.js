export const fetchRecyclingPoints = async ({ lat, lng }) => {
  // Return empty points to fall back to the local SAMPLE_LOCATIONS
  return {
    points: [],
    fromCache: false,
    isStale: false,
    fallbackUsed: false,
  };
};
