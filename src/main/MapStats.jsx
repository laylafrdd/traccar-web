import { useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useSelector } from 'react-redux';

const useStyles = makeStyles()(() => ({
  root: {
    position: 'absolute',
    top: '16px',
    left: '16px',
    zIndex: 1000,
    backgroundColor: 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(10px)',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    padding: '10px 8px',
    boxShadow: '0 6px 24px rgba(15,79,72,0.1)',
    border: '1px solid rgba(15,79,72,0.06)',
    transition: 'all 0.3s ease',
    '@media (max-width: 1050px)': {
      top: '12px',
      left: '12px',
      transform: 'none',
      width: 'calc(100% - 24px)',
      maxWidth: '400px',
      justifyContent: 'space-around',
      padding: '8px 6px',
    },
  },
  statItem: {
    padding: '6px 18px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    minWidth: '80px',
    '@media (max-width: 600px)': {
      padding: '4px 10px',
      minWidth: 'unset',
      flex: 1,
      alignItems: 'center',
    },
  },
  label: {
    fontSize: '0.65rem',
    fontWeight: 700,
    color: '#889a92',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    marginBottom: '3px',
  },
  value: {
    fontSize: '1.3rem',
    fontWeight: 800,
    color: '#1a2b23',
    lineHeight: 1.2,
    '@media (max-width: 600px)': {
      fontSize: '1.15rem',
    },
  },
  dot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  divider: {
    height: '28px',
    width: '1px',
    backgroundColor: '#e8ecea',
  },
}));

const MapStats = () => {
  const { classes } = useStyles();
  const devices = useSelector((state) => state.devices.items);
  const deviceList = useMemo(() => Object.values(devices), [devices]);

  const stats = useMemo(
    () => ({
      total: deviceList.length,
      active: deviceList.filter((d) => d.status === 'online').length,
      idle: deviceList.filter((d) => d.status === 'unknown').length,
      stop: deviceList.filter((d) => d.status === 'offline').length,
    }),
    [deviceList],
  );

  return (
    <Box className={classes.root}>
      <Box className={classes.statItem}>
        <Typography className={classes.label}>Total</Typography>
        <Typography className={classes.value}>{stats.total}</Typography>
      </Box>
      <Box className={classes.divider} />
      <Box className={classes.statItem}>
        <Typography className={classes.label}>
          <span className={classes.dot} style={{ backgroundColor: '#5FC63F' }} />
          Active
        </Typography>
        <Typography className={classes.value}>{stats.active}</Typography>
      </Box>
      <Box className={classes.divider} />
      <Box className={classes.statItem}>
        <Typography className={classes.label}>
          <span className={classes.dot} style={{ backgroundColor: '#FDBE37' }} />
          Idle
        </Typography>
        <Typography className={classes.value}>{stats.idle}</Typography>
      </Box>
      <Box className={classes.divider} />
      <Box className={classes.statItem}>
        <Typography className={classes.label}>
          <span className={classes.dot} style={{ backgroundColor: '#DF0000' }} />
          Stop
        </Typography>
        <Typography className={classes.value}>{stats.stop}</Typography>
      </Box>
    </Box>
  );
};

export default MapStats;
