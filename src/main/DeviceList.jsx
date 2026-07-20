import { useEffect, useReducer } from 'react';
import { useDispatch } from 'react-redux';
import { makeStyles } from 'tss-react/mui';
import { Box } from '@mui/material';
import { devicesActions } from '../store';
import { useAsyncTask } from '../reactHelper';
import DeviceRow from './DeviceRow';
import fetchOrThrow from '../common/util/fetchOrThrow';

const DEVICE_LIST_REFRESH_INTERVAL = 60000;

const useStyles = makeStyles()(() => ({
  listContainer: {
    display: 'flex',
    width: '100%',
    height: '100%',
    overflowX: 'auto',
    overflowY: 'hidden',
    gap: '8px',
    padding: '0 8px 12px 8px',
    '&::-webkit-scrollbar': {
      height: '5px',
    },
    '&::-webkit-scrollbar-track': {
      backgroundColor: 'transparent',
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: '#0F4F48',
      borderRadius: '10px',
      '&:hover': {
        backgroundColor: '#129661',
      },
    },
  },
}));

const EMPTY_STYLE = {};

const DeviceList = ({ devices }) => {
  const { classes } = useStyles();
  const dispatch = useDispatch();

  const [, forceUpdate] = useReducer((x) => x + 1, 0);

  useEffect(() => {
    const interval = setInterval(forceUpdate, DEVICE_LIST_REFRESH_INTERVAL);
    return () => {
      clearInterval(interval);
    };
  }, []);

  useAsyncTask(
    async ({ signal }) => {
      const response = await fetchOrThrow('/api/devices', { signal });
      dispatch(devicesActions.refresh(await response.json()));
    },
    [dispatch],
  );

  return (
    <Box className={classes.listContainer}>
      {devices.map((device, index) => (
        <DeviceRow key={device.id} devices={devices} index={index} style={EMPTY_STYLE} />
      ))}
    </Box>
  );
};

export default DeviceList;
