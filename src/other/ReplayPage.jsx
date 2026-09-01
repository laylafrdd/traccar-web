import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  IconButton,
  Slider,
  Typography,
  Box,
  Button,
  FormControl,
  Select,
  MenuItem,
  TextField,
  CircularProgress,
  Paper,
  Menu,
  Collapse,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import StopIcon from '@mui/icons-material/Stop';
import SkipPreviousIcon from '@mui/icons-material/SkipPrevious';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';

import MapView from '../map/core/MapView';
import MapRoutePath from '../map/MapRoutePath';
import MapRoutePoints from '../map/MapRoutePoints';
import MapPositions from '../map/MapPositions';
import MapRouteStops from '../map/MapRouteStops';
import { useTranslation } from '../common/components/LocalizationProvider';
import { useCatch } from '../reactHelper';
import MapCamera from '../map/MapCamera';
import MapGeofence from '../map/MapGeofence';
import MapScale from '../map/MapScale';
import fetchOrThrow from '../common/util/fetchOrThrow';
import MapOverlay from '../map/overlay/MapOverlay';

/* ─── stats helper ─── */
const computeStats = (positions) => {
  if (!positions || !positions.length) return { distance: '0.0', avgSpeed: 0 };
  let totalSpeed = 0;
  let distKm = 0;
  positions.forEach((p, i) => {
    totalSpeed += p.speed || 0;
    if (i > 0) {
      const prev = positions[i - 1];
      const R = 6371;
      const dLat = ((p.latitude - prev.latitude) * Math.PI) / 180;
      const dLon = ((p.longitude - prev.longitude) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((prev.latitude * Math.PI) / 180) *
          Math.cos((p.latitude * Math.PI) / 180) *
          Math.sin(dLon / 2) ** 2;
      distKm += R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
  });
  return {
    distance: distKm.toFixed(1),
    avgSpeed: Math.round((totalSpeed / positions.length) * 1.852),
  };
};

const computeStops = (positions, thresholdMinutes = 5) => {
  const stops = [];
  if (!positions || positions.length < 2) return stops;
  let stopStart = null;
  for (let i = 0; i < positions.length; i++) {
    const p = positions[i];

    const isStopped = (p.speed || 0) < 0.1;
    if (isStopped) {
      if (!stopStart) {
        stopStart = p;
      }
    } else {
      if (stopStart) {
        const duration = dayjs(p.fixTime).diff(dayjs(stopStart.fixTime), 'minute');
        if (duration >= thresholdMinutes) {
          const isIdle = stopStart.attributes && stopStart.attributes.ignition === true;
          stops.push({
            ...stopStart,
            duration,
            endTime: p.fixTime,
            type: isIdle ? 'idle' : 'parking',
          });
        }
        stopStart = null;
      }
    }
  }
  return stops;
};

const PERIODS = [
  { value: 'today', label: 'reportToday' },
  { value: 'yesterday', label: 'reportYesterday' },
  { value: 'thisWeek', label: 'reportThisWeek' },
  { value: 'previousWeek', label: 'reportPreviousWeek' },
  { value: 'thisMonth', label: 'reportThisMonth' },
  { value: 'previousMonth', label: 'reportPreviousMonth' },
  { value: 'custom', label: 'reportCustom' },
];

/* ─── styles ─── */
const useStyles = makeStyles()((theme) => ({
  /* Cover the entire viewport — above Header & Sidebar */
  root: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1300,
    backgroundColor: '#f0ede8',
    animation: 'slideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    '@keyframes slideIn': {
      '0%': { transform: 'translateX(100%)', opacity: 0 },
      '100%': { transform: 'translateX(0)', opacity: 1 },
    },
  },

  /* ─── Left Panel ─── */
  panel: {
    position: 'absolute',
    top: '30px',
    left: '30px',
    zIndex: 10,
    width: '270px',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
    display: 'flex',
    flexDirection: 'column',
    [theme.breakpoints.down('sm')]: {
      top: '10px',
      left: '10px',
      right: '10px',
      width: 'auto',
    },
  },

  /* Panel header - green gradient */
  panelHeader: {
    background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
    padding: '11px 14px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  backBtn: {
    color: '#fff',
    padding: '2px',
    '&:hover': { background: 'rgba(255,255,255,0.15)' },
  },
  panelTitle: {
    color: '#fff',
    fontWeight: 600,
    fontSize: '0.9rem',
    letterSpacing: '0.06em',
  },

  /* Panel body - filter fields */
  panelBody: {
    backgroundColor: '#fff',
    padding: '14px 14px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },

  sectionLabel: {
    fontSize: '0.7rem',
    fontWeight: 600,
    letterSpacing: '0.1em',
    fontFamily: 'Poppins',
    color: '#1E1E1E',
    textTransform: 'uppercase',
    marginBottom: '5px',
  },

  styledControl: {
    '& .MuiOutlinedInput-root': {
      borderRadius: '10px',
      fontSize: '0.82rem',
      backgroundColor: '#f2f2f2',
      '& fieldset': { border: 'none' } /* hapus border default */,
      '&:hover': { backgroundColor: '#ebebeb' },
      '&.Mui-focused': { backgroundColor: '#ebebeb' },
    },
    '& .MuiSelect-select': {
      fontSize: '0.83rem',
      fontWeight: 500,
      color: '#333',
      padding: '10px 12px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    '& .MuiSelect-icon': { color: '#555', right: '10px' },
  },

  generateBtn: {
    background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
    color: '#fff',
    borderRadius: '8px',
    textTransform: 'none',
    fontWeight: 500,
    fontSize: '0.82rem',
    fontFamily: 'Poppins',
    padding: '9px 0',
    boxShadow: '0 3px 10px rgba(18,150,97,0.4)',
    letterSpacing: '0.06em',
    '&:hover': { opacity: 0.92 },
    '&.Mui-disabled': {
      background: '#e0e0e0',
      color: '#aaa',
      boxShadow: 'none',
    },
  },

  /* Stats */
  statRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px',
  },
  statCard: {
    border: '1.0px solid #104437',
    borderRadius: '8px',
    backgroundColor: '#F9FFF8',
    padding: '10px 10px',
  },
  statCardLabel: {
    fontSize: '0.6rem',
    fontWeight: 400,
    color: '#1E1E1E',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    marginBottom: '4px',
  },
  statCardValue: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#104437',
    lineHeight: 1,
  },
  statCardUnit: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#104437',
    marginLeft: '2px',
  },

  /* ─── Bottom Player Bar (floating card, centered) ─── */
  playerBar: {
    position: 'absolute',
    bottom: '50px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: 'calc(100% - 300px)' /* leave space for left panel */,
    maxWidth: '860px',
    zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.97)',
    backdropFilter: 'blur(10px)',
    borderRadius: '10px',
    border: '1px solid rgba(0,0,0,0.07)',
    boxShadow: '0 4px 24px rgba(0,0,0,0.14)',
    padding: '15px 18px 15px',
    [theme.breakpoints.down('sm')]: {
      width: 'calc(100% - 20px)',
      bottom: '10px',
      padding: '10px 14px 10px',
    },
  },

  /* Timeline timestamps */
  timesRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0px',
    paddingBottom: '0px',
  },
  timeTag: {
    fontSize: '0.6rem',
    color: '#888',
    fontVariantNumeric: 'tabular-nums',
  },

  slider: {
    color: '#129661',
    height: 4,
    marginTop: '-6px',
    marginBottom: '2px',
    '& .MuiSlider-thumb': {
      width: 16,
      height: 16,
      backgroundColor: '#129661',
      boxShadow: '0 0 0 3px rgba(18,150,97,0.22)',
      '&:hover': { boxShadow: '0 0 0 5px rgba(18,150,97,0.3)' },
    },
    '& .MuiSlider-rail': { backgroundColor: 'rgba(0,0,0,0.12)' },
    '& .MuiSlider-track': { backgroundColor: '#129661' },
    '& .MuiSlider-mark': {
      width: 2,
      height: 2,
      borderRadius: '50%',
      backgroundColor: 'rgba(18,150,97,0.35)',
    },
  },

  /* Controls */
  controlsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    marginTop: '4px',
    [theme.breakpoints.down('sm')]: {
      flexDirection: 'column',
      gap: '12px',
      justifyContent: 'center',
    },
  },
  /* kiri: speed + timestamp */
  infoLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
    minWidth: '240px',
    [theme.breakpoints.down('sm')]: {
      justifyContent: 'center',
      gap: '16px',
      width: '100%',
      minWidth: 'auto',
    },
  },
  infoBlock: {
    display: 'flex',
    flexDirection: 'column',
  },
  infoDivider: {
    width: '1px',
    height: '32px',
    backgroundColor: '#e0e0e0',
  },
  infoLabel: {
    fontSize: '0.6rem',
    fontWeight: 400,
    color: '#999',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    fontFamily: 'Poppins',
    // add bottom padding
    paddingBottom: '5px',
  },
  infoValue: {
    fontSize: '1rem',
    fontWeight: 800,
    fontVariantNumeric: 'tabular-nums',
    lineHeight: 1.3,
    background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '0.06em',
    backgroundClip: 'text',
    fontFamily: 'Poppins',
  },
  /* tengah: tombol play */
  controlBtns: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    flex: '0 0 auto',
    [theme.breakpoints.down('sm')]: {
      marginTop: '0px',
    },
  },
  iconBtnGray: {
    color: '#555',
    padding: '10px',
    '&:hover': { color: '#129661' },
    '&.Mui-disabled': { color: '#ccc' },
  },
  playBtnCircle: {
    background: 'none',
    border: 'none',
    boxShadow: 'none',
    padding: '5px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '&:hover': { background: 'none', opacity: 0.8 },
    '&.Mui-disabled': { opacity: 0.3 },
  },
  chipGroup: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flex: 1,
    minWidth: '200px',
    [theme.breakpoints.down('sm')]: {
      justifyContent: 'center',
      width: '100%',
      minWidth: 'auto',
      gap: '12px',
    },
  },
  /* gradient border chip wrapper */
  gradientChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '4px 12px',
    borderRadius: '5px',
    background:
      'linear-gradient(white, white) padding-box, linear-gradient(90deg, #0F4F48, #129661) border-box',
    border: '1.5px solid transparent',
    cursor: 'pointer',
    fontSize: '0.72rem',
    fontWeight: 600,
    userSelect: 'none',
    '&:hover': {
      background:
        'linear-gradient(rgba(18,150,97,0.05), rgba(18,150,97,0.05)) padding-box, linear-gradient(90deg, #0F4F48, #129661) border-box',
    },
  },
  gradientChipIcon: {
    fontSize: '14px !important',
    background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    fontFamily: 'Poppins',
  },
  gradientChipLabel: {
    background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    fontFamily: 'Poppins',
    fontWeight: 600,
    fontSize: '0.72rem',
  },
}));

