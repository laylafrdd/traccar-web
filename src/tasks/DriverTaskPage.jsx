import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import NavigationIcon from '@mui/icons-material/Navigation';
import RouteIcon from '@mui/icons-material/Route';
import CheckIcon from '@mui/icons-material/Check';
import en from '../resources/l10n/en.json';
import id from '../resources/l10n/id.json';
import {
  fillTemplate,
  isFinalStatus,
  linkViewStops,
  navigateUrl,
  routeUrl,
  statusLabelKey,
  stopDisplayLabel,
  taskProgress,
} from './taskModel';
import { taskGradient, taskStatusColors } from './taskTheme';

const POLL_INTERVAL_MS = 30000;
const ACCENT = '#129661';
const FONT = "'Poppins', sans-serif";

const linkProps = { target: '_blank', rel: 'noopener noreferrer' };

const cardSx = { p: 2.5, borderRadius: 3 };

const StopRow = ({ stop, index, isNext, t }) => (
  <Box
    component="li"
    sx={{
      display: 'flex',
      flexDirection: 'column',
      gap: 1.5,
      p: 1.5,
      borderRadius: 2,
      border: '2px solid',
      borderColor: isNext ? ACCENT : 'transparent',
      backgroundColor: isNext ? 'rgba(18, 150, 97, 0.08)' : 'transparent',
      opacity: stop.reached ? 0.55 : 1,
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
      <Box
        sx={{
          flexShrink: 0,
          width: 32,
          height: 32,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 600,
          fontSize: 14,
          color: stop.reached || isNext ? '#fff' : ACCENT,
          backgroundColor: stop.reached || isNext ? ACCENT : 'rgba(18, 150, 97, 0.12)',
        }}
      >
        {stop.reached ? <CheckIcon fontSize="small" /> : index + 1}
      </Box>
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <Typography
          sx={{
            fontFamily: FONT,
            fontWeight: isNext ? 600 : 500,
            overflowWrap: 'anywhere',
            textDecoration: stop.reached ? 'line-through' : 'none',
          }}
        >
          {stopDisplayLabel(stop, index, t)}
        </Typography>
        {stop.note && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontFamily: FONT, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}
          >
            {stop.note}
          </Typography>
        )}
        {stop.reached && (
          <Typography variant="caption" sx={{ fontFamily: FONT, color: ACCENT }}>
            {`✓ ${t('taskReached')}`}
          </Typography>
        )}
      </Box>
    </Box>
    {isNext && (
      <Button
        variant="contained"
        fullWidth
        size="large"
        startIcon={<NavigationIcon />}
        href={navigateUrl(stop)}
        {...linkProps}
        sx={{
          minHeight: 48,
          borderRadius: 2,
          fontFamily: FONT,
          fontWeight: 600,
          textTransform: 'none',
          backgroundColor: ACCENT,
          '&:hover': { backgroundColor: '#108556' },
        }}
      >
        {t('taskNavigate')}
      </Button>
    )}
  </Box>
);

const ActiveTask = ({ view, t }) => {
  const stops = linkViewStops(view);
  const { next, total } = taskProgress(stops);
  const remaining = stops.filter((stop) => !stop.reached);
  const route = routeUrl(remaining);
  return (
    <Paper sx={cardSx}>
      {next && (
        <Typography sx={{ fontFamily: FONT, fontWeight: 600, mb: 1.5, color: ACCENT }}>
          {fillTemplate(t('taskProgress'), { n: next, total })}
        </Typography>
      )}
      <Box
        component="ol"
        sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1 }}
      >
        {stops.map((stop, index) => (
          <StopRow key={index} stop={stop} index={index} isNext={next === index + 1} t={t} />
        ))}
      </Box>
      {route && (
        <Box sx={{ mt: 2 }}>
          <Button
            variant="outlined"
            fullWidth
            size="large"
            startIcon={<RouteIcon />}
            href={route.url}
            {...linkProps}
            sx={{
              minHeight: 48,
              borderRadius: 2,
              fontFamily: FONT,
              fontWeight: 600,
              textTransform: 'none',
              color: ACCENT,
              borderColor: ACCENT,
            }}
          >
            {t('taskOpenRoute')}
          </Button>
          {route.covered < remaining.length && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mt: 1, fontFamily: FONT, textAlign: 'center' }}
            >
              {fillTemplate(t('taskRoutePartial'), { n: route.covered })}
            </Typography>
          )}
        </Box>
      )}
    </Paper>
  );
};

