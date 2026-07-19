import React from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  IconButton,
  Button,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  Typography,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { sessionActions } from '../store';
import { nativePostMessage } from '../common/components/NativeInterface';
import fetchOrThrow from '../common/util/fetchOrThrow';
import { useTranslation } from '../common/components/LocalizationProvider';
import { useRestriction } from '../common/util/permissions';
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import {
  useMediaQuery,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
} from '@mui/material';

const useStyles = makeStyles()((theme) => ({
  appBar: {
    backgroundColor: theme.palette.background.paper,
    color: theme.palette.text.primary,
    boxShadow: '0px 2px 4px rgba(0,0,0,0.05)',
    zIndex: theme.zIndex.drawer + 1,
    borderBottom: `1px solid ${theme.palette.divider}`,
  },
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0 24px',
    height: '70px',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logo: {
    height: '40px',
  },
  title: {
    fontWeight: 700,
    fontSize: '1.2rem',
    color: '#104437',
    letterSpacing: '0.05em',
  },
  subtitle: {
    fontSize: '0.7rem',
    color: '#666',
    marginTop: '-4px',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    '@media (max-width: 1050px)': {
      gap: '10px',
    },
  },
  actionButton: {
    textTransform: 'none',
    color: theme.palette.text.primary,
    fontWeight: 500,
    fontSize: '0.9rem',
    '&:hover': {
      backgroundColor: 'transparent',
      color: '#129661',
    },
  },
  logoutButton: {
    textTransform: 'none',
    color: '#d32f2f',
    fontWeight: 500,
    fontSize: '0.9rem',
    '&:hover': {
      backgroundColor: 'transparent',
      color: '#b71c1c',
    },
  },
  mobileMenu: {
    width: 250,
    padding: '20px 0',
  },
  mobileLogo: {
    height: '30px',
    margin: '0 20px 20px',
  },
}));

