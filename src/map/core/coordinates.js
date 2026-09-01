export const hasValidCoordinates = ({ latitude, longitude } = {}) =>
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  latitude >= -90 &&
  latitude <= 90 &&
  longitude >= -180 &&
  longitude <= 180;

export const isUsableMapPosition = (position) =>
  hasValidCoordinates(position) && (position.latitude !== 0 || position.longitude !== 0);