const MessageCard = ({ title, message }) => (
  <Paper sx={{ ...cardSx, textAlign: 'center' }}>
    {title && (
      <Typography sx={{ fontFamily: FONT, fontWeight: 600, mb: 1, overflowWrap: 'anywhere' }}>
        {title}
      </Typography>
    )}
    <Typography sx={{ fontFamily: FONT }} color="text.secondary">
      {message}
    </Typography>
  </Paper>
);

const DriverTaskPage = () => {
  const { token } = useParams();

  const [lang, setLang] = useState('id');
  const t = useCallback((key) => (lang === 'id' ? id[key] : undefined) ?? en[key] ?? key, [lang]);

  const [view, setView] = useState(null);
  const [phase, setPhase] = useState('loading');
  const [offline, setOffline] = useState(false);

  const stopped = phase === 'invalid' || (view != null && isFinalStatus(view.status));

  useEffect(() => {
    if (stopped) {
      return undefined;
    }
    let controller = null;
    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      try {
        const response = await fetch(`/api/tasklinks/${encodeURIComponent(token)}`, {
          signal,
          cache: 'no-store',
        });
        if (response.ok) {
          const data = await response.json();
          setView(data);
          setPhase('ready');
          setOffline(false);
        } else if (response.status === 404) {
          setPhase('invalid');
          setOffline(false);
        } else {
          setOffline(true);
        }
      } catch {
        if (!signal.aborted) {
          setOffline(true);
        }
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        load();
      }
    };
    load();
    const interval = setInterval(load, POLL_INTERVAL_MS);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      controller?.abort();
    };
  }, [token, stopped]);

  const final = view != null && isFinalStatus(view.status);
  const status = phase === 'ready' && view ? taskStatusColors[view.status] : null;

  let content;
  if (phase === 'invalid') {
    content = <MessageCard message={t('taskLinkInvalid')} />;
  } else if (phase === 'loading') {
    content = (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress sx={{ color: ACCENT }} />
      </Box>
    );
  } else if (final) {
    content = (
      <MessageCard
        title={view.name}
        message={t(view.status === 'COMPLETED' ? 'taskFinished' : 'taskCancelledMessage')}
      />
    );
  } else {
    content = <ActiveTask view={view} t={t} />;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: '#f4f6f5',
        fontFamily: FONT,
      }}
    >
      <Box sx={{ background: taskGradient, color: '#fff', px: 2, pt: 2, pb: 3 }}>
        <Box sx={{ maxWidth: 480, mx: 'auto' }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
            }}
          >
            <Box
              sx={{
                backgroundColor: '#fff',
                borderRadius: 2,
                px: 1,
                py: 0.5,
                display: 'flex',
              }}
            >
              <img src="/logo.png" alt="AUTOTRACK" style={{ height: 28, width: 'auto' }} />
            </Box>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={lang}
              onChange={(_, value) => value && setLang(value)}
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                '& .MuiToggleButton-root': {
                  color: '#fff',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                  minWidth: 44,
                  minHeight: 44,
                  fontFamily: FONT,
                  fontWeight: 600,
                },
                '& .MuiToggleButton-root.Mui-selected': {
                  color: '#0F4F48',
                  backgroundColor: '#fff',
                },
                '& .MuiToggleButton-root.Mui-selected:hover': {
                  backgroundColor: '#fff',
                },
              }}
            >
              <ToggleButton value="id">ID</ToggleButton>
              <ToggleButton value="en">EN</ToggleButton>
            </ToggleButtonGroup>
          </Box>
          {phase === 'ready' && view && (
            <Box sx={{ mt: 2 }}>
              <Typography
                variant="h6"
                component="h1"
                sx={{ fontFamily: FONT, fontWeight: 600, overflowWrap: 'anywhere' }}
              >
                {view.name}
              </Typography>
              {status && (
                <Chip
                  size="small"
                  label={t(statusLabelKey(view.status))}
                  sx={{
                    mt: 1,
                    fontFamily: FONT,
                    fontWeight: 600,
                    color: status.color,
                    backgroundColor: '#fff',
                    border: `1px solid ${status.border}`,
                  }}
                />
              )}
            </Box>
          )}
        </Box>
      </Box>
      <Box sx={{ maxWidth: 480, mx: 'auto', px: 2, mt: -1.5, pb: 4 }}>
        {content}
        {phase !== 'invalid' && (
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            {offline && (
              <Typography
                variant="body2"
                sx={{ fontFamily: FONT, color: '#d32f2f', fontWeight: 500, mb: 0.5 }}
              >
                {t('taskOffline')}
              </Typography>
            )}
            {!final && (
              <Typography variant="caption" color="text.secondary" sx={{ fontFamily: FONT }}>
                {t('taskAutoRefresh')}
              </Typography>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default DriverTaskPage;
