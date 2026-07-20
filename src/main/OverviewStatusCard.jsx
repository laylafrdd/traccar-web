import { useEffect, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import maplibregl from 'maplibre-gl';
import { map } from '../map/core/MapView';
import { Card, Typography, IconButton, Box, Button } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import CloseIcon from '@mui/icons-material/Close';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import HistoryIcon from '@mui/icons-material/History';
import KeyIcon from '@mui/icons-material/Key';
import SignalCellularAltIcon from '@mui/icons-material/SignalCellularAlt';
import BatteryStdIcon from '@mui/icons-material/BatteryStd';
import TimelineIcon from '@mui/icons-material/Timeline';

import { useTranslation } from '../common/components/LocalizationProvider';
import AddressValue from '../common/components/AddressValue';
import { useRestriction } from '../common/util/permissions';
import { useAttributePreference } from '../common/util/preferences';
import { formatDistance } from '../common/util/formatter';

const useStyles = makeStyles()((theme) => ({
  root: {
    pointerEvents: 'none',
    position: 'fixed',
    zIndex: 1201,
    left: '50%',
    bottom: theme.spacing(3),
    transform: 'translateX(-50%)',
  },
  card: {
    pointerEvents: 'auto',
    width: 320,
    borderRadius: '12px',
    boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
    backgroundColor: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: "'Poppins', sans-serif",
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '16px 16px 8px 16px',
    position: 'relative',
  },
  vehicleIconBox: {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    border: '1px solid #104437',
    backgroundColor: '#f6fdf3',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '12px',
    flexShrink: 0,
  },
  headerInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  deviceName: {
    fontWeight: 700,
    fontSize: '0.9rem',
    color: '#1a1a1a',
    fontFamily: "'Poppins', sans-serif",
    letterSpacing: '0.02em',
  },
  statusLine: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.65rem',
    fontWeight: 600,
    marginTop: '2px',
    textTransform: 'uppercase',
  },
  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#5FC63F',
  },
  locationBox: {
    backgroundColor: '#f8f8f8',
    borderRadius: '8px',
    padding: '12px',
    margin: '8px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  miniLabel: {
    fontSize: '0.55rem',
    color: '#aaa',
    textTransform: 'uppercase',
    fontWeight: 500,
    letterSpacing: '0.05em',
    marginBottom: '2px',
  },
  addressText: {
    fontSize: '0.7rem',
    fontWeight: 600,
    color: '#333',
    lineHeight: 1.2,
  },
  gridContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
    padding: '0 16px',
    marginBottom: '16px',
  },
  gridCard: {
    border: '1px solid #f0f0f0',
    borderRadius: '8px',
    padding: '10px',
    display: 'flex',
    flexDirection: 'column',
  },
  gridValue: {
    fontSize: '1rem',
    fontWeight: 700,
    color: '#222',
    marginTop: '4px',
    display: 'flex',
    alignItems: 'baseline',
    gap: '4px',
  },
  gridUnit: {
    fontSize: '0.6rem',
    color: '#888',
    fontWeight: 500,
  },
  historyBtn: {
    margin: '0 16px 16px 16px',
    background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
    color: '#fff',
    borderRadius: '8px',
    letterSpacing: '0.06em',
    padding: '10px',
    textTransform: 'unset',
    fontWeight: 500,
    fontSize: '0.85rem',
    '&:hover': {
      background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
      opacity: 0.9,
    },
  },
}));

