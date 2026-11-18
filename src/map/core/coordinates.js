export const hasValidCoordinates = ({ latitude, longitude } = {}) =>
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  latitude >= -90 &&
  latitude <= 90 &&
  longitude >= -180 &&
  longitude <= 180;

export const hasValidBounds = (bbox) => {
  if (!Array.isArray(bbox) || bbox.length !== 4) {
    return false;
  }
  const [west, south, east, north] = bbox;
  return (
    Number.isFinite(west) &&
    Number.isFinite(south) &&
    Number.isFinite(east) &&
    Number.isFinite(north) &&
    west >= -180 &&
    west <= 180 &&
    east >= -180 &&
    east <= 180 &&
    south >= -90 &&
    south <= 90 &&
    north >= -90 &&
    north <= 90 &&
    west <= east &&
    south <= north
  );
};

export const isUsableMapPosition = (position) =>
  hasValidCoordinates(position) && (position.latitude !== 0 || position.longitude !== 0);
