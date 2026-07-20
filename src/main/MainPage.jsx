import { lazy, Suspense, useState, useCallback, useEffect } from 'react';
import { Box, Typography, Button, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import SearchIcon from '@mui/icons-material/Search';
import { makeStyles } from 'tss-react/mui';
import { GlobalStyles } from 'tss-react';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useSelector } from 'react-redux';
import usePersistedState from '../common/util/usePersistedState';
import EventsDrawer from './EventsDrawer';
import useFilter from './useFilter';
import MapStats from './MapStats';
import DeviceListTable from './DeviceListTable';
import { useTranslation } from '../common/components/LocalizationProvider';
import AddDeviceModal from './AddDeviceModal';

const MainMap = lazy(() => import('./MainMap'));

const useStyles = makeStyles()((theme) => ({
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: '12px 16px 12px 16px',
    backgroundColor: theme.palette.mode === 'dark' ? '#121212' : '#f8faf9',
    gap: '12px',
    height: '100%',
    overflow: 'hidden',
    '@media (max-width: 1050px)': {
      padding: 0,
      gap: 0,
    },
  },
  pageTitleContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    '@media (max-width: 1050px)': {
      display: 'none',
    },
  },
  pageHeader: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: theme.palette.text.primary,
    marginTop: theme.spacing(0.5),
    marginBottom: '2px',
    fontFamily: "'Poppins', sans-serif",
  },
  pageSubheader: {
    fontSize: '0.8rem',
    fontWeight: 400,
    color: theme.palette.text.secondary,
    fontFamily: "'Poppins', sans-serif",
    maxWidth: '800px',
  },
  addButton: {
    fontFamily: 'Poppins',
    background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
    borderRadius: '6px',
    textTransform: 'none',
    padding: '12px 24px',
    fontWeight: 600,
    letterSpacing: '0.5px',
    color: '#ffffff',
    whiteSpace: 'nowrap',
    '&:hover': {
      opacity: 0.9,
    },
  },
  dashboardArea: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    gap: '12px',
    minHeight: 0,
    position: 'relative',
    '@media (max-width: 1050px)': {
      gap: 0,
    },
  },
  mapCard: {
    flex: 1,
    borderRadius: '20px',
    overflow: 'hidden',
    position: 'relative',
    boxShadow: '0 8px 32px rgba(15,79,72,0.08)',
    minHeight: '200px',
    backgroundColor: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    '@media (max-width: 1050px)': {
      borderRadius: 0,
      boxShadow: 'none',
    },
  },
  mapCardFullscreen: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2000,
    borderRadius: 0,
    backgroundColor: '#f8faf9',
  },
  deviceListCard: {
    width: '100%',
    maxHeight: '350px',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor:
      theme.palette.mode === 'dark' ? 'rgba(30,30,30,0.95)' : 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(12px)',
    borderRadius: '16px',
    boxShadow: '0 8px 32px rgba(15,79,72,0.1)',
    border:
      theme.palette.mode === 'dark'
        ? `1px solid ${theme.palette.divider}`
        : '1px solid rgba(15,79,72,0.08)',
    overflow: 'hidden',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    flexShrink: 0,
    '@media (max-width: 1050px)': {
      maxHeight: '300px',
      borderRadius: '12px 12px 0 0',
    },
  },
  deviceListCardFloating: {
    position: 'fixed',
    bottom: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: 'calc(100% - 48px)',
    maxWidth: '1400px',
    maxHeight: '320px',
    zIndex: 2100,
    '@media (max-width: 1050px)': {
      width: '100%',
      left: 0,
      right: 0,
      transform: 'none',
      bottom: '56px',
    },
  },
  deviceListCardHidden: {
    maxHeight: '48px',
    '& .device-list-table-wrapper': {
      display: 'none',
    },
  },
  deviceListHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    borderBottom: `1px solid ${theme.palette.mode === 'dark' ? '#333' : '#e8ecea'}`,
    cursor: 'pointer',
    userSelect: 'none',
    flexShrink: 0,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  listTitle: {
    fontSize: '0.85rem',
    fontWeight: 800,
    color: '#0F4F48',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  deviceCount: {
    fontSize: '0.7rem',
    fontWeight: 700,
    color: '#ffffff',
    backgroundColor: '#0F4F48',
    borderRadius: '10px',
    padding: '2px 8px',
    minWidth: '24px',
    textAlign: 'center',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  searchContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: theme.palette.mode === 'dark' ? '#1e2421' : '#f5f8f6',
    borderRadius: '10px',
    padding: '8px 12px',
    width: '280px',
    transition: 'all 0.2s ease',
    '&:focus-within': {
      boxShadow: '0 2px 8px rgba(15,79,72,0.1)',
      backgroundColor: theme.palette.mode === 'dark' ? '#252b28' : '#e8eeea',
    },
  },
  searchIcon: {
    color: '#0F4F48',
    fontSize: '1.1rem',
  },
  searchInput: {
    flex: 1,
    border: 'none',
    background: 'transparent',
    outline: 'none',
    fontSize: '0.8rem',
    fontFamily: "'Poppins', sans-serif",
    color: theme.palette.text.primary,
    '&::placeholder': {
      color: '#889a92',
    },
  },
  toggleBtn: {
    color: '#0F4F48',
    padding: '6px',
    '&:hover': {
      backgroundColor: 'rgba(15,79,72,0.08)',
    },
  },
  tableWrapper: {
    flex: 1,
    overflowY: 'auto',
    minHeight: 0,
  },
}));

