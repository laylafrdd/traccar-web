import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSelector, useDispatch } from 'react-redux';
import maplibregl from 'maplibre-gl';
import { map } from '../core/MapView';
import StatusCard from '../../common/components/StatusCard';
import { devicesActions } from '../../store';

import { useTheme, useMediaQuery } from '@mui/material';

const MapStatusCard = () => {
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up('md'));
  const dispatch = useDispatch();
  const selectedDeviceId = useSelector((state) => state.devices.selectedId);
  const positions = useSelector((state) => state.session.positions);
  const selectedPosition = positions[selectedDeviceId];

  const [container] = useState(() => document.createElement('div'));
  const popupRef = useRef(null);

  useEffect(() => {
    if (
      selectedDeviceId &&
      selectedPosition &&
      selectedPosition.latitude !== null &&
      selectedPosition.longitude !== null &&
      desktop
    ) {
      if (!popupRef.current) {
        popupRef.current = new maplibregl.Popup({
          closeButton: true,
          closeOnClick: false,
          maxWidth: 'none',
          anchor: 'bottom',
          offset: [0, -20],
          className: 'status-card-popup',
        });
      }

      if (
        popupRef.current &&
        selectedPosition.latitude !== null &&
        selectedPosition.longitude !== null
      ) {
        popupRef.current.setLngLat([selectedPosition.longitude, selectedPosition.latitude]);
        popupRef.current.setDOMContent(container);
        popupRef.current.on('close', () => dispatch(devicesActions.selectId(null)));
        popupRef.current.addTo(map);
      }
    } else if (popupRef.current) {
      popupRef.current.remove();
      popupRef.current = null;
    }

    return () => {
      if (popupRef.current) {
        popupRef.current.remove();
      }
    };
  }, [selectedDeviceId, selectedPosition, desktop, dispatch, container]);

  // Update position if device moves
  useEffect(() => {
    if (
      popupRef.current &&
      selectedPosition &&
      selectedPosition.latitude !== null &&
      selectedPosition.longitude !== null &&
      desktop
    ) {
      popupRef.current.setLngLat([selectedPosition.longitude, selectedPosition.latitude]);
    }
    // eslint-disable-next-line @eslint-react/exhaustive-deps -- deliberately re-run only on coordinate/desktop changes, not on every selectedPosition object identity change
  }, [selectedPosition?.latitude, selectedPosition?.longitude, desktop]);

  if (
    !selectedDeviceId ||
    !selectedPosition ||
    selectedPosition.latitude === null ||
    selectedPosition.longitude === null
  ) {
    return null;
  }

  const card = (
    <StatusCard
      deviceId={selectedDeviceId}
      position={selectedPosition}
      onClose={() => dispatch(devicesActions.selectId(null))}
      isPopup={desktop}
    />
  );

  return desktop ? createPortal(card, container) : card;
};

export default MapStatusCard;