const StatusCard = ({ deviceId, position, onClose, showAsPopup = false }) => {
  const { classes } = useStyles();
  const navigate = useNavigate();
  const t = useTranslation();
  const readonly = useRestriction('readonly');

  const distanceUnit = useAttributePreference('distanceUnit');
  const device = useSelector((state) => state.devices.items[deviceId]);

  const popupNode = useMemo(() => document.createElement('div'), []);
  const popupRef = useRef(null);

  useEffect(() => {
    if (showAsPopup && position && map) {
      if (!popupRef.current) {
        popupRef.current = new maplibregl.Popup({
          closeButton: false,
          closeOnClick: false,
          className: 'custom-status-popup',
          anchor: 'top',
          offset: [0, 15],
        });
        popupRef.current.setDOMContent(popupNode);
      }
      popupRef.current.setLngLat([position.longitude, position.latitude]).addTo(map);
    } else if (popupRef.current) {
      popupRef.current.remove();
    }
  }, [showAsPopup, position, popupNode]);

  useEffect(() => {
    return () => {
      if (popupRef.current) {
        popupRef.current.remove();
      }
    };
  }, []);

  if (!device || !position) return null;

  const isMoving = position?.speed > 0.1;
  const speedKmh = Math.floor(position.speed * 1.852);

  const cardContent = (
    <>
      {showAsPopup && (
        <style>
          {`
            .custom-status-popup .maplibregl-popup-content {
              padding: 0;
              background: transparent;
              box-shadow: none;
              border: none;
            }
            .custom-status-popup .maplibregl-popup-tip {
              display: none;
            }
            .custom-status-popup {
                z-index: 1200;
            }
          `}
        </style>
      )}
      <Card elevation={0} className={classes.card}>
        {/* Header Block */}
        <Box className={classes.headerRow}>
          <Box style={{ display: 'flex', alignItems: 'center' }}>
            <Box className={classes.vehicleIconBox}>
              <DirectionsCarIcon sx={{ color: '#104437' }} />
            </Box>
            <Box className={classes.headerInfo}>
              <Typography className={classes.deviceName}>{device.name}</Typography>
              <Box
                className={classes.statusLine}
                style={{ color: isMoving ? '#5FC63F' : '#DF0000' }}
              >
                <div
                  className={classes.statusDot}
                  style={{ backgroundColor: isMoving ? '#5FC63F' : '#DF0000' }}
                />
                {isMoving ? 'MOVING' : 'STOPPED'}
                <div
                  className={classes.statusDot}
                  style={{ backgroundColor: '#5FC63F', marginLeft: '4px' }}
                />
                <span style={{ color: '#5FC63F' }}>{speedKmh} KM/H</span>
              </Box>
            </Box>
          </Box>
          <IconButton size="small" onClick={onClose} sx={{ color: '#333' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* Location Block */}
        <Box className={classes.locationBox}>
          <LocationOnIcon sx={{ fontSize: '1.2rem', color: '#000' }} />
          <Box>
            <Typography className={classes.miniLabel}>CURRENT LOCATION</Typography>
            <Typography className={classes.addressText}>
              <AddressValue
                latitude={position.latitude}
                longitude={position.longitude}
                originalAddress={position.address}
                updateWhenEmpty
              />
            </Typography>
          </Box>
        </Box>

        {/* 4 Data Grid */}
        <Box className={classes.gridContainer}>
          {/* Ignition */}
          <Box className={classes.gridCard}>
            <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography className={classes.miniLabel} style={{ marginBottom: 0 }}>
                IGNITION
              </Typography>
              <KeyIcon
                sx={{
                  fontSize: '0.9rem',
                  color: position.attributes.ignition ? '#5FC63F' : '#d32f2f',
                }}
              />
            </Box>
            <Box className={classes.gridValue}>
              {position.attributes.ignition ? 'Engine ON' : 'Engine OFF'}
            </Box>
          </Box>

          {/* Signal */}
          <Box className={classes.gridCard}>
            <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography className={classes.miniLabel} style={{ marginBottom: 0 }}>
                SIGNAL
              </Typography>
              <SignalCellularAltIcon sx={{ fontSize: '0.9rem', color: '#5FC63F' }} />
            </Box>
            <Box className={classes.gridValue}>
              {position.attributes.rssi ? `${position.attributes.rssi}` : 'N/A'}
            </Box>
          </Box>

          {/* Battery */}
          <Box className={classes.gridCard}>
            <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography className={classes.miniLabel} style={{ marginBottom: 0 }}>
                BATTERY
              </Typography>
              <BatteryStdIcon sx={{ fontSize: '0.9rem', color: '#5FC63F' }} />
            </Box>
            <Box className={classes.gridValue}>
              {position.attributes.batteryLevel != null ? position.attributes.batteryLevel : 0}%
              <span className={classes.gridUnit}>
                {position.attributes.power != null
                  ? `${parseFloat(position.attributes.power).toFixed(1)}V`
                  : ''}
              </span>
            </Box>
          </Box>

          {/* Trip Distance */}
          <Box className={classes.gridCard}>
            <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography className={classes.miniLabel} style={{ marginBottom: 0 }}>
                TRIP DISTANCE
              </Typography>
              <TimelineIcon sx={{ fontSize: '0.9rem', color: '#5FC63F' }} />
            </Box>
            <Box className={classes.gridValue}>
              {formatDistance(position.attributes.totalDistance || 0, distanceUnit, t).replace(
                /[^0-9.]/g,
                '',
              )}
              <span className={classes.gridUnit}>Km</span>
            </Box>
          </Box>
        </Box>

        {/* Action Button */}
        {!readonly && (
          <Button
            className={classes.historyBtn}
            startIcon={<HistoryIcon />}
            onClick={() => navigate(`/replay?deviceId=${deviceId}`)}
          >
            Route History
          </Button>
        )}
      </Card>
    </>
  );

  if (showAsPopup) {
    return createPortal(cardContent, popupNode);
  }

  return <div className={classes.root}>{cardContent}</div>;
};

export default StatusCard;