/* ═══════════════════════════════════ Component ══════════════════════════════════ */
const ReplayPage = () => {
  const t = useTranslation();
  const { classes } = useStyles();
  const navigate = useNavigate();
  const timerRef = useRef();

  const [searchParams, setSearchParams] = useSearchParams();

  /* ── Redux ── */
  const defaultDeviceId = useSelector((state) => state.devices.selectedId);
  const devicesMap = useSelector((state) => state.devices.items);
  const deviceList = useMemo(
    () => Object.values(devicesMap).sort((a, b) => a.name.localeCompare(b.name)),
    [devicesMap],
  );

  /* ── State (identical to original) ── */
  const [positions, setPositions] = useState([]);
  const [index, setIndex] = useState(0);
  const [selectedDeviceId, setSelectedDeviceId] = useState(defaultDeviceId || '');
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(1); /* 1x 2x 5x 10x */
  const [speedAnchor, setSpeedAnchor] = useState(null); /* Menu anchor */
  const [panelOpen, setPanelOpen] = useState(true);

  const themeTheme = useTheme();
  const isDesktop = useMediaQuery(themeTheme.breakpoints.up('sm'));

  /* Local filter state */
  const [period, setPeriod] = useState('today');
  const [customFrom, setCustomFrom] = useState(() =>
    dayjs().subtract(1, 'hour').locale('en').format('YYYY-MM-DDTHH:mm'),
  );
  const [customTo, setCustomTo] = useState(() => dayjs().locale('en').format('YYYY-MM-DDTHH:mm'));

  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const loaded = Boolean(from && to && !loading && positions.length);
  const stats = useMemo(() => (loaded ? computeStats(positions) : null), [loaded, positions]);
  const stops = useMemo(() => (loaded ? computeStops(positions) : []), [loaded, positions]);

  /* ── Identical timers from original ── */
  useEffect(() => {
    if (!from && !to) setPositions([]);
  }, [from, to]);

  useEffect(() => {
    if (playing && positions.length > 0) {
      timerRef.current = setInterval(() => setIndex((i) => i + 1), Math.round(500 / playSpeed));
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [playing, positions, playSpeed]);

  useEffect(() => {
    if (index >= positions.length - 1) {
      clearInterval(timerRef.current);
      setPlaying(false);
    }
  }, [index, positions]);

  /* ── Callbacks (identical to original) ── */
  const onPointClick = useCallback((_, i) => setIndex(i), []);

  /* ── Fetch positions (same logic as original onShow) ── */
  const handleGenerate = useCatch(async () => {
    if (!selectedDeviceId) return;
    let selectedFrom;
    let selectedTo;
    switch (period) {
      case 'today':
        selectedFrom = dayjs().startOf('day');
        selectedTo = dayjs().endOf('day');
        break;
      case 'yesterday':
        selectedFrom = dayjs().subtract(1, 'day').startOf('day');
        selectedTo = dayjs().subtract(1, 'day').endOf('day');
        break;
      case 'thisWeek':
        selectedFrom = dayjs().startOf('week');
        selectedTo = dayjs().endOf('week');
        break;
      case 'previousWeek':
        selectedFrom = dayjs().subtract(1, 'week').startOf('week');
        selectedTo = dayjs().subtract(1, 'week').endOf('week');
        break;
      case 'thisMonth':
        selectedFrom = dayjs().startOf('month');
        selectedTo = dayjs().endOf('month');
        break;
      case 'previousMonth':
        selectedFrom = dayjs().subtract(1, 'month').startOf('month');
        selectedTo = dayjs().subtract(1, 'month').endOf('month');
        break;
      default:
        selectedFrom = dayjs(customFrom, 'YYYY-MM-DDTHH:mm');
        selectedTo = dayjs(customTo, 'YYYY-MM-DDTHH:mm');
        break;
    }
    const fromIso = selectedFrom.toISOString();
    const toIso = selectedTo.toISOString();

    const newParams = new URLSearchParams(searchParams);
    newParams.set('from', fromIso);
    newParams.set('to', toIso);
    setSearchParams(newParams, { replace: true });

    setLoading(true);
    const query = new URLSearchParams({ deviceId: selectedDeviceId, from: fromIso, to: toIso });
    try {
      const response = await fetchOrThrow(`/api/positions?${query.toString()}`);
      setIndex(0);
      const data = await response.json();
      setPositions(data);
      if (!data.length) throw Error(t('sharedNoData'));
    } finally {
      setLoading(false);
    }
  });

  /* ── Download KML (identical to original) ── */
  // handleDownload is unused but may be used for future KML export feature

  /* computed display values */
  const currentPos = positions[index];
  const currentSpeed = currentPos ? Math.round((currentPos.speed || 0) * 1.852) : 0;
  const currentTime = currentPos ? dayjs(currentPos.fixTime).format('HH:mm:ss') : '--:--:--';

  /* Sample time labels evenly along the timeline */
  const timeLabels = useMemo(() => {
    if (!positions.length) return [];
    const maxLabels = isDesktop ? 6 : 3;
    const step = Math.max(1, Math.floor(positions.length / maxLabels));
    const labels = [];
    for (let i = 0; i < positions.length; i += step) {
      labels.push({
        i,
        label: dayjs(positions[i].fixTime).format('hh:mm A'),
      });
    }
    return labels;
  }, [positions, isDesktop]);

  /* ───────────────────── render ───────────────────── */
  return (
    <div className={classes.root}>
      {/* ── Full-screen map ── */}
      <MapView>
        <MapOverlay />
        <MapGeofence />
        <MapRoutePath positions={positions} />
        <MapRoutePoints positions={positions} onClick={onPointClick} showSpeedControl />
        <MapRouteStops stops={stops} />
        {index < positions.length && (
          <MapPositions
            positions={[positions[index]]}
            selectedDeviceId={selectedDeviceId}
            titleField={false}
          />
        )}
      </MapView>
      <MapScale />
      <MapCamera positions={positions} />

      {/* ── Left Panel ── */}
      <Paper className={classes.panel} elevation={0}>
        {/* Green header */}
        <Box
          className={classes.panelHeader}
          onClick={() => !isDesktop && setPanelOpen(!panelOpen)}
          sx={{ cursor: isDesktop ? 'default' : 'pointer' }}
        >
          <IconButton
            className={classes.backBtn}
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              navigate(-1);
            }}
          >
            <ArrowBackIcon sx={{ fontSize: '18px' }} />
          </IconButton>
          <Typography className={classes.panelTitle} sx={{ flexGrow: 1 }}>
            Route Replay
          </Typography>
          {!isDesktop &&
            (panelOpen ? (
              <ExpandLessIcon sx={{ color: '#fff', fontSize: '20px' }} />
            ) : (
              <ExpandMoreIcon sx={{ color: '#fff', fontSize: '20px' }} />
            ))}
        </Box>

        {/* Filter body */}
        <Collapse in={panelOpen || isDesktop}>
          <Box className={classes.panelBody}>
            {/* DEVICES */}
            <Box>
              <Typography className={classes.sectionLabel}>Devices</Typography>
              <FormControl fullWidth size="small" className={classes.styledControl}>
                <Select
                  displayEmpty
                  value={selectedDeviceId}
                  onChange={(e) => setSelectedDeviceId(e.target.value)}
                  startAdornment={
                    <Box
                      component="img"
                      src="/icon/fleet_view.png"
                      alt="device"
                      sx={{
                        width: 18,
                        height: 18,
                        mr: '6px',
                        flexShrink: 0,
                        filter: 'hue-rotate(90deg) saturate(1.5)',
                      }}
                    />
                  }
                  renderValue={(val) => {
                    const dev = deviceList.find((d) => d.id === val);
                    return dev ? dev.name : <span style={{ color: '#999' }}>All Devices</span>;
                  }}
                >
                  {deviceList.map((d) => (
                    <MenuItem key={d.id} value={d.id} sx={{ fontSize: '0.82rem' }}>
                      {d.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* PERIOD */}
            <Box>
              <Typography className={classes.sectionLabel}>Period</Typography>
              <FormControl fullWidth size="small" className={classes.styledControl}>
                <Select
                  displayEmpty
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  startAdornment={
                    <CalendarMonthIcon
                      sx={{ fontSize: '17px', mr: '6px', color: '#666', flexShrink: 0 }}
                    />
                  }
                >
                  {PERIODS.map((p) => (
                    <MenuItem key={p.value} value={p.value} sx={{ fontSize: '0.82rem' }}>
                      {t(p.label)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Custom date range */}
            {period === 'custom' && (
              <>
                <TextField
                  fullWidth
                  size="small"
                  label={t('reportFrom')}
                  type="datetime-local"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className={classes.styledControl}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <TextField
                  fullWidth
                  size="small"
                  label={t('reportTo')}
                  type="datetime-local"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className={classes.styledControl}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </>
            )}

            {/* Generate Route button */}
            <Button
              fullWidth
              variant="contained"
              className={classes.generateBtn}
              disabled={!selectedDeviceId || loading}
              onClick={() => {
                handleGenerate();
                if (!isDesktop) setPanelOpen(false); // auto-collapse when generating on mobile
              }}
              sx={{ mb: { xs: 2, sm: 5 } }}
              startIcon={
                loading ? (
                  <CircularProgress size={13} sx={{ color: 'rgba(255,255,255,0.7)' }} />
                ) : (
                  <PlayArrowIcon sx={{ fontSize: '15px' }} />
                )
              }
            >
              {loading ? t('sharedLoading') : 'Generate Route'}
            </Button>

            {/* Stats cards — only when loaded */}
            {loaded && stats && (
              <Box className={classes.statRow}>
                <Box className={classes.statCard}>
                  <Typography className={classes.statCardLabel}>Total Distance</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
                    <Typography className={classes.statCardValue}>{stats.distance}</Typography>
                    <Typography className={classes.statCardUnit}> Km</Typography>
                  </Box>
                </Box>
                <Box className={classes.statCard}>
                  <Typography className={classes.statCardLabel}>Avg Speed</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
                    <Typography className={classes.statCardValue}>{stats.avgSpeed}</Typography>
                    <Typography className={classes.statCardUnit}> Km/H</Typography>
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        </Collapse>
      </Paper>

      {/* ── Bottom Player Bar — only when loaded ── */}
      {loaded && (
        <Box className={classes.playerBar}>
          {/* Time stamps row */}
          <Box className={classes.timesRow}>
            {timeLabels.map(({ i, label }) => (
              <Typography key={i} className={classes.timeTag}>
                {label}
              </Typography>
            ))}
          </Box>

          {/* Slider */}
          <Slider
            className={classes.slider}
            max={positions.length - 1}
            step={1}
            value={index}
            onChange={(_, i) => setIndex(i)}
          />

          {/* Controls row — 3 kolom */}
          <Box className={classes.controlsRow}>
            {/* KIRI: Speed + Timestamp berdampingan */}
            <Box className={classes.infoLeft}>
              <Box className={classes.infoBlock}>
                <Typography className={classes.infoLabel}>Current Speed</Typography>
                <Typography className={classes.infoValue}>
                  {currentSpeed}
                  <span
                    style={{
                      fontSize: '0.6rem',
                      fontWeight: 600,
                      color: '#555',
                      letterSpacing: '0.06em',
                      fontFamily: 'Poppins',
                    }}
                  >
                    {' '}
                    KM/H
                  </span>
                </Typography>
              </Box>
              <Box className={classes.infoDivider} />
              <Box className={classes.infoBlock}>
                <Typography className={classes.infoLabel}>Current Timestamp</Typography>
                <Typography className={classes.infoValue}>{currentTime}</Typography>
              </Box>
            </Box>

            {/* TENGAH: Playback buttons */}
            <Box className={classes.controlBtns}>
              {/* Back to start */}
              <IconButton
                className={classes.iconBtnGray}
                onClick={() => {
                  setIndex(0);
                  setPlaying(false);
                }}
                disabled={playing || index <= 0}
              >
                <SkipPreviousIcon />
              </IconButton>

              {/* Play / Pause — gunakan play.png */}
              <IconButton
                className={classes.playBtnCircle}
                onClick={() => setPlaying(!playing)}
                disabled={index >= positions.length - 1}
              >
                {playing ? (
                  <PauseIcon sx={{ color: '#129661' }} />
                ) : (
                  <Box
                    component="img"
                    src="/icon/play.png"
                    alt="play"
                    sx={{ width: 50, height: 50 }}
                  />
                )}
              </IconButton>

              {/* Stop */}
              <IconButton
                className={classes.iconBtnGray}
                onClick={() => {
                  setPlaying(false);
                  setIndex(0);
                }}
                disabled={!playing && index === 0}
              >
                <StopIcon />
              </IconButton>
            </Box>

            {/* Right chips — gradient border */}
            <Box className={classes.chipGroup}>
              {/* Speed chip — buka menu pilihan kecepatan */}
              <Box
                className={classes.gradientChip}
                onClick={(e) => setSpeedAnchor(e.currentTarget)}
              >
                <Box
                  component="img"
                  src="/icon/speed.png"
                  alt="speed"
                  sx={{ width: 14, height: 14 }}
                />
                <Typography className={classes.gradientChipLabel}>
                  {`Speed ${playSpeed}x`}
                </Typography>
              </Box>

              {/* Speed Menu */}
              <Menu
                anchorEl={speedAnchor}
                open={Boolean(speedAnchor)}
                onClose={() => setSpeedAnchor(null)}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                PaperProps={{
                  sx: {
                    borderRadius: '10px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
                    border: '1px solid rgba(0,0,0,0.06)',
                    minWidth: '110px',
                    py: 0.5,
                  },
                }}
              >
                {[1, 2, 5, 10].map((s) => (
                  <MenuItem
                    key={s}
                    selected={s === playSpeed}
                    onClick={() => {
                      setPlaySpeed(s);
                      setSpeedAnchor(null);
                    }}
                    sx={{
                      fontSize: '0.82rem',
                      fontWeight: s === playSpeed ? 700 : 400,
                      color: s === playSpeed ? '#129661' : '#333',
                      px: 2,
                      py: 0.75,
                      '&.Mui-selected': { backgroundColor: 'rgba(18,150,97,0.07)' },
                      '&:hover': { backgroundColor: 'rgba(18,150,97,0.05)' },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {s === playSpeed && (
                        <Box
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #0F4F48, #129661)',
                            flexShrink: 0,
                          }}
                        />
                      )}
                      {s !== playSpeed && <Box sx={{ width: 6, flexShrink: 0 }} />}
                      <Typography
                        sx={{ fontSize: 'inherit', fontWeight: 'inherit', color: 'inherit' }}
                      >
                        {`${s}x`}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Menu>

              {/* Replay chip */}
              <Box
                className={classes.gradientChip}
                onClick={() => {
                  setIndex(0);
                  setPlaying(true);
                }}
              >
                <Box
                  component="img"
                  src="/icon/replay.png"
                  alt="replay"
                  sx={{ width: 14, height: 14 }}
                />
                <Typography className={classes.gradientChipLabel}>Replay</Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </div>
  );
};

export default ReplayPage;
