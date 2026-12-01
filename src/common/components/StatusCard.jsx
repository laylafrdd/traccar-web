import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Rnd } from 'react-rnd';
import {
  Card,
  CardContent,
  Typography,
  IconButton,
  Box,
  Menu,
  MenuItem,
  Button,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import CloseIcon from '@mui/icons-material/Close';
import SpeedIcon from '@mui/icons-material/Speed';
import KeyIcon from '@mui/icons-material/Key';
import SignalCellularAltIcon from '@mui/icons-material/SignalCellularAlt';
import BatteryStdIcon from '@mui/icons-material/BatteryStd';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';

import { useTranslation } from './LocalizationProvider';
import RemoveDialog from './RemoveDialog';
import AddressValue from './AddressValue';
import { useDeviceReadonly, useRestriction } from '../util/permissions';
import { devicesActions } from '../../store';
import { useCatch, useCatchCallback } from '../../reactHelper';
import { useAttributePreference } from '../util/preferences';
import fetchOrThrow from '../util/fetchOrThrow';
import { formatDistance, formatVoltage } from '../util/formatter';
import { speedFromKnots, speedUnitString } from '../util/converter';

const useStyles = makeStyles()((theme, { desktopPadding, isPopup }) => ({
  root: {
    pointerEvents: 'none',
    position: isPopup ? 'absolute' : 'fixed',
    zIndex: 1299,
    ...(!isPopup
      ? {
          [theme.breakpoints.up('md')]: {
            left: `calc(${desktopPadding}px + ${theme.spacing(2)})`,
            bottom: theme.spacing(3),
            transform: 'none',
          },
          [theme.breakpoints.down('md')]: {
            left: 0,
            right: 0,
            bottom: `calc(${theme.dimensions.bottomBarHeight || 56}px + 10px)`,
            width: '100%',
            padding: '0 10px',
            transform: 'none',
            boxSizing: 'border-box',
          },
        }
      : {
          position: 'relative',
        }),
  },
  card: {
    pointerEvents: 'auto',
    width: isPopup ? 280 : 340,
    maxWidth: '90vw',
    [theme.breakpoints.down('md')]: {
      width: '100%',
      maxWidth: 'none',
    },
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
    backgroundColor: '#ffffff',
    position: 'relative',
  },
  header: {
    background: 'linear-gradient(135deg, #0F4F48 0%, #1a7d56 100%)',
    color: '#ffffff',
    padding: isPopup ? theme.spacing(1, 1.5) : theme.spacing(1.5, 2),
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0px',
  },
  deviceName: {
    fontWeight: 600,
    fontSize: isPopup ? '0.8rem' : '0.9rem',
    letterSpacing: '0.02em',
  },
  deviceUniqueId: {
    fontSize: isPopup ? '0.6rem' : '0.65rem',
    opacity: 0.8,
  },
  content: {
    padding: isPopup ? theme.spacing(1) : theme.spacing(1.5),
    display: 'flex',
    flexDirection: 'column',
    gap: isPopup ? theme.spacing(0.8) : theme.spacing(1.2),
    maxHeight: isPopup ? '55vh' : '65vh',
    overflowY: 'auto',
    backgroundColor: '#ffffff',
    '&::-webkit-scrollbar': {
      width: '4px',
    },
    '&::-webkit-scrollbar-track': {
      background: '#f1f1f1',
    },
    '&::-webkit-scrollbar-thumb': {
      background: '#bbb',
      borderRadius: '10px',
    },
    '&::-webkit-scrollbar-thumb:hover': {
      background: '#999',
    },
  },
  statusBlock: {
    border: '1px solid #e8ecea',
    borderRadius: '12px',
    padding: isPopup ? theme.spacing(1, 1.5) : theme.spacing(1.5, 2),
    backgroundColor: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(0.8),
  },
  statusHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusText: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontWeight: 700,
    color: '#1a2b23',
    fontSize: isPopup ? '0.75rem' : '0.85rem',
  },
  statusValue: {
    color: '#129661',
    fontWeight: 700,
  },
  timestamp: {
    fontSize: '0.7rem',
    color: '#999',
  },
  miniAddress: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.7rem',
    color: '#666',
  },
  gridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: isPopup ? theme.spacing(0.8) : theme.spacing(1.2),
  },
  gridCard: {
    padding: isPopup ? theme.spacing(1) : theme.spacing(1.5),
    border: '1px solid #e8ecea',
    borderRadius: '12px',
    backgroundColor: '#fafcfb',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  gridLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: isPopup ? '0.6rem' : '0.65rem',
    fontWeight: 600,
    color: '#889a92',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  gridValue: {
    fontSize: isPopup ? '0.95rem' : '1.1rem',
    fontWeight: 700,
    color: '#1a2b23',
  },
  gridUnit: {
    fontSize: '0.7rem',
    fontWeight: 500,
    color: '#666',
    marginLeft: '2px',
  },
  infoBlock: {
    border: '1px solid #e8ecea',
    borderRadius: '12px',
    padding: isPopup ? theme.spacing(1, 1.5) : theme.spacing(1.5, 2),
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(0.5),
    backgroundColor: '#ffffff',
  },
  infoTitle: {
    fontSize: isPopup ? '0.65rem' : '0.7rem',
    fontWeight: 700,
    color: '#0F4F48',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '4px',
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing(1),
    padding: '2px 0',
  },
  infoLabel: {
    fontSize: isPopup ? '0.75rem' : '0.8rem',
    color: '#6b7c74',
  },
  infoValue: {
    fontSize: isPopup ? '0.75rem' : '0.8rem',
    fontWeight: 600,
    color: '#1a2b23',
    textAlign: 'right',
  },
  footer: {
    background: 'linear-gradient(135deg, #0F4F48 0%, #1a7d56 100%)',
    display: 'flex',
    justifyContent: 'space-around',
    padding: isPopup ? theme.spacing(0.8, 0) : theme.spacing(1.2, 0),
    borderTop: 'none',
    gap: '4px',
  },
  footerButton: {
    color: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
    minWidth: 'auto',
    padding: isPopup ? theme.spacing(0.6, 0.8) : theme.spacing(0.8, 1),
    borderRadius: '8px',
    '& .MuiButton-startIcon': {
      margin: 0,
    },
    '&:hover': {
      backgroundColor: 'rgba(255,255,255,0.15)',
    },
  },
  footerText: {
    fontSize: isPopup ? '0.55rem' : '0.6rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  moreDetailsBtn: {
    position: 'absolute',
    bottom: '70px',
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 10,
    background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '20px',
    padding: '8px 24px',
    fontSize: '0.75rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    boxShadow: '0 4px 15px rgba(15,79,72,0.3)',
    whiteSpace: 'nowrap',
    [theme.breakpoints.down('md')]: {
      bottom: '62px',
      fontSize: '0.7rem',
    },
    '&:hover': {
      background: 'linear-gradient(135deg, #0d4039 0%, #0F4F48 100%)',
      boxShadow: '0 6px 20px rgba(15,79,72,0.4)',
      transform: 'translateX(-50%) translateY(-2px)',
    },
    transition: 'all 0.25s ease',
  },
  mobileHandle: {
    width: '40px',
    height: '4px',
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: '2px',
    margin: '0 auto 8px auto',
    display: 'none',
    [theme.breakpoints.down('md')]: {
      display: 'block',
    },
  },
}));

