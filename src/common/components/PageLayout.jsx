import { useState } from 'react';
import {
  Breadcrumbs,
  Box,
  Divider,
  Drawer,
  IconButton,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { makeStyles } from 'tss-react/mui';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MenuIcon from '@mui/icons-material/Menu';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useTranslation } from './LocalizationProvider';
import BackIcon from './BackIcon';

const useStyles = makeStyles()((theme, { miniVariant }) => ({
  root: {
    height: '100%',
    width: '100%',
    display: 'flex',
    overflow: 'hidden',
    [theme.breakpoints.down('md')]: {
      flexDirection: 'column',
    },
  },
  desktopDrawer: {
    width: miniVariant ? theme.spacing(7) : theme.dimensions.drawerWidthDesktop,
    overflowX: 'hidden',
    transition: theme.transitions.create('width', {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
    ...(miniVariant && {
      '& .MuiListItemButton-root': {
        minHeight: 48,
      },
      '& .MuiListItemText-root': {
        display: 'none',
      },
    }),
    '@media print': {
      display: 'none',
    },
  },
  settingsDrawer: {
    width: theme.dimensions.drawerWidthDesktop,
    '@media print': {
      display: 'none',
    },
    position: 'relative',
    '& .MuiDrawer-paper': {
      position: 'relative',
      width: theme.dimensions.drawerWidthDesktop,
      border: 'none',
      borderRight: '1px solid #e0e0e0',
    },
  },
  mobileDrawer: {
    width: theme.dimensions.drawerWidthTablet,
    '@media print': {
      display: 'none',
    },
  },
  mobileToolbar: {
    zIndex: 1,
    '@media print': {
      display: 'none',
    },
  },
  content: {
    flexGrow: 1,
    alignItems: 'stretch',
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
  },
}));

const PageTitle = ({ breadcrumbs }) => {
  const theme = useTheme();
  const t = useTranslation();

  const desktop = useMediaQuery(theme.breakpoints.up('md'));

  if (desktop) {
    return (
      <Typography variant="h6" noWrap>
        {t(breadcrumbs[0])}
      </Typography>
    );
  }
  return (
    <Breadcrumbs>
      {breadcrumbs.slice(0, -1).map((breadcrumb) => (
        <Typography variant="h6" color="inherit" key={breadcrumb}>
          {t(breadcrumb)}
        </Typography>
      ))}
      <Typography variant="h6" color="textPrimary">
        {t(breadcrumbs[breadcrumbs.length - 1])}
      </Typography>
    </Breadcrumbs>
  );
};

const SettingsHeader = ({ breadcrumbs, onBack, onMenu }) => {
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up('md'));

  if (!breadcrumbs || breadcrumbs.length === 0) return null;

  const title = 'Map Settings';
  const description = 'Configure your global navigation and visualization preferences';

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        padding: desktop ? '12px 24px' : '8px 16px',
        borderBottom: '1px solid #e0e0e0',
        backgroundColor: theme.palette.mode === 'dark' ? '#1a1a1a' : '#fff',
        position: 'relative',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          backgroundColor: '#34aadc', // Sky blue top border as per mockup
        }}
      />
      {!desktop && onMenu && (
        <IconButton
          onClick={onMenu}
          sx={{
            color: theme.palette.text.primary,
            padding: '4px',
            marginRight: '-8px',
          }}
        >
          <MenuIcon sx={{ fontSize: '20px' }} />
        </IconButton>
      )}
      <IconButton
        onClick={onBack}
        sx={{
          color: theme.palette.text.primary,
          padding: '4px',
          '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' },
        }}
      >
        <ArrowBackIcon sx={{ fontSize: '20px' }} />
      </IconButton>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography
          noWrap
          sx={{
            fontSize: desktop ? '0.95rem' : '0.85rem',
            fontWeight: 700,
            color: '#111',
            fontFamily: "'Poppins', sans-serif",
            lineHeight: 1.2,
          }}
        >
          {title}
        </Typography>
        <Typography
          noWrap
          sx={{
            fontSize: desktop ? '0.75rem' : '0.7rem',
            color: '#666',
            fontFamily: "'Poppins', sans-serif",
            lineHeight: 1.2,
            marginTop: '2px',
          }}
        >
          {description}
        </Typography>
      </Box>
    </Box>
  );
};

