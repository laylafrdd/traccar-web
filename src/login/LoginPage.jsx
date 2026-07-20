import { useEffect, useRef, useState } from 'react';
import {
  Box,
  Select,
  MenuItem,
  FormControl,
  Button,
  TextField,
  Link,
  Snackbar,
  IconButton,
  Tooltip,
  InputAdornment,
  Typography,
} from '@mui/material';
import CountryFlag from 'react-country-flag';
import { makeStyles } from 'tss-react/mui';
import CloseIcon from '@mui/icons-material/Close';
import VpnLockIcon from '@mui/icons-material/VpnLock';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { sessionActions } from '../store';
import { useLocalization, useTranslation } from '../common/components/LocalizationProvider';
import LoginLayout from './LoginLayout';
import usePersistedState from '../common/util/usePersistedState';
import {
  generateLoginToken,
  handleLoginTokenListeners,
  nativeEnvironment,
  nativePostMessage,
} from '../common/components/NativeInterface';
import { useCatch } from '../reactHelper';
import QrCodeDialog from '../common/components/QrCodeDialog';
import fetchOrThrow from '../common/util/fetchOrThrow';

const useStyles = makeStyles()((theme) => ({
  options: {
    position: 'fixed',
    top: theme.spacing(2),
    right: theme.spacing(2),
    display: 'flex',
    flexDirection: 'row',
    gap: theme.spacing(1),
    zIndex: 10,
    [theme.breakpoints.down('sm')]: {
      top: theme.spacing(1),
      right: theme.spacing(1),
    },
  },
  card: {
    backgroundColor: theme.palette.background.paper,
    padding: theme.spacing(5),
    borderRadius: '16px',
    border: `1px solid ${theme.palette.divider}`,
    width: '100%',
    maxWidth: '750px',
    marginBottom: theme.spacing(3),
    boxSizing: 'border-box',
    [theme.breakpoints.down('sm')]: {
      padding: theme.spacing(3),
      borderRadius: '12px',
      marginBottom: theme.spacing(2),
    },
  },
  logo: {
    height: '45px',
    width: 'auto',
    display: 'block',
    marginRight: 'auto',
    marginLeft: 'auto',
    marginTop: '0px',
    marginBottom: '50px',
    filter: theme.palette.mode === 'dark' ? 'brightness(0) invert(1)' : 'none',
    [theme.breakpoints.down('sm')]: {
      height: '35px',
      marginBottom: '30px',
    },
  },
  header: {
    fontFamily: "'Poppins', sans-serif",
    fontSize: '1.5rem',
    fontWeight: 600,
    backgroundImage: `linear-gradient(to right, ${theme.palette.mode === 'dark' ? '#5eb44b' : '#104437'}, ${theme.palette.mode === 'dark' ? '#129661' : '#63C042'})`,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    color: 'transparent',
    marginBottom: theme.spacing(1),
    letterSpacing: '0.06em',
    textAlign: 'left',
    [theme.breakpoints.down('sm')]: {
      fontSize: '1.25rem',
      textAlign: 'center',
    },
  },
  subHeader: {
    fontFamily: "'Poppins', sans-serif",
    fontSize: '1.0rem',
    color: theme.palette.text.secondary,
    marginBottom: theme.spacing(4),
    lineHeight: 1.5,
    textAlign: 'left',
    letterSpacing: '0.06em',
    [theme.breakpoints.down('sm')]: {
      fontSize: '0.875rem',
      marginBottom: theme.spacing(3),
      textAlign: 'center',
    },
  },
  inputGroup: {
    marginBottom: theme.spacing(3),
  },
  label: {
    fontFamily: "'Poppins', sans-serif",
    fontSize: '1.1rem',
    fontWeight: 600,
    color: theme.palette.text.primary,
    marginBottom: theme.spacing(1.5),
    display: 'block',
    [theme.breakpoints.down('sm')]: {
      fontSize: '0.95rem',
      marginBottom: theme.spacing(1),
    },
  },
  input: {
    backgroundColor: theme.palette.mode === 'dark' ? '#2f2f2f' : '#F8F8F8',
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      color: theme.palette.text.primary,
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.primary.main,
        borderWidth: '2px',
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.primary.main,
      },
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: theme.palette.divider,
      transition: 'all 0.2s ease',
    },
    '& input': {
      padding: '16px 20px',
      fontSize: '1rem',
      fontFamily: "'Poppins', sans-serif",
      '&::selection': {
        backgroundColor: 'rgba(16, 138, 93, 0.2)',
        color: '#104437',
      },
      [theme.breakpoints.down('sm')]: {
        padding: '12px 16px',
        fontSize: '0.95rem',
      },
    },
  },
  loginButton: {
    marginTop: '16px',
    background: `linear-gradient(to right, ${theme.palette.mode === 'dark' ? '#129661' : '#0F4F48'}, ${theme.palette.mode === 'dark' ? '#5eb44b' : '#129661'})`,
    color: '#ffffff',
    padding: '25px',
    borderRadius: '10px',
    fontSize: '1.0rem',
    fontWeight: 500,
    letterSpacing: '0.06em',
    textTransform: 'none',
    fontFamily: "'Poppins', sans-serif",
    width: '100%',
    maxWidth: '750px',
    boxSizing: 'border-box',
    boxShadow: '0 10px 25px rgba(15, 79, 72, 0.25)',
    transition: 'all 0.3s ease',
    '&:hover': {
      background: `linear-gradient(to right, ${theme.palette.mode === 'dark' ? '#108556' : '#0d463f'}, ${theme.palette.mode === 'dark' ? '#4ea33d' : '#108556'})`,
      transform: 'translateY(-2px)',
    },
    '&:disabled': {
      background: '#e0e0e0',
      color: '#9e9e9e',
      boxShadow: 'none',
    },
    [theme.breakpoints.down('sm')]: {
      padding: '18px',
      fontSize: '0.9rem',
      maxWidth: '100%',
    },
  },
  extraContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing(4),
    marginTop: theme.spacing(3),
    [theme.breakpoints.down('sm')]: {
      gap: theme.spacing(2),
      flexWrap: 'wrap',
    },
  },
  link: {
    cursor: 'pointer',
    color: theme.palette.primary.main,
    fontFamily: "'Poppins', sans-serif",
    fontWeight: 500,
  },
  '@keyframes fadeIn': {
    '0%': { opacity: 0, transform: 'translateY(10px)' },
    '100%': { opacity: 1, transform: 'translateY(0)' },
  },
  animated: {
    animation: 'fadeIn 0.6s ease-out forwards',
  },
  flag: {
    marginRight: theme.spacing(1),
  },
}));

