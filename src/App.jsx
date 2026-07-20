import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useMediaQuery, Box, IconButton, Tooltip } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import BottomMenu from './common/components/BottomMenu';
import SocketController from './SocketController';
import CachingController from './CachingController';
import { useCatch, useAsyncTask } from './reactHelper';
import { sessionActions } from './store';
import UpdateController from './UpdateController';
import MotionController from './main/MotionController';
import TermsDialog from './common/components/TermsDialog';
import Loader from './common/components/Loader';
import fetchOrThrow from './common/util/fetchOrThrow';
import Header from './main/Header';
import Sidebar from './main/Sidebar';
import { useManager } from './common/util/permissions';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';

const useStyles = makeStyles()((theme) => ({
  root: {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: theme.palette.background.default,
    overflow: 'hidden',
  },
  wrapper: {
    display: 'flex',
    flex: 1,
    marginTop: '70px', // height of header
    height: 'calc(100vh - 70px)',
  },
  page: {
    flexGrow: 1,
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column',
  },
  menu: {
    zIndex: 4,
    '@media print': {
      display: 'none',
    },
  },
}));

const App = () => {
  const { classes } = useStyles();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname, search, state } = useLocation();

  const desktop = useMediaQuery('(min-width:1050px)');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const newServer = useSelector((reduxState) => reduxState.session.server.newServer);
  const termsUrl = useSelector((reduxState) => reduxState.session.server.attributes.termsUrl);
  const user = useSelector((reduxState) => reduxState.session.user);
  const manager = useManager();

  const acceptTerms = useCatch(async () => {
    const response = await fetchOrThrow(`/api/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...user, attributes: { ...user.attributes, termsAccepted: true } }),
    });
    dispatch(sessionActions.updateUser(await response.json()));
  });

  const isSettingsPath = pathname.startsWith('/settings');
  const isDataManagementPath =
    /^\/settings\/(notifications?|geofences?|calendars?|attributes?|maintenances?|commands?|announcement|server)(\/.*)?$/.test(
      pathname,
    );

  useEffect(() => {
    if (user && !manager && isDataManagementPath) {
      navigate(`/settings/user/${user.id}`, { replace: true });
    }
  }, [user, manager, isDataManagementPath, navigate]);

  const currentLayout = state?.layout || (isDataManagementPath ? 'main' : 'settings');

  const isSettingsPage = isSettingsPath && currentLayout === 'settings';

  useAsyncTask(
    async ({ signal }) => {
      if (!user) {
        const response = await fetch('/api/session', { signal });
        if (response.ok) {
          dispatch(sessionActions.updateUser(await response.json()));
        } else if (pathname !== '/') {
          window.sessionStorage.setItem('postLogin', pathname + search);
          navigate(newServer ? '/register' : '/', { replace: true });
        }
      }
      return null;
    },
    // pathname/search are read only to compute the post-login redirect target when there is no
    // session; adding them would re-run the session check on every navigation and change behavior.
    // eslint-disable-next-line @eslint-react/exhaustive-deps
    [user, dispatch, navigate, newServer],
  );

  if (user == null) {
    return pathname === '/' ? (
      <div className={classes.root} style={{ backgroundColor: 'transparent' }}>
        <Outlet />
      </div>
    ) : (
      <Loader />
    );
  }
  if (termsUrl && !user.attributes.termsAccepted) {
    return <TermsDialog open onCancel={() => navigate('/login')} onAccept={() => acceptTerms()} />;
  }
  return (
    <Box className={classes.root}>
      {!isSettingsPage && <Header />}
      <Box
        className={classes.wrapper}
        style={{
          ...(isSettingsPage ? { marginTop: 0, height: '100vh' } : {}),
          ...(!desktop && !isSettingsPage ? { height: 'calc(100vh - 126px)' } : {}),
        }}
      >
        {desktop && !isSettingsPage && (
          <>
            {sidebarOpen && <Sidebar />}
            <Tooltip title={sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'} placement="right">
              <IconButton
                onClick={() => setSidebarOpen(!sidebarOpen)}
                sx={{
                  position: 'fixed',
                  left: sidebarOpen ? '228px' : '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 1300,
                  backgroundColor: 'background.paper',
                  boxShadow: 2,
                  '&:hover': { backgroundColor: 'action.hover' },
                  transition: 'left 0.3s ease',
                  width: 32,
                  height: 32,
                }}
              >
                {sidebarOpen ? <ChevronLeftIcon /> : <ChevronRightIcon />}
              </IconButton>
            </Tooltip>
          </>
        )}
        <SocketController />
        <CachingController />
        <UpdateController />
        <MotionController />
        <Box
          className={classes.page}
          key={pathname}
          sx={{
            animation: 'fadeIn 0.6s ease-out',
            '@keyframes fadeIn': {
              '0%': { opacity: 0, transform: 'translateY(20px)' },
              '100%': { opacity: 1, transform: 'translateY(0)' },
            },
          }}
        >
          <Outlet />
        </Box>
      </Box>
      {!desktop && !isSettingsPage && (
        <div className={classes.menu}>
          <BottomMenu />
        </div>
      )}
    </Box>
  );
};

export default App;
