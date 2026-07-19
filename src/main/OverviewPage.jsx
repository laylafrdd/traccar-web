import { useState, useEffect, useRef } from 'react';
import { Box, Typography, Card } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useTranslation } from '../common/components/LocalizationProvider';
import { useSelector, useDispatch } from 'react-redux';
import MainMap from './MainMap';
import OverviewStatusCard from './OverviewStatusCard';
import { devicesActions } from '../store';
import { map } from '../map/core/MapView';
import { InputBase, Paper, IconButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PeopleIcon from '@mui/icons-material/People';
import DashboardIcon from '@mui/icons-material/Dashboard';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

const useStyles = makeStyles()((theme) => ({
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: '24px',
    '@media (max-width: 600px)': {
      padding: '16px',
    },
    backgroundColor: theme.palette.mode === 'dark' ? '#121212' : '#f8faf9',
    overflowY: 'auto',
    gap: '10px',
    height: '100%',
  },
  pageTitleContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  pageHeader: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: theme.palette.text.primary,
    marginTop: theme.spacing(1.5),
    marginBottom: '5px',
    fontFamily: "'Poppins', sans-serif",
    letterSpacing: '0.01em',
    '@media (max-width: 600px)': {
      fontSize: '1.1rem',
    },
  },
  pageSubheader: {
    fontSize: '0.9rem',
    fontWeight: 400,
    color: theme.palette.text.secondary,
    marginTop: theme.spacing(1),
    fontFamily: "'Poppins', sans-serif",
    letterSpacing: '0.01em',
    maxWidth: '800px',
  },
  gradientText: {
    background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    fontWeight: 500,
    fontSize: '0.9rem',
    fontFamily: "'Geist', sans-serif",
  },
  cardsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px',
    '@media (min-width: 600px)': {
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '20px',
    },
    '@media (min-width: 900px)': {
      gridTemplateColumns: 'repeat(4, 1fr)',
    },
    width: '100%',
  },
  statCard: {
    borderRadius: '8px',
    boxShadow: theme.palette.mode === 'dark' ? 'none' : '0 4px 20px rgba(0,0,0,0.05)',
    border:
      theme.palette.mode === 'dark' ? `1px solid ${theme.palette.divider}` : '1px solid #ebebeb',
    padding: '10px 12px',
    display: 'flex',
    flexDirection: 'column',
    '@media (max-width: 600px)': {
      padding: '8px 10px',
    },
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '6px',
  },
  statIconBox: {
    width: '32px',
    height: '32px',
    borderRadius: '5px',
    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(18, 150, 97, 0.15)' : '#DCF3D8',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: '1.3rem',
    fontWeight: 700,
    color: theme.palette.text.primary,
    fontFamily: "'Poppins', sans-serif",
    '@media (max-width: 600px)': {
      fontSize: '1.1rem',
    },
  },
  statLabel: {
    fontSize: '0.75rem',
    color: '#999',
    marginBottom: '2px',
    fontWeight: 400,
    letterSpacing: '0.01em',
    fontFamily: "'Poppins', sans-serif",
    '@media (max-width: 600px)': {
      fontSize: '0.65rem',
    },
  },
  mapSection: {
    borderRadius: '8px',
    boxShadow: theme.palette.mode === 'dark' ? 'none' : '0 4px 20px rgba(0,0,0,0.05)',
    border:
      theme.palette.mode === 'dark' ? `1px solid ${theme.palette.divider}` : '1px solid #ebebeb',
    backgroundColor: theme.palette.background.paper,
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: '500px',
    overflow: 'hidden',
  },
  mapHeader: {
    padding: '12px 16px',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
    padding: '0 16px 16px 16px',
    '@media (max-width: 600px)': {
      padding: '0 10px 10px 10px',
    },
    '& .maplibregl-map': {
      borderRadius: '8px',
    },
  },
  searchContainer: {
    position: 'absolute',
    top: 20,
    left: 40,
    zIndex: 10,
    '@media (max-width: 600px)': {
      left: '50%',
      transform: 'translateX(-50%)',
      top: 10,
      width: 'calc(100% - 40px)',
    },
  },
  searchPaper: {
    p: '2px 4px',
    display: 'flex',
    alignItems: 'center',
    width: 280,
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    backgroundColor: '#fff',
    border: '1px solid #ebebeb',
    '@media (max-width: 600px)': {
      width: '100%',
    },
  },
}));