const MainPage = () => {
  const { classes } = useStyles();
  const t = useTranslation();
  const [addDeviceOpen, setAddDeviceOpen] = useState(false);
  const desktop = useMediaQuery('(min-width:1050px)');
  const selectedDeviceId = useSelector((state) => state.devices.selectedId);
  const positions = useSelector((state) => state.session.positions);
  const devices = useSelector((state) => state.devices.items);
  const [filteredPositions, setFilteredPositions] = useState([]);
  const selectedPosition = filteredPositions.find(
    (position) => selectedDeviceId && position.deviceId === selectedDeviceId,
  );
  const [filteredDevices, setFilteredDevices] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [filter, setFilter] = usePersistedState('deviceFilter', {
    statuses: [],
    groups: [],
    geofences: [],
  });
  const [filterSort, setFilterSort] = usePersistedState('filterSort', '');
  const [filterMap, setFilterMap] = usePersistedState('filterMap', false);
  const [deviceListOpen, setDeviceListOpen] = useState(true);
  const [eventsOpen, setEventsOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (desktop) {
      setDeviceListOpen(true);
    }
  }, [desktop]);

  const onEventsClick = useCallback(() => setEventsOpen(true), [setEventsOpen]);
  const toggleFullscreen = useCallback(() => setFullscreen((value) => !value), []);

  useFilter(
    keyword,
    filter,
    filterSort,
    filterMap,
    positions,
    setFilteredDevices,
    setFilteredPositions,
  );

  const deviceCount = Object.keys(devices).length;

  return (
    <Box className={classes.mainContent}>
      <GlobalStyles
        styles={{
          '.status-card-popup .maplibregl-popup-content': {
            backgroundColor: 'transparent !important',
            padding: '0 !important',
            boxShadow: 'none !important',
            border: 'none !important',
          },
          '.status-card-popup .maplibregl-popup-tip': {
            borderTopColor: '#104437 !important',
          },
        }}
      />
      {/* Breadcrumbs & Header */}
      <Box sx={{ display: desktop ? 'flex' : 'none', flexDirection: 'column', gap: 1 }}>
        <Typography
          sx={{
            fontSize: '0.8rem',
            color: '#999',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          {t('navigationGeneral')} <span style={{ color: '#ccc' }}>&raquo;</span>
          <span
            style={{
              fontWeight: 600,
              background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {t('navigationLiveMap')}
          </span>
        </Typography>

        <Box className={classes.pageTitleContainer}>
          <Box>
            <Typography className={classes.pageHeader}>Live Fleet Map</Typography>
            <Typography className={classes.pageSubheader}>
              Track your vehicles in real time and monitor fleet activity across all locations.
            </Typography>
          </Box>
          <Button
            variant="contained"
            className={classes.addButton}
            onClick={() => setAddDeviceOpen(true)}
            startIcon={<img src="/icon/add.png" style={{ width: 18, height: 18 }} alt="" />}
          >
            Add Device
          </Button>
        </Box>
      </Box>

      {/* Dashboard Area */}
      <Box className={classes.dashboardArea}>
        {/* Map Card */}
        <Box className={`${classes.mapCard} ${fullscreen ? classes.mapCardFullscreen : ''}`}>
          <MapStats />
          <Suspense fallback={null}>
            <MainMap
              filteredPositions={
                filteredPositions.length > 0 ? filteredPositions : Object.values(positions)
              }
              selectedPosition={selectedPosition}
              onEventsClick={onEventsClick}
              fullscreen={fullscreen}
              onToggleFullscreen={toggleFullscreen}
            />
          </Suspense>
        </Box>

        {/* Device List Card: docked below the map in normal mode, floating over the map in fullscreen */}
        <Box
          className={`${classes.deviceListCard} ${
            fullscreen ? classes.deviceListCardFloating : ''
          } ${deviceListOpen ? '' : classes.deviceListCardHidden}`}
        >
          <Box
            className={classes.deviceListHeader}
            onClick={() => setDeviceListOpen(!deviceListOpen)}
          >
            <Box className={classes.headerLeft}>
              <Typography className={classes.listTitle}>Device List</Typography>
              <Typography className={classes.deviceCount}>{deviceCount}</Typography>
              <IconButton size="small" sx={{ color: '#0F4F48', ml: 0.5 }}>
                {deviceListOpen ? (
                  <VisibilityOffIcon sx={{ fontSize: '1.2rem' }} />
                ) : (
                  <VisibilityIcon sx={{ fontSize: '1.2rem' }} />
                )}
              </IconButton>
            </Box>
            <Box className={classes.headerRight} onClick={(e) => e.stopPropagation()}>
              <Box className={classes.searchContainer}>
                <SearchIcon className={classes.searchIcon} />
                <input
                  type="text"
                  className={classes.searchInput}
                  placeholder={t('sharedSearchDevices')}
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </Box>
              {!desktop && (
                <IconButton
                  size="small"
                  onClick={() => setAddDeviceOpen(true)}
                  sx={{
                    background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
                    color: 'white',
                    '&:hover': { opacity: 0.9 },
                  }}
                >
                  <AddIcon />
                </IconButton>
              )}
            </Box>
          </Box>
          <Box
            className="device-list-table-wrapper"
            sx={{
              flex: 1,
              minHeight: 0,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <DeviceListTable devices={filteredDevices} />
          </Box>
        </Box>
      </Box>

      <EventsDrawer open={eventsOpen} onClose={() => setEventsOpen(false)} />

      <AddDeviceModal
        open={addDeviceOpen}
        onClose={() => setAddDeviceOpen(false)}
        onDeviceAdded={() => setAddDeviceOpen(false)}
      />
    </Box>
  );
};

export default MainPage;