const StatusCard = ({
  deviceId,
  position,
  onClose,
  disableActions,
  desktopPadding = 0,
  isPopup = false,
}) => {
  const { classes } = useStyles({ desktopPadding, isPopup });
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const t = useTranslation();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const readonly = useRestriction('readonly');
  const deviceReadonly = useDeviceReadonly();
  const speedUnit = useAttributePreference('speedUnit');
  const distanceUnit = useAttributePreference('distanceUnit');

  const device = useSelector((state) => state.devices.items[deviceId]);

  const [anchorEl, setAnchorEl] = useState(null);
  const [removing, setRemoving] = useState(false);

  const handleRemove = useCatch(async (removed) => {
    if (removed) {
      const response = await fetchOrThrow('/api/devices');
      dispatch(devicesActions.refresh(await response.json()));
    }
    setRemoving(false);
  });

  const handleGeofence = useCatchCallback(async () => {
    if (!position) return;
    const newItem = {
      name: t('sharedGeofence'),
      area: `CIRCLE (${position.latitude} ${position.longitude}, 50)`,
    };
    const response = await fetchOrThrow('/api/geofences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem),
    });
    const item = await response.json();
    await fetchOrThrow('/api/permissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId: position.deviceId, geofenceId: item.id }),
    });
    navigate(`/settings/geofence/${item.id}`);
  }, [navigate, position, t]);

  if (!device) return null;

  const isMoving = position?.speed > 0.1;

  const cardContent = (
    <Card elevation={0} className={classes.card}>
      {/* Header */}
      <div className={`${classes.header} draggable-header`}>
        <Box sx={{ width: '100%' }}>
          <div className={classes.mobileHandle} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box className={classes.headerInfo}>
              <Typography className={classes.deviceName}>{device.name}</Typography>
              <Typography className={classes.deviceUniqueId}>{device.uniqueId}</Typography>
            </Box>
            <IconButton
              size="medium"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              sx={{
                color: 'white',
                padding: '8px',
                '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </div>

      {/* Scrollable Content */}
      <CardContent className={classes.content}>
        {position && (
          <>
            {/* Vehicle Status Block */}
            <Box className={classes.statusBlock}>
              <Box className={classes.statusHeader}>
                <Box className={classes.statusText}>
                  <DirectionsCarIcon sx={{ color: '#104437' }} />
                  Vehicle Status:
                  <span style={{ color: isMoving ? '#5FC63F' : '#DF0000' }}>
                    {isMoving ? 'Moving' : 'Stopped'}
                  </span>
                </Box>
                <Typography className={classes.timestamp}>
                  {new Date(position.fixTime).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Typography>
              </Box>
              <Box className={classes.miniAddress}>
                <LocationOnIcon sx={{ fontSize: '1rem', color: '#999' }} />
                <Typography variant="caption" noWrap sx={{ maxWidth: '280px' }}>
                  <AddressValue
                    latitude={position.latitude}
                    longitude={position.longitude}
                    originalAddress={position.address}
                    updateWhenEmpty
                  />
                </Typography>
              </Box>
            </Box>

            {/* Attribute Grid */}
            <Box className={classes.gridContainer}>
              <Box className={classes.gridCard}>
                <Box className={classes.gridLabel}>
                  <SpeedIcon sx={{ fontSize: '1rem' }} /> SPEED
                </Box>
                <Box className={classes.gridValue}>
                  {Math.floor(speedFromKnots(position.speed, speedUnit))}
                  <span className={classes.gridUnit}>{speedUnitString(speedUnit, t)}</span>
                </Box>
              </Box>
              <Box className={classes.gridCard}>
                <Box className={classes.gridLabel}>
                  <KeyIcon sx={{ fontSize: '1rem' }} /> IGNITION
                </Box>
                <Box
                  className={classes.gridValue}
                  sx={{ color: position.attributes.ignition ? '#129661' : '#d32f2f' }}
                >
                  {position.attributes.ignition ? 'ON' : 'OFF'}
                </Box>
              </Box>
              <Box className={classes.gridCard}>
                <Box className={classes.gridLabel}>
                  <SignalCellularAltIcon sx={{ fontSize: '1rem' }} /> GPS SIGNAL
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'flex-end', height: '24px', gap: '2px' }}>
                  {[...Array(4)].map((_, i) => (
                    <Box
                      key={i}
                      sx={{
                        width: '4px',
                        height: `${(i + 1) * 25}%`,
                        backgroundColor:
                          i < (position.attributes.rssi > 15 ? 4 : 2) ? '#5FC63F' : '#e0e0e0',
                        borderRadius: '2px',
                      }}
                    />
                  ))}
                </Box>
              </Box>
              <Box className={classes.gridCard}>
                <Box className={classes.gridLabel}>
                  <BatteryStdIcon sx={{ fontSize: '1rem' }} /> BATTERY
                </Box>
                <Box className={classes.gridValue}>
                  {position.attributes.batteryLevel || 3.7}
                  <span className={classes.gridUnit}>V</span>
                </Box>
              </Box>
            </Box>

            {/* Address & Coordinates Block */}
            <Box className={classes.infoBlock}>
              <Typography className={classes.infoTitle}>Address</Typography>
              <Typography variant="body2" sx={{ color: '#1a2b23', fontWeight: 600, mb: 1 }}>
                <AddressValue
                  latitude={position.latitude}
                  longitude={position.longitude}
                  originalAddress={position.address}
                  updateWhenEmpty
                />
              </Typography>
              <Typography className={classes.infoTitle} sx={{ mt: 1 }}>
                Coordinates
              </Typography>
              <Typography variant="body2" sx={{ color: '#129661', fontWeight: 700 }}>
                {position.latitude.toFixed(5)}, {position.longitude.toFixed(5)}
              </Typography>
            </Box>

            {/* Today's Activity Block */}
            <Box className={classes.infoBlock}>
              <Typography className={classes.infoTitle}>Today's Activity</Typography>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>Today's Mileage</Typography>
                <Typography className={classes.infoValue}>
                  {formatDistance(position.attributes.totalDistance || 0, distanceUnit, t)}
                </Typography>
              </Box>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>Vehicle Battery Voltage</Typography>
                <Typography className={classes.infoValue}>
                  {position.attributes.power ? formatVoltage(position.attributes.power, t) : 'N/A'}
                </Typography>
              </Box>
            </Box>

            {/* Vehicle Block */}
            <Box className={classes.infoBlock}>
              <Typography className={classes.infoTitle}>Vehicle</Typography>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>Name</Typography>
                <Typography className={classes.infoValue}>{device.name || '-'}</Typography>
              </Box>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>Phone</Typography>
                <Typography className={classes.infoValue}>{device.phone || '-'}</Typography>
              </Box>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>ID</Typography>
                <Typography className={classes.infoValue}>{device.uniqueId || '-'}</Typography>
              </Box>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>Make</Typography>
                <Typography className={classes.infoValue}>
                  {device.attributes.make || '-'}
                </Typography>
              </Box>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>Model</Typography>
                <Typography className={classes.infoValue}>{device.model || '-'}</Typography>
              </Box>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>License Plate</Typography>
                <Typography className={classes.infoValue}>
                  {device.attributes.licensePlate || '-'}
                </Typography>
              </Box>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>VIN</Typography>
                <Typography className={classes.infoValue}>
                  {device.attributes.vin || '-'}
                </Typography>
              </Box>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>SN</Typography>
                <Typography className={classes.infoValue}>{device.attributes.sn || '-'}</Typography>
              </Box>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>Device Accumulated Mileage</Typography>
                <Typography className={classes.infoValue}>
                  {formatDistance(position.attributes.totalDistance || 0, distanceUnit, t)}
                </Typography>
              </Box>
            </Box>

            {/* Vehicle Status Data Block */}
            <Box className={classes.infoBlock}>
              <Typography className={classes.infoTitle}>Vehicle Status Data</Typography>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>Last Update</Typography>
                <Typography className={classes.infoValue}>
                  {new Date(position.fixTime).toLocaleString()}
                </Typography>
              </Box>
              <Box className={classes.infoRow}>
                <Typography className={classes.infoLabel}>Vehicle Battery Voltage</Typography>
                <Typography className={classes.infoValue}>
                  {position.attributes.power
                    ? formatVoltage(position.attributes.power, t)
                    : position.attributes.batteryLevel
                      ? `${position.attributes.batteryLevel}V`
                      : 'N/A'}
                </Typography>
              </Box>
            </Box>

            {/* Spacer for Floating Button */}
            <Box sx={{ height: '40px' }} />
          </>
        )}
      </CardContent>

      {/* Sticky Footer Actions */}
      <Box className={classes.footer}>
        <Button
          className={classes.footerButton}
          onClick={(e) => setAnchorEl(e.currentTarget)}
          disabled={!position}
        >
          <img
            src="/icon/extra.png"
            alt="Extra"
            style={{ width: 22, height: 22, filter: 'brightness(0) invert(1)' }}
          />
          <Typography className={classes.footerText}>Extra</Typography>
        </Button>
        {!readonly && (
          <Button
            className={classes.footerButton}
            onClick={() => navigate(`/replay?deviceId=${deviceId}`)}
            disabled={disableActions || !position}
          >
            <img
              src="/icon/playback.png"
              alt="Playback"
              style={{ width: 22, height: 22, filter: 'brightness(0) invert(1)' }}
            />
            <Typography className={classes.footerText}>Playback</Typography>
          </Button>
        )}
        {!readonly && (
          <Button
            className={classes.footerButton}
            onClick={() => navigate(`/settings/device/${deviceId}/command`)}
            disabled={disableActions}
          >
            <img
              src="/icon/command.png"
              alt="Command"
              style={{ width: 22, height: 22, filter: 'brightness(0) invert(1)' }}
            />
            <Typography className={classes.footerText}>Command</Typography>
          </Button>
        )}
        {!readonly && (
          <Button
            className={classes.footerButton}
            onClick={() => navigate(`/settings/device/${deviceId}`)}
            disabled={disableActions || deviceReadonly}
          >
            <img
              src="/icon/edit.png"
              alt="Edit"
              style={{ width: 22, height: 22, filter: 'brightness(0) invert(1)' }}
            />
            <Typography className={classes.footerText}>Edit</Typography>
          </Button>
        )}
        {!readonly && (
          <Button
            className={classes.footerButton}
            onClick={() => setRemoving(true)}
            disabled={disableActions || deviceReadonly}
            sx={{ '&:hover': { backgroundColor: 'rgba(211,47,47,0.2)' } }}
          >
            <img
              src="/icon/remove.png"
              alt="Remove"
              style={{ width: 22, height: 22, filter: 'brightness(0) invert(1)' }}
            />
            <Typography className={classes.footerText}>Remove</Typography>
          </Button>
        )}
      </Box>

      {/* Floating More Details Button */}
      {position && !readonly && (
        <Button
          className={classes.moreDetailsBtn}
          onClick={() => navigate(`/position/${position.id}`)}
        >
          More Details
        </Button>
      )}
    </Card>
  );

  return (
    <>
      {isPopup ? (
        cardContent
      ) : (
        <div className={classes.root}>
          <Rnd
            default={{ x: 0, y: 0, width: '100%', height: 'auto' }}
            disableDragging={!isDesktop}
            enableResizing={false}
            dragHandleClassName="draggable-header"
            cancel=".MuiIconButton-root"
            style={{ position: 'relative', width: '100%' }}
          >
            {cardContent}
          </Rnd>
        </div>
      )}

      {position && (
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
          {!readonly && <MenuItem onClick={handleGeofence}>{t('sharedGeofence')}</MenuItem>}
          <MenuItem
            component="a"
            target="_blank"
            href={`https://www.google.com/maps/search/?api=1&query=${position.latitude}%2C${position.longitude}`}
          >
            Google Maps
          </MenuItem>
          <MenuItem
            component="a"
            target="_blank"
            href={`http://maps.apple.com/?ll=${position.latitude},${position.longitude}`}
          >
            Apple Maps
          </MenuItem>
        </Menu>
      )}

      <RemoveDialog
        open={removing}
        endpoint="devices"
        itemId={deviceId}
        onResult={(removed) => handleRemove(removed)}
      />
    </>
  );
};

export default StatusCard;