const MobileNav = ({ onClose, user, readonly, onLogout, t }) => {
  const navigate = useNavigate();

  return (
    <List>
      {!readonly && (
        <>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => {
                onClose();
                window.sessionStorage.setItem('currentLayout', 'settings');
                navigate(`/settings/user/${user.id}`, { state: { layout: 'settings' } });
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                <AccountCircleOutlinedIcon sx={{ color: '#129661' }} />
              </ListItemIcon>
              <ListItemText
                primary={user.name || t('settingsUser')}
                primaryTypographyProps={{ sx: { fontSize: '0.9rem', fontWeight: 500 } }}
              />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => {
                onClose();
                window.sessionStorage.setItem('currentLayout', 'settings');
                navigate('/settings/preferences?menu=true', { state: { layout: 'settings' } });
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                <SettingsOutlinedIcon sx={{ color: '#129661' }} />
              </ListItemIcon>
              <ListItemText
                primary={t('settingsTitle')}
                primaryTypographyProps={{ sx: { fontSize: '0.9rem', fontWeight: 500 } }}
              />
            </ListItemButton>
          </ListItem>
        </>
      )}
      <Divider sx={{ my: 1 }} />
      <ListItem disablePadding>
        <ListItemButton onClick={onLogout}>
          <ListItemIcon sx={{ minWidth: 40 }}>
            <LogoutOutlinedIcon sx={{ color: '#d32f2f' }} />
          </ListItemIcon>
          <ListItemText
            primary={t('loginLogout')}
            primaryTypographyProps={{
              sx: { fontSize: '0.9rem', fontWeight: 500, color: '#d32f2f' },
            }}
          />
        </ListItemButton>
      </ListItem>
    </List>
  );
};

const Header = ({ onBack } = {}) => {
  const { classes } = useStyles();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.session.user);
  const isMobile = useMediaQuery('(max-width:1050px)');
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = React.useState(false);
  const t = useTranslation();
  const readonly = useRestriction('readonly');

  const handleLogout = async () => {
    setLogoutDialogOpen(false);
    const notificationToken = window.localStorage.getItem('notificationToken');
    if (notificationToken && !user.readonly) {
      window.localStorage.removeItem('notificationToken');
      const tokens = user.attributes.notificationTokens?.split(',') || [];
      if (tokens.includes(notificationToken)) {
        const updatedUser = {
          ...user,
          attributes: {
            ...user.attributes,
            notificationTokens:
              tokens.length > 1
                ? tokens.filter((it) => it !== notificationToken).join(',')
                : undefined,
          },
        };
        try {
          await fetchOrThrow(`/api/users/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedUser),
          });
        } catch (err) {
          console.debug('Failed to remove notification token:', err);
        }
      }
    }

    await fetch('/api/session', { method: 'DELETE' });
    nativePostMessage('logout');
    navigate('/login');
    dispatch(sessionActions.updateUser(null));
  };

  return (
    <>
      <AppBar position="fixed" className={classes.appBar}>
        <Toolbar className={classes.toolbar}>
          <Box className={classes.logoContainer}>
            {onBack && (
              <IconButton onClick={onBack} size="small" sx={{ color: '#1a1a1a', mr: '8px' }}>
                <ArrowBackIcon sx={{ fontSize: '1.4rem' }} />
              </IconButton>
            )}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img src="/logo.png" alt="Logo" className={classes.logo} />
            </Box>
          </Box>

          {isMobile ? (
            <IconButton
              edge="end"
              color="inherit"
              aria-label="menu"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuIcon />
            </IconButton>
          ) : (
            <Box className={classes.actions}>
              {!readonly && (
                <>
                  <Button
                    startIcon={<AccountCircleOutlinedIcon sx={{ color: '#129661' }} />}
                    className={classes.actionButton}
                    onClick={() => {
                      window.sessionStorage.setItem('currentLayout', 'settings');
                      navigate(`/settings/user/${user.id}`, { state: { layout: 'settings' } });
                    }}
                  >
                    {user.name || t('settingsUser')}
                  </Button>
                  <Divider
                    orientation="vertical"
                    flexItem
                    sx={{ height: '24px', alignSelf: 'center', backgroundColor: '#e0e0e0' }}
                  />
                  <Button
                    startIcon={<SettingsOutlinedIcon sx={{ color: '#129661' }} />}
                    className={classes.actionButton}
                    onClick={() => {
                      window.sessionStorage.setItem('currentLayout', 'settings');
                      navigate('/settings/preferences?menu=true', {
                        state: { layout: 'settings' },
                      });
                    }}
                  >
                    {t('settingsTitle')}
                  </Button>
                  <Divider
                    orientation="vertical"
                    flexItem
                    sx={{ height: '24px', alignSelf: 'center', backgroundColor: '#e0e0e0' }}
                  />
                </>
              )}
              <Button
                startIcon={<LogoutOutlinedIcon />}
                className={classes.logoutButton}
                onClick={() => setLogoutDialogOpen(true)}
              >
                {t('loginLogout')}
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{ zIndex: 1500 }}
      >
        <Box className={classes.mobileMenu}>
          <img src="/logo.png" alt="Logo" className={classes.mobileLogo} />
          <Divider sx={{ mb: 2 }} />
          <MobileNav
            onClose={() => setDrawerOpen(false)}
            user={user}
            readonly={readonly}
            onLogout={() => setLogoutDialogOpen(true)}
            t={t}
          />
        </Box>
      </Drawer>

      {/* Logout Confirmation Dialog */}
      <Dialog
        open={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: '16px',
            backgroundImage: 'none',
            maxWidth: '380px',
            width: '100%',
            overflow: 'hidden',
            boxShadow: (theme) =>
              theme.palette.mode === 'dark'
                ? '0 20px 50px rgba(0,0,0,0.6)'
                : '0 20px 50px rgba(0,0,0,0.12)',
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark'
                ? 'rgba(30, 30, 30, 0.98)'
                : 'rgba(255, 255, 255, 0.98)',
          },
        }}
      >
        <DialogContent sx={{ textAlign: 'center', pt: 4, pb: 2, px: 3 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              boxShadow: '0 10px 20px rgba(18, 150, 97, 0.3)',
            }}
          >
            <LogoutIcon sx={{ color: '#fff', fontSize: 32 }} />
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              fontFamily: 'Poppins',
              color: 'text.primary',
              mb: 1,
            }}
          >
            Sign Out?
          </Typography>
          <Typography sx={{ fontSize: '0.9rem', color: 'text.secondary', fontFamily: 'Poppins' }}>
            Are you sure you want to sign out? You'll need to sign in again to access your account.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0, gap: 1.5, justifyContent: 'center' }}>
          <Button
            onClick={() => setLogoutDialogOpen(false)}
            sx={{
              borderRadius: '12px',
              px: 3,
              py: 1,
              textTransform: 'none',
              fontWeight: 600,
              fontFamily: 'Poppins',
              color: 'text.secondary',
              backgroundColor: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
              '&:hover': {
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
              },
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleLogout}
            sx={{
              borderRadius: '12px',
              px: 4,
              py: 1,
              textTransform: 'none',
              fontWeight: 600,
              fontFamily: 'Poppins',
              background: 'linear-gradient(135deg, #d32f2f 0%, #f44336 100%)',
              boxShadow: '0 4px 12px rgba(211, 47, 47, 0.3)',
              '&:hover': {
                background: 'linear-gradient(135deg, #b71c1c 0%, #d32f2f 100%)',
              },
            }}
          >
            Sign Out
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Header;