const OVERVIEW_MAP_TIMEOUT = 15000;

const IconGradient = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }}>
    <defs>
      <linearGradient id="icon-gradient" x1="100%" y1="100%" x2="0%" y2="0%">
        <stop stopColor="#129661" offset="0%" />
        <stop stopColor="#0F4F48" offset="100%" />
      </linearGradient>
    </defs>
  </svg>
);

const navigationStyles = {
  breadcrumb: {
    fontSize: '0.8rem',
    color: '#999',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontFamily: "'Poppins', sans-serif",
  },
  breadcrumbActive: {
    fontWeight: 600,
    background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
};

// Compute trend % from [prevCount, currCount]
const calcTrend = (prev, curr) => {
  if (prev === null || prev === undefined || curr === null || curr === undefined) return null;
  if (prev === 0) return curr > 0 ? { label: '+100%', up: true } : null;
  const diff = ((curr - prev) / prev) * 100;
  return { label: (diff >= 0 ? '+' : '') + diff.toFixed(1) + '%', up: diff >= 0 };
};

// Small badge showing % trend
const TrendBadge = ({ prev, curr }) => {
  const trend = calcTrend(prev, curr);
  if (!trend) return null;
  const bg = trend.up ? '#E7FDEF' : '#FEF0EE';
  const col = trend.up ? '#20DB65' : '#f44336';
  const Icon = trend.up ? TrendingUpIcon : TrendingDownIcon;
  return (
    <Box
      sx={{
        borderRadius: '4px',
        padding: '4px 8px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        backgroundColor: bg,
      }}
    >
      <Icon sx={{ color: col, fontSize: 14 }} />
      <Typography sx={{ color: col, fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins' }}>
        {trend.label}
      </Typography>
    </Box>
  );
};

const OverviewPage = () => {
  const { classes } = useStyles();
  const t = useTranslation();
  const dispatch = useDispatch();
  const devices = useSelector((state) => state.devices.items);
  const positions = useSelector((state) => state.session.positions);
  const selectedDeviceId = useSelector((state) => state.devices.selectedId);

  const selectedPosition = Object.values(positions || {}).find(
    (pos) => selectedDeviceId && pos.deviceId === selectedDeviceId,
  );

  useEffect(() => {
    dispatch(devicesActions.selectId(null));
    return () => {
      dispatch(devicesActions.selectId(null));
    };
  }, [dispatch]);

  const [searchQuery, setSearchQuery] = useState('');
  const hasFittedMap = useRef(false);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!searchQuery) return;

    const trimmedQuery = searchQuery.trim();

    // Validate query length (Nominatim recommends max 200 chars)
    if (trimmedQuery.length > 200) return;

    // Basic content validation: reject queries with suspicious patterns
    const suspiciousPatterns = [/<[^>]*>/i, /javascript:/i, /data:/i, /vbscript:/i];
    if (suspiciousPatterns.some((pattern) => pattern.test(trimmedQuery))) return;

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(trimmedQuery)}&format=json&limit=1`,
      );
      const data = await res.json();
      if (data && data.length > 0) {
        map.flyTo({
          center: [parseFloat(data[0].lon), parseFloat(data[0].lat)],
          zoom: 14,
          essential: true,
        });
      }
    } catch (err) {
      console.error('Geocoding error', err);
    }
  };

  // Auto-fit map to show all devices on first load
  useEffect(() => {
    if (hasFittedMap.current) return;
    const positionList = Object.values(positions || {});
    if (positionList.length === 0) return;

    const fitToDevices = () => {
      const lngs = positionList.map((p) => p.longitude);
      const lats = positionList.map((p) => p.latitude);
      const minLng = Math.min(...lngs);
      const maxLng = Math.max(...lngs);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);

      if (minLng === maxLng && minLat === maxLat) {
        map.flyTo({ center: [minLng, minLat], zoom: 13, duration: 1000 });
      } else {
        map.fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat],
          ],
          { padding: { top: 80, bottom: 80, left: 60, right: 60 }, maxZoom: 14, duration: 1000 },
        );
      }
      hasFittedMap.current = true;
    };

    // Poll until map object is created AND fully loaded
    const interval = setInterval(() => {
      try {
        if (map && map.loaded()) {
          clearInterval(interval);
          fitToDevices();
        }
      } catch {
        // Ignore load errors
      }
    }, 300);

    // Stop polling after 15 seconds to avoid memory leak
    const timeout = setTimeout(() => clearInterval(interval), OVERVIEW_MAP_TIMEOUT);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [positions]);

  const iconGradientUrl = 'url(#icon-gradient)';

  // Current counts
  const [usersCount, setUsersCount] = useState(0);
  const totalVehicles = Object.keys(devices || {}).length;
  const totalGpsDevices = Object.keys(positions || {}).length;
  let uniqueCategories = 0;
  try {
    uniqueCategories = new Set(Object.values(devices || {}).map((d) => d.category || 'unknown'))
      .size;
  } catch {
    uniqueCategories = 0;
  }

  const [vehicleTrend, setVehicleTrend] = useState({ prev: null, curr: null });
  const [categoryTrend, setCategoryTrend] = useState({ prev: null, curr: null });
  const [gpsTrend, setGpsTrend] = useState({ prev: null, curr: null });
  const [usersTrend, setUsersTrend] = useState({ prev: null, curr: null });

  // Fetch users count
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch('/api/users?all=true');
        const r = res.ok ? res : await fetch('/api/users');
        if (r.ok) {
          const data = await r.json();
          setUsersCount(data.length);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchUsers();
  }, []);

  // Vehicle, Category & GPS trends using device.lastUpdate (pure Redux, no API call)
  useEffect(() => {
    if (!devices) return;
    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const allDevices = Object.values(devices);

    const activeThisMonth = allDevices.filter(
      (d) => d.lastUpdate && new Date(d.lastUpdate) >= startOfThisMonth,
    );
    const activeLastMonth = allDevices.filter((d) => {
      if (!d.lastUpdate) return false;
      const dt = new Date(d.lastUpdate);
      return dt >= startOfLastMonth && dt < startOfThisMonth;
    });

    // Total Vehicles trend
    setVehicleTrend({ prev: activeLastMonth.length, curr: activeThisMonth.length });

    // Vehicle Types trend
    const catsThis = new Set(activeThisMonth.map((d) => d.category || 'unknown')).size;
    const catsLast = new Set(activeLastMonth.map((d) => d.category || 'unknown')).size;
    setCategoryTrend({ prev: catsLast, curr: catsThis });

    // GPS Devices trend — devices that sent GPS data this month vs last month
    const gpsThis = allDevices.filter(
      (d) => d.lastUpdate && new Date(d.lastUpdate) >= startOfThisMonth,
    ).length;
    const gpsLast = activeLastMonth.length;
    setGpsTrend({ prev: gpsLast, curr: gpsThis });
  }, [devices]);

  // Users trend via localStorage (persists across sessions)
  useEffect(() => {
    if (usersCount === 0) return;
    const now = new Date();
    const thisKey = `${now.getFullYear()}-${now.getMonth() + 1}`;
    const lastKey = `${now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear()}-${now.getMonth() === 0 ? 12 : now.getMonth()}`;

    let stored;
    try {
      stored = JSON.parse(localStorage.getItem('traccar_overview_monthly') || '{}');
    } catch {
      stored = {};
    }
    const lastUsers = stored[lastKey]?.users ?? null;

    if (lastUsers !== null) setUsersTrend({ prev: lastUsers, curr: usersCount });

    // Save this month's snapshot
    stored[thisKey] = { users: usersCount };
    const keys = Object.keys(stored).sort();
    if (keys.length > 3) delete stored[keys[0]];
    localStorage.setItem('traccar_overview_monthly', JSON.stringify(stored));
  }, [usersCount]);

  return (
    <Box className={classes.mainContent}>
      <IconGradient />

      <Typography sx={navigationStyles.breadcrumb}>
        {t('navigationGeneral')} <span style={{ color: '#ccc' }}>&raquo;</span>
        <span style={navigationStyles.breadcrumbActive}>{t('navigationOverview')}</span>
      </Typography>

      <Box className={classes.pageTitleContainer}>
        <Typography className={classes.pageHeader}>Inventory Statistics Overview</Typography>
        <Typography className={classes.pageSubheader}>
          Welcome back. Here is a summary of today's fleet inventory data.
        </Typography>
      </Box>

      {/* Stat Cards */}
      <Box className={classes.cardsContainer}>
        {/* Total Users */}
        <Card className={classes.statCard}>
          <Box className={classes.cardHeader}>
            <Box className={classes.statIconBox}>
              <PeopleIcon sx={{ fill: iconGradientUrl, fontSize: 24 }} />
            </Box>
            <TrendBadge prev={usersTrend.prev} curr={usersTrend.curr} />
          </Box>
          <Typography className={classes.statLabel}>Total Users</Typography>
          <Typography className={classes.statValue}>{usersCount.toLocaleString()}</Typography>
        </Card>

        {/* Total Vehicle Types */}
        <Card className={classes.statCard}>
          <Box className={classes.cardHeader}>
            <Box className={classes.statIconBox}>
              <DashboardIcon sx={{ fill: iconGradientUrl, fontSize: 24 }} />
            </Box>
            <TrendBadge prev={categoryTrend.prev} curr={categoryTrend.curr} />
          </Box>
          <Typography className={classes.statLabel}>Total Vehicle Types</Typography>
          <Typography className={classes.statValue}>{uniqueCategories.toLocaleString()}</Typography>
        </Card>

        {/* Total Vehicles */}
        <Card className={classes.statCard}>
          <Box className={classes.cardHeader}>
            <Box className={classes.statIconBox}>
              <DirectionsCarIcon sx={{ fill: iconGradientUrl, fontSize: 24 }} />
            </Box>
            <TrendBadge prev={vehicleTrend.prev} curr={vehicleTrend.curr} />
          </Box>
          <Typography className={classes.statLabel}>Total Vehicles</Typography>
          <Typography className={classes.statValue}>{totalVehicles.toLocaleString()}</Typography>
        </Card>

        {/* Total GPS Devices */}
        <Card className={classes.statCard}>
          <Box className={classes.cardHeader}>
            <Box className={classes.statIconBox}>
              <GpsFixedIcon sx={{ fill: iconGradientUrl, fontSize: 24 }} />
            </Box>
            <TrendBadge prev={gpsTrend.prev} curr={gpsTrend.curr} />
          </Box>
          <Typography className={classes.statLabel}>Total GPS Devices</Typography>
          <Typography className={classes.statValue}>{totalGpsDevices.toLocaleString()}</Typography>
        </Card>
      </Box>

      {/* Map Section */}
      <Box className={classes.mapSection}>
        <Box className={classes.mapHeader}>
          <Typography
            style={{
              fontWeight: 600,
              fontSize: '1rem',
              marginBottom: '4px',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            Vehicle Distribution by Location
          </Typography>
          <Typography
            style={{ fontSize: '0.8rem', color: '#666', fontFamily: "'Poppins', sans-serif" }}
          >
            Real time fleet density across active service regions
          </Typography>
        </Box>
        <Box className={classes.mapContainer}>
          <Box className={classes.searchContainer}>
            <Paper component="form" onSubmit={handleSearch} className={classes.searchPaper}>
              <InputBase
                sx={{ ml: 1, flex: 1, fontSize: '0.85rem', fontFamily: "'Poppins', sans-serif" }}
                placeholder="Please Enter Address"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <IconButton type="submit" sx={{ p: '8px', color: '#129661' }}>
                <SearchIcon />
              </IconButton>
            </Paper>
          </Box>
          <MainMap
            filteredPositions={Object.values(positions || {})}
            selectedPosition={selectedPosition}
            onEventsClick={() => {}}
            showStatusCard={false}
          />
        </Box>
      </Box>

      {selectedDeviceId && (
        <OverviewStatusCard
          deviceId={selectedDeviceId}
          position={selectedPosition}
          onClose={() => dispatch(devicesActions.selectId(null))}
          showAsPopup
        />
      )}
    </Box>
  );
};

export default OverviewPage;
