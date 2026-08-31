import { useSelector } from 'react-redux';
import { Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import formatPositionValue from '../util/formatPositionValue';
import { useAttributePreference, usePreference } from '../util/preferences';
import { useTranslation } from './LocalizationProvider';
import { useDeviceReadonly } from '../util/permissions';
import usePositionAttributes from '../attributes/usePositionAttributes';
import AddressValue from './AddressValue';
import GeofencesValue from './GeofencesValue';
import DriverValue from './DriverValue';

const PositionValue = ({ position, property, attribute }) => {
  const t = useTranslation();

  const deviceReadonly = useDeviceReadonly();
  const positionAttributes = usePositionAttributes(t);

  const device = useSelector((state) => state.devices.items[position.deviceId]);

  const key = property || attribute;
  const value = property ? position[property] : position.attributes[attribute];

  const distanceUnit = useAttributePreference('distanceUnit');
  const altitudeUnit = useAttributePreference('altitudeUnit');
  const speedUnit = useAttributePreference('speedUnit');
  const volumeUnit = useAttributePreference('volumeUnit');
  const coordinateFormat = usePreference('coordinateFormat');

  const formatValue = () =>
    formatPositionValue(position, key, {
      t,
      positionAttributes,
      distanceUnit,
      altitudeUnit,
      speedUnit,
      volumeUnit,
      coordinateFormat,
    });

  if (key === 'address') {
    return (
      <AddressValue
        latitude={position.latitude}
        longitude={position.longitude}
        originalAddress={value}
        updateWhenEmpty
      />
    );
  }

  if (value == null) {
    return '';
  }

  switch (key) {
    case 'image':
    case 'video':
    case 'audio':
      return device ? (
        <Link href={`/api/media/${device.uniqueId}/${value}`} target="_blank">
          {value}
        </Link>
      ) : (
        value
      );
    case 'totalDistance':
    case 'hours':
      return (
        <>
          {formatValue(value)}
          &nbsp;&nbsp;
          {!deviceReadonly && (
            <Link
              component={RouterLink}
              underline="none"
              to={`/settings/accumulators/${position.deviceId}`}
            >
              &#9881;
            </Link>
          )}
        </>
      );
    case 'network':
      return (
        <Link component={RouterLink} underline="none" to={`/network/${position.id}`}>
          {t('sharedInfoTitle')}
        </Link>
      );
    case 'geofenceIds':
      return <GeofencesValue geofenceIds={value} />;
    case 'driverUniqueId':
      return <DriverValue driverUniqueId={value} />;
    default:
      return formatValue(value);
  }
};

export default PositionValue;