const PageLayout = ({ menu, breadcrumbs, action, children }) => {
  const [miniVariant, setMiniVariant] = useState(false);
  const { classes } = useStyles({ miniVariant });
  const theme = useTheme();
  const navigate = useNavigate();

  const desktop = useMediaQuery(theme.breakpoints.up('md'));

  const [searchParams] = useSearchParams();

  const [openDrawer, setOpenDrawer] = useState(!desktop && searchParams.has('menu'));
  const t = useTranslation();

  const toggleDrawer = () => setMiniVariant(!miniVariant);

  const location = useLocation();
  const isReportPage = location.pathname.startsWith('/reports');

  const isSettingsPath = location.pathname.startsWith('/settings');
  const isDataManagementPath =
    /^\/settings\/(devices|groups|drivers|users|calendars|attributes|maintenances|commands)\/?$/.test(
      location.pathname,
    );

  // Only use 'settings' layout if it's NOT a data management path, OR if it's explicitly requested via state
  const currentLayout = location.state?.layout || (isDataManagementPath ? 'main' : 'settings');

  const isSettingsPage = isSettingsPath && currentLayout === 'settings';

  // Show menu on desktop only for settings pages or non-management paths. On mobile, always show if menu exists.
  const showMenu = !desktop || isSettingsPage || (!isDataManagementPath && !isSettingsPath);
  const actualMenu = showMenu ? menu : null;

  const showDesktopDrawer = desktop && !!actualMenu && !isReportPage && !isSettingsPage;
  const showSettingsLayout = desktop && !!actualMenu && isSettingsPage;

  // Settings pages: full-width header at top, sidebar + content below
  if (showSettingsLayout) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
        {/* Full-width settings header */}
        <SettingsHeader breadcrumbs={breadcrumbs} onBack={() => navigate('/')} />

        {/* Sidebar + Content */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Sidebar menu (no toolbar, just menu items) */}
          <Box
            sx={{
              width: theme.dimensions.drawerWidthDesktop,
              borderRight: '1px solid #e0e0e0',
              overflowY: 'auto',
              flexShrink: 0,
              backgroundColor: theme.palette.mode === 'dark' ? '#1a1a1a' : '#fff',
              paddingTop: '8px',
              '@media print': { display: 'none' },
            }}
          >
            {actualMenu}
          </Box>

          {/* Content area */}
          <div
            className={classes.content}
            style={{ backgroundColor: theme.palette.mode === 'dark' ? '#121212' : '#f4f6f8' }}
          >
            {children}
          </div>
        </div>
      </div>
    );
  }

  // Default layout (non-settings pages)
  return (
    <div className={classes.root} style={{ flexDirection: showDesktopDrawer ? 'row' : 'column' }}>
      {showDesktopDrawer ? (
        <Drawer
          variant="permanent"
          className={classes.desktopDrawer}
          slotProps={{ paper: { className: classes.desktopDrawer } }}
        >
          <Toolbar>
            {!miniVariant && (
              <>
                <IconButton
                  color="inherit"
                  edge="start"
                  sx={{ mr: 2 }}
                  onClick={() => navigate('/')}
                >
                  <BackIcon />
                </IconButton>
                <PageTitle breadcrumbs={breadcrumbs} />
              </>
            )}
            <IconButton
              color="inherit"
              edge="start"
              sx={{ ml: miniVariant ? -2 : 'auto' }}
              onClick={toggleDrawer}
            >
              {miniVariant !== (theme.direction === 'rtl') ? (
                <ChevronRightIcon />
              ) : (
                <ChevronLeftIcon />
              )}
            </IconButton>
          </Toolbar>
          <Divider />
          {actualMenu}
        </Drawer>
      ) : (
        <Drawer
          variant="temporary"
          open={openDrawer}
          onClose={() => setOpenDrawer(false)}
          slotProps={{ paper: { className: classes.mobileDrawer } }}
        >
          <Box sx={{ pt: 2, pb: 2 }}>{actualMenu}</Box>
        </Drawer>
      )}
      <div className={classes.content}>
        {!desktop && isSettingsPage && (
          <SettingsHeader
            breadcrumbs={breadcrumbs}
            onBack={() => navigate('/')}
            onMenu={() => setOpenDrawer(true)}
          />
        )}
        {isReportPage && breadcrumbs && (
          <Box
            sx={{
              padding: desktop ? '24px 24px 0 24px' : '16px 16px 0 16px',
              backgroundColor: theme.palette.mode === 'dark' ? '#121212' : '#f8faf9',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              sx={{
                fontSize: '0.8rem',
                color: '#999',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: "'Poppins', sans-serif",
                flexWrap: 'wrap',
                mb: 1.5,
              }}
            >
              {t('navigationGeneral')} <span style={{ color: '#ccc' }}>&raquo;</span>
              <span
                style={{
                  fontWeight: 500,
                  background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {t(breadcrumbs[0])}
              </span>
              <span style={{ color: '#ccc' }}>&raquo;</span>
              <span
                style={{
                  fontWeight: 600,
                  background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {breadcrumbs.length > 1 ? t(breadcrumbs[breadcrumbs.length - 1]) : ''}
              </span>
            </Typography>
            <Typography
              sx={{
                fontSize: desktop ? '1.25rem' : '1.1rem',
                fontWeight: 700,
                mt: 1.5,
                color: theme.palette.text.primary,
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              Comprehensive Fleet Reports
            </Typography>
            <Typography
              sx={{
                fontSize: '0.9rem',
                color: '#666',
                mt: 1,
                fontFamily: "'Poppins', sans-serif",
                maxWidth: '800px',
              }}
            >
              Access detailed insights on vehicle performance, routes, driver activity, and
              operational efficiency all in one centralized dashboard.
            </Typography>
          </Box>
        )}
        {isDataManagementPath && breadcrumbs && !isSettingsPage && (
          <Box
            sx={{
              padding: desktop ? '24px 24px 0 24px' : '16px 16px 0 16px',
              backgroundColor: theme.palette.mode === 'dark' ? '#121212' : '#f8faf9',
              display: 'flex',
              flexDirection: desktop ? 'row' : 'column',
              justifyContent: 'space-between',
              alignItems: desktop ? 'flex-start' : 'stretch',
              gap: desktop ? 0 : 2,
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography
                sx={{
                  fontSize: '0.8rem',
                  color: '#999',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontFamily: "'Poppins', sans-serif",
                  flexWrap: 'wrap',
                }}
              >
                {t('navigationGeneral')} <span style={{ color: '#ccc' }}>&raquo;</span>
                <span
                  style={{
                    fontWeight: 500,
                    background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {t('navigationDataManagement')}
                </span>
                <span style={{ color: '#ccc' }}>&raquo;</span>
                <span
                  style={{
                    fontWeight: 600,
                    background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {breadcrumbs.length > 0 ? t(breadcrumbs[breadcrumbs.length - 1]) : ''}
                </span>
              </Typography>
              <Typography
                sx={{
                  fontSize: desktop ? '1.25rem' : '1.1rem',
                  fontWeight: 700,
                  mt: 1.5,
                  color: theme.palette.text.primary,
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                Master Data Management
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.9rem',
                  color: '#666',
                  mt: 1,
                  fontFamily: "'Poppins', sans-serif",
                  maxWidth: '800px',
                }}
              >
                Manage users, vehicle types, GPS devices, and fleet data in one centralized system.
              </Typography>
            </Box>
            {action && <Box sx={{ mt: desktop ? 2 : 0, mb: desktop ? 0 : 2 }}>{action}</Box>}
          </Box>
        )}
        {children}
      </div>
    </div>
  );
};

export default PageLayout;
