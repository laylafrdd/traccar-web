import { useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import dayjs from 'dayjs';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import NavigationIcon from '@mui/icons-material/Navigation';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { useTranslation } from '../common/components/LocalizationProvider';
import { useAttributePreference } from '../common/util/preferences';
import { speedFromKnots, speedUnitString } from '../common/util/converter';
import { formatDistance } from '../common/util/formatter';
import { devicesActions } from '../store';

const DeviceListTable = ({ devices }) => {
  const dispatch = useDispatch();
  const t = useTranslation();

  const positions = useSelector((state) => state.session.positions);
  const selectedDeviceId = useSelector((state) => state.devices.selectedId);

  const speedUnit = useAttributePreference('speedUnit');
  const distanceUnit = useAttributePreference('distanceUnit');
  const devicePrimary = useAttributePreference('devicePrimary', 'name');

  const deviceList = useMemo(() => devices || [], [devices]);

  const handleRowClick = (deviceId) => {
    dispatch(devicesActions.selectId(deviceId));
  };

  const formatSpeed = (speed) => {
    if (speed == null) return '-';
    return `${Math.floor(speedFromKnots(speed, speedUnit))} ${speedUnitString(speedUnit, t)}`;
  };

  const formatDirection = (heading) => {
    if (heading == null || heading === 0) return '-';
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(heading / 45) % 8;
    return directions[index];
  };

  const formatDistanceValue = (distance) => {
    if (distance == null) return '-';
    return formatDistance(distance, distanceUnit, t);
  };

  const formatTime = (time) => {
    if (!time) return '-';
    return dayjs(time).format('HH:mm:ss');
  };

  const getStatusChip = (status) => {
    const isOnline = status === 'online';
    return (
      <Chip
        label={isOnline ? 'Active' : status === 'offline' ? 'Offline' : 'Unknown'}
        size="small"
        sx={{
          height: '22px',
          fontSize: '0.65rem',
          fontWeight: 700,
          borderRadius: '6px',
          textTransform: 'uppercase',
          backgroundColor: isOnline ? '#e1f5e9' : status === 'offline' ? '#f0f0f0' : '#fff8e1',
          color: isOnline ? '#5FC63F' : status === 'offline' ? '#9e9e9e' : '#ffb300',
          border: `1px solid ${isOnline ? '#5FC63F' : status === 'offline' ? '#e0e0e0' : '#ffb300'}`,
        }}
      />
    );
  };

  return (
    <Box sx={{ width: '100%', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <TableContainer
        sx={{
          flex: 1,
          overflowY: 'auto',
          '&::-webkit-scrollbar': { width: '6px' },
          '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#0F4F48',
            borderRadius: '10px',
            '&:hover': { backgroundColor: '#129661' },
          },
        }}
      >
        <Table sx={{ minWidth: '1200px' }} size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  backgroundColor: '#f5f8f6',
                  color: '#0F4F48',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '10px 12px',
                  whiteSpace: 'nowrap',
                  borderBottom: '2px solid #0F4F48',
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                }}
              >
                No
              </TableCell>
              <TableCell
                sx={{
                  backgroundColor: '#f5f8f6',
                  color: '#0F4F48',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '10px 12px',
                  whiteSpace: 'nowrap',
                  borderBottom: '2px solid #0F4F48',
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                }}
              >
                Device
              </TableCell>
              <TableCell
                sx={{
                  backgroundColor: '#f5f8f6',
                  color: '#0F4F48',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '10px 12px',
                  whiteSpace: 'nowrap',
                  borderBottom: '2px solid #0F4F48',
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                }}
              >
                Status
              </TableCell>
              <TableCell
                sx={{
                  backgroundColor: '#f5f8f6',
                  color: '#0F4F48',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '10px 12px',
                  whiteSpace: 'nowrap',
                  borderBottom: '2px solid #0F4F48',
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                }}
              >
                GPS Time
              </TableCell>
              <TableCell
                sx={{
                  backgroundColor: '#f5f8f6',
                  color: '#0F4F48',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '10px 12px',
                  whiteSpace: 'nowrap',
                  borderBottom: '2px solid #0F4F48',
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                }}
              >
                Direction
              </TableCell>
              <TableCell
                sx={{
                  backgroundColor: '#f5f8f6',
                  color: '#0F4F48',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '10px 12px',
                  whiteSpace: 'nowrap',
                  borderBottom: '2px solid #0F4F48',
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                }}
              >
                Speed
              </TableCell>
              <TableCell
                sx={{
                  backgroundColor: '#f5f8f6',
                  color: '#0F4F48',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '10px 12px',
                  whiteSpace: 'nowrap',
                  borderBottom: '2px solid #0F4F48',
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                }}
              >
                Total Travel
              </TableCell>
              <TableCell
                sx={{
                  backgroundColor: '#f5f8f6',
                  color: '#0F4F48',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '10px 12px',
                  whiteSpace: 'nowrap',
                  borderBottom: '2px solid #0F4F48',
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                }}
              >
                Received Time
              </TableCell>
              <TableCell
                sx={{
                  backgroundColor: '#f5f8f6',
                  color: '#0F4F48',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '10px 12px',
                  whiteSpace: 'nowrap',
                  borderBottom: '2px solid #0F4F48',
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                }}
              >
                Location
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {deviceList.map((device, index) => {
              const position = positions[device.id];
              const isSelected = Number(selectedDeviceId) === Number(device.id);

              return (
                <TableRow
                  key={device.id}
                  onClick={() => handleRowClick(device.id)}
                  sx={{
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    backgroundColor: isSelected ? 'rgba(95,198,63,0.08)' : 'inherit',
                    borderLeft: isSelected ? '3px solid #5FC63F' : '3px solid transparent',
                    '&:hover': {
                      backgroundColor: 'rgba(15,79,72,0.04)',
                    },
                  }}
                >
                  <TableCell
                    sx={{
                      fontWeight: 700,
                      color: '#889a92',
                      fontSize: '0.75rem',
                      width: '50px',
                      borderBottom: '1px solid #e8ecea',
                      padding: '10px 12px',
                    }}
                  >
                    {index + 1}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      color: '#1a2b23',
                      borderBottom: '1px solid #e8ecea',
                      padding: '10px 12px',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <DirectionsCarIcon sx={{ fontSize: '1rem', color: '#0F4F48' }} />
                      {device[devicePrimary]}
                    </Box>
                  </TableCell>
                  <TableCell
                    sx={{ width: '100px', borderBottom: '1px solid #e8ecea', padding: '10px 12px' }}
                  >
                    {getStatusChip(device.status)}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontFamily: "'Poppins', sans-serif",
                      fontSize: '0.75rem',
                      color: '#666',
                      width: '160px',
                      borderBottom: '1px solid #e8ecea',
                      padding: '10px 12px',
                    }}
                  >
                    {position?.fixTime
                      ? dayjs(position.fixTime).format('YYYY-MM-DD HH:mm:ss')
                      : '-'}
                  </TableCell>
                  <TableCell
                    sx={{
                      width: '100px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      borderBottom: '1px solid #e8ecea',
                      padding: '10px 12px',
                    }}
                  >
                    {position?.heading ? (
                      <>
                        <NavigationIcon
                          sx={{
                            fontSize: '1rem',
                            color: '#0F4F48',
                            transform: `rotate(${position.heading}deg)`,
                            transition: 'transform 0.3s ease',
                          }}
                        />
                        {formatDirection(position.heading)}
                      </>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell
                    sx={{ width: '100px', borderBottom: '1px solid #e8ecea', padding: '10px 12px' }}
                  >
                    {position ? formatSpeed(position.speed) : '-'}
                  </TableCell>
                  <TableCell
                    sx={{
                      width: '120px',
                      color: '#0F4F48',
                      fontWeight: 600,
                      borderBottom: '1px solid #e8ecea',
                      padding: '10px 12px',
                    }}
                  >
                    {position ? formatDistanceValue(position.attributes.totalDistance) : '-'}
                  </TableCell>
                  <TableCell
                    sx={{
                      width: '100px',
                      fontSize: '0.75rem',
                      color: '#999',
                      borderBottom: '1px solid #e8ecea',
                      padding: '10px 12px',
                    }}
                  >
                    {position?.fixTime ? formatTime(position.fixTime) : '-'}
                  </TableCell>
                  <TableCell
                    sx={{
                      maxWidth: '200px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      borderBottom: '1px solid #e8ecea',
                      padding: '10px 12px',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <LocationOnIcon sx={{ fontSize: '0.9rem', color: '#999', flexShrink: 0 }} />
                      <Typography
                        variant="body2"
                        sx={{
                          fontSize: '0.75rem',
                          color: '#666',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {position?.address || '-'}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
            {deviceList.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} sx={{ textAlign: 'center', py: 4, color: '#999' }}>
                  No devices found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default DeviceListTable;