const LoginPage = () => {
  const { classes } = useStyles();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const t = useTranslation();

  const { languages, language, setLocalLanguage } = useLocalization();
  const languageList = Object.entries(languages).map((values) => ({
    code: values[0],
    country: values[1].country,
    name: values[1].name,
  }));

  const [failed, setFailed] = useState(false);

  const [email, setEmail] = usePersistedState('loginEmail', '');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showServerTooltip, setShowServerTooltip] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const server = useSelector((state) => state.session.server);
  const registrationEnabled = server?.registration;
  const languageEnabled = useSelector((state) => {
    const server = state.session.server;
    const attributes = server?.attributes || {};
    return !attributes.language && !attributes['ui.disableLoginLanguage'];
  });
  const changeEnabled = server?.attributes?.disableChange !== true;
  const emailEnabled = server?.emailEnabled;
  const openIdEnabled = server?.openIdEnabled;
  const openIdForced = server?.openIdEnabled && server?.openIdForce;
  const [codeEnabled, setCodeEnabled] = useState(false);

  const [announcementShown, setAnnouncementShown] = useState(false);
  const announcement = server?.announcement;

  const handlePasswordLogin = async (event) => {
    event.preventDefault();
    setFailed(false);
    try {
      const query = `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`;
      const response = await fetch('/api/session', {
        method: 'POST',
        body: new URLSearchParams(code.length ? `${query}&code=${code}` : query),
      });
      if (response.ok) {
        const user = await response.json();
        generateLoginToken();
        dispatch(sessionActions.updateUser(user));
        const target = window.sessionStorage.getItem('postLogin') || '/';
        window.sessionStorage.removeItem('postLogin');
        navigate(target, { replace: true });
      } else if (response.status === 401 && response.headers.get('WWW-Authenticate') === 'TOTP') {
        setCodeEnabled(true);
      } else {
        throw Error(await response.text());
      }
    } catch (error) {
      console.error('Login failed:', error);
      setFailed(true);
      setPassword('');
    }
  };

  const handleTokenLogin = useCatch(async (token) => {
    const response = await fetchOrThrow(`/api/session?token=${encodeURIComponent(token)}`);
    const user = await response.json();
    dispatch(sessionActions.updateUser(user));
    navigate('/');
  });

  const handleTokenLoginRef = useRef(handleTokenLogin);
  handleTokenLoginRef.current = handleTokenLogin;

  const handleOpenIdLogin = () => {
    document.location = '/api/session/openid/auth';
  };

  useEffect(() => nativePostMessage('authentication'), []);

  useEffect(() => {
    const listener = (token) => handleTokenLoginRef.current(token);
    handleLoginTokenListeners.add(listener);
    return () => handleLoginTokenListeners.delete(listener);
  }, []);

  useEffect(() => {
    if (window.localStorage.getItem('hostname') !== window.location.hostname) {
      window.localStorage.setItem('hostname', window.location.hostname);
      setShowServerTooltip(true);
    }
  }, []);

  return (
    <LoginLayout>
      <div className={classes.options}>
        {nativeEnvironment && changeEnabled && (
          <IconButton color="primary" onClick={() => navigate('/change-server')}>
            <Tooltip
              title={`${t('settingsServer')}: ${window.location.hostname}`}
              open={showServerTooltip}
              arrow
            >
              <VpnLockIcon />
            </Tooltip>
          </IconButton>
        )}
        {!nativeEnvironment && (
          <IconButton color="primary" onClick={() => setShowQr(true)}>
            <QrCode2Icon />
          </IconButton>
        )}
        {languageEnabled && (
          <FormControl>
            <Select
              value={language}
              onChange={(e) => setLocalLanguage(e.target.value)}
              size="small"
            >
              {languageList.map((it) => (
                <MenuItem key={it.code} value={it.code}>
                  <span className={classes.flag}>
                    <CountryFlag countryCode={it.country} svg />
                  </span>
                  {it.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </div>

      <img src="/logo.png" alt="AUTOTRACK" className={classes.logo} />

      <Box sx={{ width: '100%', maxWidth: '650px', display: 'flex', flexDirection: 'column' }}>
        <form onSubmit={handlePasswordLogin}>
          <Box className={classes.card}>
            <Typography className={classes.header}>{t('loginWelcome')}</Typography>
            <Typography className={classes.subHeader}>{t('loginSubHeader')}</Typography>

            {!openIdForced && (
              <>
                <Box className={classes.inputGroup}>
                  <Typography className={classes.label}>{t('userEmail')}</Typography>
                  <TextField
                    variant="outlined"
                    fullWidth
                    required
                    error={failed}
                    name="email"
                    value={email}
                    autoComplete="email"
                    autoFocus={!email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('loginEmailPlaceholder')}
                    className={classes.input}
                    helperText={failed && t('loginFailed')}
                  />
                </Box>

                <Box className={classes.inputGroup}>
                  <Typography className={classes.label}>{t('userPassword')}</Typography>
                  <TextField
                    variant="outlined"
                    fullWidth
                    required
                    error={failed}
                    name="password"
                    value={password}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    autoFocus={!!email}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('loginPasswordPlaceholder')}
                    className={classes.input}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                              size="small"
                            >
                              {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                </Box>

                {codeEnabled && (
                  <Box className={classes.inputGroup}>
                    <Typography className={classes.label}>{t('loginTotpCode')}</Typography>
                    <TextField
                      variant="outlined"
                      fullWidth
                      required
                      error={failed}
                      name="code"
                      value={code}
                      type="number"
                      onChange={(e) => setCode(e.target.value)}
                      className={classes.input}
                    />
                  </Box>
                )}
              </>
            )}
          </Box>

          {!openIdForced && (
            <Button
              onClick={handlePasswordLogin}
              type="submit"
              variant="contained"
              className={classes.loginButton}
              disabled={!email || !password || (codeEnabled && !code)}
              endIcon={<ArrowForwardIcon />}
            >
              {t('loginGetStarted')}
            </Button>
          )}

          {openIdEnabled && (
            <Button
              onClick={() => handleOpenIdLogin()}
              variant="contained"
              className={classes.loginButton}
              sx={{ mt: 2 }}
            >
              {t('loginOpenId')}
            </Button>
          )}

          {!openIdForced && (
            <div className={classes.extraContainer}>
              {registrationEnabled && (
                <Link
                  onClick={() => navigate('/register')}
                  className={classes.link}
                  underline="none"
                  variant="caption"
                >
                  {t('loginRegister')}
                </Link>
              )}
              {emailEnabled && (
                <Link
                  onClick={() => navigate('/reset-password')}
                  className={classes.link}
                  underline="none"
                  variant="caption"
                >
                  {t('loginReset')}
                </Link>
              )}
            </div>
          )}
        </form>
      </Box>

      <QrCodeDialog open={showQr} onClose={() => setShowQr(false)} />
      <Snackbar
        open={!!announcement && !announcementShown}
        message={announcement}
        action={
          <IconButton size="small" color="inherit" onClick={() => setAnnouncementShown(true)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        }
      />
    </LoginLayout>
  );
};

export default LoginPage;
