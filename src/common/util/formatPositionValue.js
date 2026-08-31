import {
  formatAlarm,
  formatAltitude,
  formatBoolean,
  formatCoordinate,
  formatCourse,
  formatDistance,
  formatNumber,
  formatNumericHours,
  formatPercentage,
  formatSpeed,
  formatTime,
  formatTemperature,
  formatVoltage,
  formatVolume,
  formatConsumption,
} from './formatter';
import { speedToKnots } from './converter';

const formatPositionValue = (position, key, options) => {
  const {
    t,
    positionAttributes,
    distanceUnit,
    altitudeUnit,
    speedUnit,
    volumeUnit,
    coordinateFormat,
  } = options;

  const value = position.hasOwnProperty(key) ? position[key] : position.attributes[key];

  if (value == null) return null;

  switch (key) {
    case 'fixTime':
    case 'deviceTime':
    case 'serverTime':
      return formatTime(value, 'seconds');
    case 'latitude':
      return formatCoordinate('latitude', value, coordinateFormat);
    case 'longitude':
      return formatCoordinate('longitude', value, coordinateFormat);
    case 'obdSpeed':
      return formatSpeed(speedToKnots(value, 'kmh'), speedUnit, t);
    case 'course':
      return formatCourse(value);
    case 'altitude':
      return formatAltitude(value, altitudeUnit, t);
    case 'fuelConsumption':
      return formatConsumption(value, t);
    case 'coolantTemp':
      return formatTemperature(value);
    case 'alarm':
      return formatAlarm(value, t);
    case 'address':
      return value || '';
    case 'geofenceIds':
      return Array.isArray(value) ? value.join(', ') : value || '';
    default:
      switch (positionAttributes[key]?.dataType) {
        case 'speed':
          return formatSpeed(value, speedUnit, t);
        case 'distance':
          return formatDistance(value, distanceUnit, t);
        case 'voltage':
          return formatVoltage(value, t);
        case 'percentage':
          return formatPercentage(value);
        case 'volume':
          return formatVolume(value, volumeUnit, t);
        case 'hours':
          return formatNumericHours(value, t);
        default:
          if (typeof value === 'number') return formatNumber(value);
          if (typeof value === 'boolean') return formatBoolean(value, t);
          return value || '';
      }
  }
};

export default formatPositionValue;
