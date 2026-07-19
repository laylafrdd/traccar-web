import { useCallback, memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { makeStyles } from 'tss-react/mui';
import { IconButton, Avatar, Box, Typography, Paper, Chip } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { devicesActions } from '../store';
import { useTranslation } from '../common/components/LocalizationProvider';
import { mapIconKey, mapIcons } from '../map/core/preloadImages';
import EngineIcon from '../resources/images/data/engine.svg?react';
import { useAttributePreference } from '../common/util/preferences';
import AddressValue from '../common/components/AddressValue';

dayjs.extend(relativeTime);

const useStyles = makeStyles()((theme) => ({
  card: {
    margin: 0,
    padding: '12px',
    borderRadius: '6px',
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.background.paper,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    minWidth: '260px',
    width: '260px',
    height: '95px',
    flexShrink: 0,
    '@media (max-width: 1050px)': {
      height: '110px',
      minWidth: '280px',
      width: '280px',
    },
    '&:hover': {
      borderColor: '#129661',
      boxShadow: '0 4px 20px rgba(18, 150, 97, 0.1)',
    },
  },
  cardOnline: {
    borderColor: '#5FC63F',
    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(95, 198, 63, 0.1)' : '#f4fff0',
    borderWidth: '1.5px',
  },
  cardSelected: {
    borderColor: '#5FC63F',
    borderWidth: '1.5px',
    backgroundColor:
      theme.palette.mode === 'dark' ? 'rgba(95, 198, 63, 0.08)' : 'rgba(95, 198, 63, 0.04)',
    boxShadow: '0 8px 25px rgba(95, 198, 63, 0.15)',
    '&::after': {
      content: '""',
      position: 'absolute',
      bottom: 0,
      left: '0',
      right: '0',
      height: '3px',
      backgroundColor: '#5FC63F',
      borderRadius: '0 0 6px 6px',
    },
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '6px',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flex: 1,
    minWidth: 0,
  },
  deviceName: {
    fontWeight: 800,
    fontSize: '0.8rem',
    color: theme.palette.mode === 'dark' ? '#fff' : '#104437',
    textTransform: 'uppercase',
    letterSpacing: '0.02em',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  statusChip: {
    height: '18px',
    fontSize: '0.55rem',
    fontWeight: 700,
    borderRadius: '4px',
    textTransform: 'uppercase',
    padding: '0 4px',
  },
  content: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    borderRadius: '4px',
    width: '34px',
    height: '34px',
    backgroundColor: theme.palette.mode === 'dark' ? '#2c2c2c' : '#f0f2f0',
    flexShrink: 0,
    '& img': {
      width: '20px',
      height: '20px',
      filter: theme.palette.mode === 'dark' ? 'invert(1)' : 'grayscale(1) opacity(0.6)',
    },
  },
  avatarOnline: {
    backgroundColor: '#5FC63F',
    boxShadow: '0 4px 10px rgba(95, 198, 63, 0.3)',
    '& img': {
      filter: 'brightness(0) invert(1)',
      opacity: 1,
    },
  },
  info: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  model: {
    fontWeight: 700,
    fontSize: '0.85rem',
    color: theme.palette.text.primary,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    lineHeight: 1.1,
  },
  time: {
    fontSize: '0.6rem',
    color: theme.palette.text.secondary,
    marginTop: '1px',
  },
  rightInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '2px',
  },
  relativeTime: {
    fontSize: '0.6rem',
    color: '#999',
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
  },
  statusDot: {
    width: '5px',
    height: '5px',
    borderRadius: '50%',
  },
  online: { backgroundColor: '#5FC63F' },
  offline: { backgroundColor: '#A0A0A0' },
  unknown: { backgroundColor: '#ffb300' },
  actions: {
    display: 'flex',
    gap: '2px',
    marginTop: '4px',
    height: '18px',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
}));

const DeviceRow = ({ devices, index }) => {
  const { classes } = useStyles();
  const dispatch = useDispatch();
  const t = useTranslation();

  const selectedDeviceId = useSelector((state) => state.devices.selectedId);

  const item = devices[index];
  const position = useSelector((state) => state.session.positions[item.id]);

  const devicePrimary = useAttributePreference('devicePrimary', 'name');

  const getTimeText = () => {
    if (!item.lastUpdate) return 'Never';
    return dayjs(item.lastUpdate).format('YYYY-MM-DD HH:mm:ss');
  };

  const getRelativeTime = () => {
    if (!item.lastUpdate) return '';
    return dayjs(item.lastUpdate).fromNow(true) + '+';
  };

  const isSelected = Number(selectedDeviceId) === Number(item.id);

  const handleClick = useCallback(() => {
    dispatch(devicesActions.selectId(item.id));
  }, [dispatch, item.id]);

  return (
    <Paper
      elevation={0}
      className={`${classes.card} ${item.status === 'online' ? classes.cardOnline : ''} ${isSelected ? classes.cardSelected : ''}`}
      onClick={handleClick}
    >
      <Box className={classes.header}>
        <Box className={classes.headerLeft}>
          <Typography className={classes.deviceName}>{item[devicePrimary]}</Typography>
          <Chip
            label={item.status === 'online' ? 'ACTIVE' : 'OFFLINE'}
            size="small"
            className={classes.statusChip}
            sx={{
              backgroundColor: item.status === 'online' ? '#e1f5e9' : '#f0f0f0',
              color: item.status === 'online' ? '#5FC63F' : '#9e9e9e',
              border: item.status === 'online' ? '1px solid #5FC63F' : '1px solid #e0e0e0',
              borderRadius: '4px',
            }}
          />
        </Box>
        <IconButton size="small" sx={{ p: '2px', color: '#999' }}>
          <MoreVertIcon sx={{ fontSize: '18px' }} />
        </IconButton>
      </Box>

      <Box className={classes.content}>
        <Avatar
          className={`${classes.avatar} ${item.status === 'online' ? classes.avatarOnline : ''}`}
        >
          <img src={mapIcons[mapIconKey(item.category)]} alt="" />
        </Avatar>
        <Box className={classes.info}>
          <Typography className={classes.model}>{item.model || t('sharedUnknown')}</Typography>
          <Typography className={classes.time}>{getTimeText()}</Typography>
          {position && position.latitude != null && position.longitude != null && (
            <>
              <Typography
                sx={{
                  fontSize: '0.5rem',
                  color: '#888',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '160px',
                }}
              >
                {position.latitude.toFixed(6)}, {position.longitude.toFixed(6)}
              </Typography>
              <AddressValue
                latitude={position.latitude}
                longitude={position.longitude}
                updateWhenEmpty
              />
            </>
          )}
        </Box>
        <Box className={classes.rightInfo}>
          <Box className={classes.relativeTime}>
            {getRelativeTime()}
            <Box className={`${classes.statusDot} ${classes[item.status]}`} />
          </Box>
          {position && position.attributes.hasOwnProperty('ignition') && (
            <EngineIcon
              width={14}
              height={14}
              style={{ fill: position.attributes.ignition ? '#129661' : '#999', marginTop: '4px' }}
            />
          )}
        </Box>
      </Box>
    </Paper>
  );
};

export default memo(DeviceRow);
