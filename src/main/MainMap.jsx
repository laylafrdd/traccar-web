import { useCallback, useState } from 'react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useDispatch, useSelector } from 'react-redux';
import MapViewComponent from '../map/core/MapView';
import MapSelectedDevice from '../map/main/MapSelectedDevice';
import MapAccuracy from '../map/main/MapAccuracy';
import MapGeofence from '../map/MapGeofence';
import MapCurrentLocation from '../map/MapCurrentLocation';
import MapFullscreen from '../map/MapFullscreen';
import PoiMap from '../map/main/PoiMap';
import MapPadding from '../map/MapPadding';
import { devicesActions } from '../store';
import MapDefaultCamera from '../map/main/MapDefaultCamera';
import MapLiveRoutes from '../map/main/MapLiveRoutes';
import MapPositions from '../map/MapPositions';
import MapStatusCard from '../map/main/MapStatusCard';
import MapOverlay from '../map/overlay/MapOverlay';
import MapGeocoder from '../map/control/MapGeocoder';
import MapScale from '../map/MapScale';
import MapRuler from '../map/control/MapRuler';
import MapNotification from '../map/control/MapNotification';
import useFeatures from '../common/util/useFeatures';

const MainMap = ({
  filteredPositions,
  selectedPosition,
  onEventsClick,
  showStatusCard = true,
  fullscreen = false,
  onToggleFullscreen,
}) => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const desktop = useMediaQuery(theme.breakpoints.up('md'));

  const eventsAvailable = useSelector((state) => !!state.events.items.length);

  const features = useFeatures();

  const [rulerActive, setRulerActive] = useState(false);

  const onMarkerClick = useCallback(
    (_, deviceId) => {
      dispatch(devicesActions.selectId(deviceId));
    },
    [dispatch],
  );

  const positions = useSelector((state) => state.session.positions);
  const positionList = Object.values(positions);

  return (
    <>
      <MapViewComponent>
        <MapOverlay />
        <MapGeofence />
        <MapAccuracy positions={filteredPositions.length > 0 ? filteredPositions : positionList} />
        <MapLiveRoutes
          deviceIds={(filteredPositions.length > 0 ? filteredPositions : positionList).map(
            (p) => p.deviceId,
          )}
        />
        <MapPositions
          id="main-map-positions"
          positions={filteredPositions.length > 0 ? filteredPositions : positionList}
          onMarkerClick={onMarkerClick}
          selectedPosition={selectedPosition}
          showStatus
          disabled={rulerActive}
        />
        <MapDefaultCamera filteredPositions={filteredPositions} />
        <MapSelectedDevice />
        {showStatusCard && <MapStatusCard />}
        <PoiMap />
        <MapRuler positions={filteredPositions} onActiveChange={setRulerActive} />
        {!features.disableEvents && (
          <MapNotification enabled={eventsAvailable} onClick={onEventsClick} />
        )}
      </MapViewComponent>
      <MapScale />
      <MapCurrentLocation />
      {onToggleFullscreen && (
        <MapFullscreen fullscreen={fullscreen} onToggle={onToggleFullscreen} />
      )}
      <MapGeocoder />
      {desktop && (
        <MapPadding
          start={
            parseInt(theme.dimensions.drawerWidthDesktop, 10) + parseInt(theme.spacing(1.5), 10)
          }
        />
      )}
    </>
  );
};

export default MainMap;
