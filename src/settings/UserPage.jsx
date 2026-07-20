import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  FormGroup,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  OutlinedInput,
  Dialog,
  DialogContent,
  DialogActions,
  Avatar,
  Box,
  Divider,
  Slider,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import CloseIcon from '@mui/icons-material/Close';
import CachedIcon from '@mui/icons-material/Cached';
import { useDispatch, useSelector } from 'react-redux';
import { makeStyles } from 'tss-react/mui';
import EditItemView from './components/EditItemView';
import EditAttributesAccordion from './components/EditAttributesAccordion';
import SettingsMenu from './components/SettingsMenu';
import { useTranslation } from '../common/components/LocalizationProvider';
import useUserAttributes from '../common/attributes/useUserAttributes';
import { sessionActions } from '../store';
import useCommonUserAttributes from '../common/attributes/useCommonUserAttributes';
import { useAdministrator, useRestriction, useManager } from '../common/util/permissions';
import { useCatch, useAsyncTask } from '../reactHelper';
import useMapStyles from '../map/core/useMapStyles';
import { map } from '../map/core/MapView';
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../common/util/fetchOrThrow';

const useStyles = makeStyles()((theme) => ({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(1),
    padding: theme.spacing(2, 3),
    width: '100%',
    boxSizing: 'border-box',
  },
  pageTitle: {
    fontSize: '1.3rem',
    fontWeight: 800,
    color: '#111',
    fontFamily: "'Poppins', sans-serif",
    marginBottom: theme.spacing(1),
  },
  // Profile card
  profileCard: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(2.5),
    padding: theme.spacing(3),
    backgroundColor: '#fff',
    borderRadius: '12px',
    border: '1px solid #e8ede9',
  },
  avatar: {
    width: 56,
    height: 56,
    fontSize: '1.4rem',
    fontWeight: 800,
    background: 'linear-gradient(135deg, #104437 0%, #129661 100%)',
  },
  userName: {
    fontSize: '1.1rem',
    fontWeight: 800,
    color: '#111',
    fontFamily: "'Poppins', sans-serif",
    lineHeight: 1.2,
  },
  userEmail: {
    fontSize: '0.875rem',
    color: '#888',
    fontFamily: "'Poppins', sans-serif",
    fontWeight: 400,
    marginTop: '2px',
  },
  // Personal ID card
  idSection: {
    padding: theme.spacing(3),
    backgroundColor: '#fff',
    borderRadius: '12px',
    border: '1px solid #e8ede9',
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(2.5),
  },
  sectionLabelBox: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.5),
  },
  sectionLabelIcon: {
    color: '#129661',
    fontSize: '1.2rem',
  },
  sectionLabelText: {
    fontSize: '0.9rem',
    fontWeight: 800,
    color: '#111',
    fontFamily: "'Poppins', sans-serif",
  },
  fieldLabel: {
    fontSize: '0.72rem',
    fontWeight: 800,
    color: '#111',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    fontFamily: "'Poppins', sans-serif",
    marginBottom: theme.spacing(1),
  },
  // Form field styling
  formField: {
    '& .MuiOutlinedInput-root': {
      borderRadius: '8px',
      backgroundColor: '#f2f5f4',
      '& fieldset': { border: 'none' },
      '&:hover': {
        backgroundColor: '#eaefed',
      },
      '&.Mui-focused': {
        backgroundColor: '#fff',
        '& fieldset': {
          border: '1.5px solid #129661',
        },
      },
    },
    '& input': {
      fontFamily: "'Poppins', sans-serif",
      fontSize: '0.9rem',
      padding: '12px 16px',
      fontWeight: 500,
      color: '#333',
      '&::-webkit-calendar-picker-indicator': {
        background: 'url(/icon/calendar.png) center/contain no-repeat',
        width: '18px',
        height: '18px',
        cursor: 'pointer',
        opacity: 0.7,
        transition: 'opacity 0.2s',
        '&:hover': {
          opacity: 1,
        },
      },
    },
    '& .MuiSelect-select': {
      fontFamily: "'Poppins', sans-serif",
      fontSize: '0.9rem',
      padding: '12px 16px',
      fontWeight: 500,
      color: '#333',
    },
    '& .MuiInputLabel-root': {
      fontFamily: "'Poppins', sans-serif",
      fontSize: '0.9rem',
    },
  },
  helpText: {
    fontSize: '0.8rem',
    color: '#888',
    fontFamily: "'Poppins', sans-serif",
    fontWeight: 400,
  },
  actionButtons: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: theme.spacing(2),
    paddingTop: theme.spacing(1),
  },
  saveBtn: {
    background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
    color: '#fff',
    fontWeight: 700,
    textTransform: 'none',
    padding: '10px 40px',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontFamily: "'Poppins', sans-serif",
    boxShadow: 'none',
    '&:hover': {
      background: 'linear-gradient(135deg, #0c3d37 0%, #0f7d52 100%)',
      boxShadow: 'none',
    },
    '&:disabled': {
      background: '#d0d0d0',
      color: '#fff',
    },
  },
  cancelBtn: {
    color: '#dc3545',
    fontWeight: 700,
    textTransform: 'none',
    padding: '10px 32px',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontFamily: "'Poppins', sans-serif",
    border: '1.5px solid #dc3545',
    backgroundColor: 'transparent',
    '&:hover': {
      backgroundColor: 'rgba(220,53,69,0.04)',
    },
  },
  // Additional section
  additionalTitle: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#999',
    fontFamily: "'Poppins', sans-serif",
    marginTop: theme.spacing(1),
  },
  accordion: {
    boxShadow: 'none',
    border: '1px solid #e8ede9',
    borderRadius: '10px !important',
    marginBottom: theme.spacing(1.5),
    backgroundColor: '#fff',
    transition: 'border-color 0.3s ease',
    '&::before': { display: 'none' },
    '&.Mui-expanded': {
      margin: `0 0 ${theme.spacing(1.5)} 0`,
      borderColor: '#129661',
    },
  },
  accordionSummary: {
    minHeight: '56px',
    padding: '0 20px',
    '& .MuiAccordionSummary-expandIconWrapper': {
      color: '#888',
    },
    '&.Mui-expanded': {
      minHeight: '56px',
    },
  },
  summaryContent: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(2),
  },
  summaryIcon: {
    color: '#129661',
    fontSize: '1.2rem',
  },
  summaryTitle: {
    fontSize: '0.9rem',
    fontWeight: 700,
    color: '#111',
    fontFamily: "'Poppins', sans-serif",
  },
}));

const UserPage = () => {
  const { classes: styles } = useStyles();
  const { classes: commonStyles } = useSettingsStyles();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const t = useTranslation();

  const admin = useAdministrator();
  const manager = useManager();
  const fixedEmail = useRestriction('fixedEmail');

  const currentUser = useSelector((state) => state.session.user);
  const registrationEnabled = useSelector((state) => state.session.server.registration);
  const openIdForced = useSelector((state) => state.session.server.openIdForce);
  const totpEnable = useSelector((state) => state.session.server.attributes.totpEnable);
  const totpForce = useSelector((state) => state.session.server.attributes.totpForce);

  const mapStyles = useMapStyles();
  const commonUserAttributes = useCommonUserAttributes(t);
  const userAttributes = useUserAttributes(t);

  const { id } = useParams();
  const [item, setItem] = useState(id === currentUser.id.toString() ? currentUser : null);

  const [deleteEmail, setDeleteEmail] = useState('');
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [revokeToken, setRevokeToken] = useState('');
  const [timezones, setTimezones] = useState([]);
  const [shortAddress, setShortAddress] = useState('Unknown Location');

  useEffect(() => {
    if (item && item.latitude && item.longitude) {
      const lat = item.latitude;
      const lon = item.longitude;
      const controller = new AbortController();
      fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`,
        { signal: controller.signal },
      )
        .then((res) => res.json())
        .then((data) => {
          if (data && data.address) {
            const addr = data.address;
            const city =
              addr.city || addr.municipality || addr.town || addr.village || addr.county || '';
            const country = addr.country || '';
            if (city && country) {
              setShortAddress(`${city}, ${country}`);
            } else if (country) {
              setShortAddress(country);
            } else if (data.display_name) {
              setShortAddress(data.display_name);
            } else {
              setShortAddress(`${Number(lat).toFixed(4)}, ${Number(lon).toFixed(4)}`);
            }
          } else {
            setShortAddress(`${Number(lat).toFixed(4)}, ${Number(lon).toFixed(4)}`);
          }
        })
        .catch((error) => {
          if (error.name !== 'AbortError') {
            setShortAddress(`${Number(lat).toFixed(4)}, ${Number(lon).toFixed(4)}`);
          }
        });
      return () => controller.abort();
    }
    setShortAddress('Unknown Location');
    return undefined;
    // item is intentionally excluded: this effect must only re-run when the
    // coordinates change, not on every unrelated item field mutation.
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [item?.latitude, item?.longitude]);

  useAsyncTask(async () => {
    const response = await fetchOrThrow('/api/server/timezones');
    setTimezones(await response.json());
  }, []);

  const handleDelete = useCatch(async () => {
    if (deleteEmail === currentUser.email) {
      setDeleteFailed(false);
      await fetchOrThrow(`/api/users/${currentUser.id}`, { method: 'DELETE' });
      navigate('/login');
      dispatch(sessionActions.updateUser(null));
    } else {
      setDeleteFailed(true);
    }
  });

  const handleGenerateTotp = useCatch(async () => {
    const response = await fetchOrThrow('/api/users/totp', { method: 'POST' });
    setItem({ ...item, totpKey: await response.text() });
  });

  const closeRevokeDialog = () => {
    setRevokeDialogOpen(false);
    setRevokeToken('');
  };

  const handleRevokeToken = useCatch(async () => {
    await fetchOrThrow('/api/session/token/revoke', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ token: revokeToken }).toString(),
    });
    closeRevokeDialog();
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const attribute = searchParams.get('attribute');

  useEffect(() => {
    if (item && attribute) {
      if (!Object.prototype.hasOwnProperty.call(item.attributes, attribute)) {
        setItem({ ...item, attributes: { ...item.attributes, [attribute]: '' } });
        const newParams = new URLSearchParams(searchParams);
        newParams.delete('attribute');
        setSearchParams(newParams, { replace: true });
      }
    }
  }, [item, searchParams, setSearchParams, attribute]);

  const onItemSaved = (result) => {
    if (result.id === currentUser.id) {
      dispatch(sessionActions.updateUser(result));
    }
  };

  const handleSave = useCatch(async () => {
    const url = item.id ? `/api/users/${item.id}` : '/api/users';
    const method = item.id ? 'PUT' : 'POST';
    const response = await fetchOrThrow(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    onItemSaved(await response.json());
    navigate(-1);
  });

  const validate = () =>
    item &&
    item.name &&
    item.email &&
    (item.id || item.password || openIdForced) &&
    (admin || !totpForce || item.totpKey);

  const renderMapPreview = () => {
    const lat = item.latitude || -6.208;
    const lng = item.longitude || 106.845;
    const z = item.zoom || 10;
    const delta = 360 / Math.pow(2, z);
    return (
      <iframe
        title="Map Preview"
        width="100%"
        height="100%"
        frameBorder="0"
        scrolling="no"
        style={{ border: 'none', position: 'absolute', top: 0, left: 0 }}
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${lng - delta}%2C${lat - delta * 0.6}%2C${lng + delta}%2C${lat + delta * 0.6}&layer=mapnik&marker=${lat}%2C${lng}`}
      />
    );
  };

  return (
    <EditItemView
      endpoint="users"
      item={item}
      setItem={setItem}
      defaultItem={admin ? { deviceLimit: -1 } : {}}
      validate={validate}
      onItemSaved={onItemSaved}
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'settingsUser']}
      hideButtons={true}
    >
      {item && (
        <Box className={styles.container}>
          {/* Page Title */}
          <Typography className={styles.pageTitle}>Account</Typography>

          {/* Profile Card */}
          <Box className={styles.profileCard}>
            <Avatar className={styles.avatar}>
              {(item.name || item.email || 'U').charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Typography className={styles.userName}>{item.name || t('settingsUser')}</Typography>
              <Typography className={styles.userEmail}>{item.email}</Typography>
            </Box>
          </Box>

          {/* Personal Identification Card */}
          <Box className={styles.idSection}>
            <Box className={styles.sectionLabelBox}>
              <img
                src="/icon/personal.png"
                alt="Personal"
                style={{ width: '20px', height: '20px', objectFit: 'contain' }}
              />
              <Typography className={styles.sectionLabelText}>Personal Identification</Typography>
            </Box>

            {/* Row 1: Full Name + Email Address side by side */}
            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
              <Box sx={{ flex: 1 }}>
                <Typography className={styles.fieldLabel}>FULL NAME</Typography>
                <TextField
                  className={styles.formField}
                  value={item.name || ''}
                  onChange={(e) => setItem({ ...item, name: e.target.value })}
                  variant="outlined"
                  fullWidth
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography className={styles.fieldLabel}>EMAIL ADDRESS</Typography>
                <TextField
                  className={styles.formField}
                  value={item.email || ''}
                  onChange={(e) => setItem({ ...item, email: e.target.value })}
                  disabled={fixedEmail && item.id === currentUser.id}
                  variant="outlined"
                  fullWidth
                />
              </Box>
            </Box>

            {/* Row 2: Security Password full width */}
            <Box>
              <Typography className={styles.fieldLabel}>SECURITY PASSWORD</Typography>
              {!openIdForced ? (
                <TextField
                  className={styles.formField}
                  type="password"
                  onChange={(e) => setItem({ ...item, password: e.target.value })}
                  variant="outlined"
                  fullWidth
                />
              ) : (
                <Typography color="textSecondary" sx={{ fontSize: '0.85rem' }}>
                  OpenID Authentication forced
                </Typography>
              )}
            </Box>

            {totpEnable && (
              <FormControl className={styles.formField} variant="outlined">
                <InputLabel>{t('loginTotpKey')}</InputLabel>
                <OutlinedInput
                  readOnly
                  label={t('loginTotpKey')}
                  value={item.totpKey || ''}
                  endAdornment={
                    <InputAdornment position="end">
                      <IconButton size="small" edge="end" onClick={handleGenerateTotp}>
                        <CachedIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        edge="end"
                        onClick={() => setItem({ ...item, totpKey: null })}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  }
                />
              </FormControl>
            )}

            <Typography
              sx={{
                fontSize: '0.8rem',
                color: '#888',
                fontFamily: "'Poppins', sans-serif",
                fontWeight: 400,
              }}
            >
              Ensure your password is at least 12 characters long for better security
            </Typography>

            <Box className={styles.actionButtons}>
              <Button variant="outlined" className={styles.cancelBtn} onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button
                variant="contained"
                className={styles.saveBtn}
                onClick={handleSave}
                disabled={!validate()}
              >
                Save
              </Button>
            </Box>
          </Box>

          {/* Additional Configurations */}
          <Typography className={styles.additionalTitle}>Additional Configurations</Typography>

          {/* User Preferences */}
          <Accordion className={styles.accordion} disableGutters>
            <AccordionSummary className={styles.accordionSummary} expandIcon={<ExpandMoreIcon />}>
              <Box className={styles.summaryContent}>
                <img
                  src="/icon/preference.png"
                  alt="Preferences"
                  style={{ width: '20px', height: '20px', objectFit: 'contain' }}
                />
                <Typography className={styles.summaryTitle}>User Preferences</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ padding: '16px 20px' }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                {/* Row 1: Phone Number | Default Map Provider */}
                <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography className={styles.fieldLabel}>PHONE NUMBER</Typography>
                    <TextField
                      className={styles.formField}
                      value={item.phone || ''}
                      onChange={(e) => setItem({ ...item, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      variant="outlined"
                      fullWidth
                    />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography className={styles.fieldLabel}>DEFAULT MAP PROVIDER</Typography>
                    <FormControl className={styles.formField} variant="outlined" fullWidth>
                      <Select
                        value={item.map || 'locationIqStreets'}
                        onChange={(e) => setItem({ ...item, map: e.target.value })}
                        displayEmpty
                      >
                        {mapStyles
                          .filter((style) => style.available)
                          .map((style) => (
                            <MenuItem key={style.id} value={style.id}>
                              <Typography
                                component="span"
                                sx={{ fontSize: '0.88rem', fontFamily: 'Poppins' }}
                              >
                                {style.title}
                              </Typography>
                            </MenuItem>
                          ))}
                      </Select>
                    </FormControl>
                  </Box>
                </Box>

                {/* Row 2: Coordinates Format | Speed Units */}
                <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography className={styles.fieldLabel}>COORDINATES FORMAT</Typography>
                    <FormControl className={styles.formField} variant="outlined" fullWidth>
                      <Select
                        value={item.coordinateFormat || 'dd'}
                        onChange={(e) => setItem({ ...item, coordinateFormat: e.target.value })}
                        displayEmpty
                      >
                        <MenuItem value="dd">{t('sharedDecimalDegrees')}</MenuItem>
                        <MenuItem value="ddm">{t('sharedDegreesDecimalMinutes')}</MenuItem>
                        <MenuItem value="dms">{t('sharedDegreesMinutesSeconds')}</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography className={styles.fieldLabel}>SPEED UNITS</Typography>
                    <FormControl className={styles.formField} variant="outlined" fullWidth>
                      <Select
                        value={(item.attributes && item.attributes.speedUnit) || 'kn'}
                        onChange={(e) =>
                          setItem({
                            ...item,
                            attributes: { ...item.attributes, speedUnit: e.target.value },
                          })
                        }
                        displayEmpty
                      >
                        <MenuItem value="kn">{t('sharedKn')}</MenuItem>
                        <MenuItem value="kmh">{t('sharedKmh')}</MenuItem>
                        <MenuItem value="mph">{t('sharedMph')}</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                </Box>

                {/* Row 3: Distance Units | Altitude Units */}
                <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography className={styles.fieldLabel}>DISTANCE UNITS</Typography>
                    <FormControl className={styles.formField} variant="outlined" fullWidth>
                      <Select
                        value={(item.attributes && item.attributes.distanceUnit) || 'km'}
                        onChange={(e) =>
                          setItem({
                            ...item,
                            attributes: { ...item.attributes, distanceUnit: e.target.value },
                          })
                        }
                        displayEmpty
                      >
                        <MenuItem value="km">{t('sharedKm')}</MenuItem>
                        <MenuItem value="mi">{t('sharedMi')}</MenuItem>
                        <MenuItem value="nmi">{t('sharedNmi')}</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography className={styles.fieldLabel}>ALTITUDE UNITS</Typography>
                    <FormControl className={styles.formField} variant="outlined" fullWidth>
                      <Select
                        value={(item.attributes && item.attributes.altitudeUnit) || 'm'}
                        onChange={(e) =>
                          setItem({
                            ...item,
                            attributes: { ...item.attributes, altitudeUnit: e.target.value },
                          })
                        }
                        displayEmpty
                      >
                        <MenuItem value="m">{t('sharedMeters')}</MenuItem>
                        <MenuItem value="ft">{t('sharedFeet')}</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                </Box>

                {/* Row 4: System Timezone (full width) */}
                <Box>
                  <Typography className={styles.fieldLabel}>SYSTEM TIMEZONE</Typography>
                  <FormControl className={styles.formField} variant="outlined" fullWidth>
                    <Select
                      value={(item.attributes && item.attributes.timezone) || ''}
                      onChange={(e) =>
                        setItem({
                          ...item,
                          attributes: { ...item.attributes, timezone: e.target.value },
                        })
                      }
                      displayEmpty
                    >
                      <MenuItem value="">
                        <em>None</em>
                      </MenuItem>
                      {timezones.map((tz) => (
                        <MenuItem key={tz} value={tz}>
                          <Typography
                            component="span"
                            sx={{ fontSize: '0.88rem', fontFamily: 'Poppins' }}
                          >
                            {tz}
                          </Typography>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                {/* Cancel & Save Buttons */}
                <Box className={styles.actionButtons}>
                  <Button
                    variant="outlined"
                    className={styles.cancelBtn}
                    onClick={() => navigate(-1)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    className={styles.saveBtn}
                    onClick={handleSave}
                    disabled={!validate()}
                  >
                    Save
                  </Button>
                </Box>
              </Box>
            </AccordionDetails>
          </Accordion>

          {/* Location & Region */}
          <Accordion className={styles.accordion} disableGutters>
            <AccordionSummary className={styles.accordionSummary} expandIcon={<ExpandMoreIcon />}>
              <Box className={styles.summaryContent}>
                <img
                  src="/icon/location&region.png"
                  alt="Location"
                  style={{ width: '20px', height: '20px', objectFit: 'contain' }}
                />
                <Typography className={styles.summaryTitle}>Location & Region</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ padding: '16px 20px' }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                {/* Main two-column layout */}
                <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
                  {/* Left column: Fields */}
                  <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <Box>
                      <Typography className={styles.fieldLabel}>LATITUDE</Typography>
                      <TextField
                        className={styles.formField}
                        type="number"
                        value={item.latitude || 0}
                        onChange={(e) => setItem({ ...item, latitude: Number(e.target.value) })}
                        variant="outlined"
                        fullWidth
                      />
                    </Box>
                    <Box>
                      <Typography className={styles.fieldLabel}>LONGITUDE</Typography>
                      <TextField
                        className={styles.formField}
                        type="number"
                        value={item.longitude || 0}
                        onChange={(e) => setItem({ ...item, longitude: Number(e.target.value) })}
                        variant="outlined"
                        fullWidth
                      />
                    </Box>
                    <Box>
                      <Typography className={styles.fieldLabel}>DEFAULT ZOOM LEVEL</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 0.5 }}>
                        <Slider
                          value={item.zoom || 0}
                          onChange={(_, val) => setItem({ ...item, zoom: val })}
                          min={0}
                          max={20}
                          step={1}
                          sx={{
                            color: '#129661',
                            '& .MuiSlider-thumb': {
                              width: 20,
                              height: 20,
                              background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
                              '&:hover, &.Mui-focusVisible': {
                                boxShadow: '0 0 0 6px rgba(18, 150, 97, 0.15)',
                              },
                            },
                            '& .MuiSlider-track': {
                              height: 4,
                              background: 'linear-gradient(90deg, #104437, #129661)',
                              border: 'none',
                            },
                            '& .MuiSlider-rail': {
                              height: 4,
                              backgroundColor: '#e0e5e3',
                            },
                          }}
                        />
                        <Typography
                          sx={{
                            fontFamily: "'Poppins', sans-serif",
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            color: '#555',
                            minWidth: '32px',
                            textAlign: 'right',
                          }}
                        >
                          {item.zoom || 0}x
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  {/* Right column: Map Preview */}
                  <Box
                    sx={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}
                  >
                    <Box
                      sx={{
                        borderRadius: '12px',
                        overflow: 'hidden',
                        border: '1px solid #e8ede9',
                        height: '100%',
                        minHeight: '200px',
                        position: 'relative',
                        backgroundColor: '#f2f5f4',
                      }}
                    >
                      {renderMapPreview()}
                    </Box>

                    {/* Current Location Overlay Indicator (Static Info Box) */}
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: '12px',
                        left: '12px',
                        right: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        padding: '10px 14px',
                        borderRadius: '10px',
                        backgroundColor: '#fff',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                        zIndex: 10,
                      }}
                    >
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <img
                          src="/icon/currentlocation.png"
                          alt=""
                          style={{ width: 24, height: 24 }}
                        />
                      </Box>
                      <Box sx={{ textAlign: 'left', overflow: 'hidden' }}>
                        <Typography
                          sx={{
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            color: '#999',
                            fontFamily: "'Poppins', sans-serif",
                            textTransform: 'uppercase',
                            letterSpacing: '0.04em',
                          }}
                        >
                          CURRENT LOCATION
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            color: '#333',
                            fontFamily: "'Poppins', sans-serif",
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {shortAddress}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Box>

                {/* Cancel, Save & Current Location Buttons */}
                <Box
                  className={styles.actionButtons}
                  sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}
                >
                  <Button
                    variant="outlined"
                    sx={{
                      borderRadius: '8px',
                      textTransform: 'none',
                      fontWeight: 600,
                      height: '44px',
                      fontFamily: 'Poppins',
                      fontSize: '0.88rem',
                      borderColor: '#129661',
                      color: '#129661',
                      '&:hover': { borderColor: '#104437', backgroundColor: '#f0f7f2' },
                    }}
                    onClick={() => {
                      const { lng, lat } = map.getCenter();
                      setItem({
                        ...item,
                        latitude: Number(lat.toFixed(6)),
                        longitude: Number(lng.toFixed(6)),
                        zoom: Number(map.getZoom().toFixed(1)),
                      });
                    }}
                  >
                    {t('mapCurrentLocation')}
                  </Button>
                  <Button
                    variant="outlined"
                    className={styles.cancelBtn}
                    onClick={() => navigate(-1)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    className={styles.saveBtn}
                    onClick={handleSave}
                    disabled={!validate()}
                  >
                    Save
                  </Button>
                </Box>
              </Box>
            </AccordionDetails>
          </Accordion>

          {/* Access Permissions */}
          <Accordion
            disableGutters
            sx={{
              marginBottom: 2,
              borderRadius: '12px !important',
              border: '1px solid #e8ede9',
              boxShadow: 'none',
              background: '#fff',
              overflow: 'hidden',
              transition: 'border-color 0.3s ease',
              '&:before': { display: 'none' },
              '&.Mui-expanded': {
                borderColor: '#129661',
                margin: '0 0 16px 0',
              },
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{ minHeight: '64px', borderBottom: '1px solid #f0f3f2' }}
            >
              <Box className={styles.summaryContent}>
                <img
                  src="/icon/access.png"
                  alt="Access Permissions"
                  style={{ width: '20px', height: '20px', objectFit: 'contain' }}
                />
                <Typography
                  className={styles.summaryTitle}
                  sx={{ fontSize: '1rem', fontWeight: 800 }}
                >
                  Access Permissions
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails
              sx={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 2.5 }}
            >
              <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
                <Box sx={{ flex: 1 }}>
                  <Typography className={styles.fieldLabel}>EXPIRATION</Typography>
                  <TextField
                    className={styles.formField}
                    type="date"
                    value={item.expirationTime ? item.expirationTime.split('T')[0] : '2099-01-01'}
                    onChange={(e) => {
                      if (e.target.value) {
                        setItem({
                          ...item,
                          expirationTime: new Date(e.target.value).toISOString(),
                        });
                      }
                    }}
                    disabled={!manager}
                    variant="outlined"
                    fullWidth
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography className={styles.fieldLabel}>DEVICE LIMIT</Typography>
                  <TextField
                    className={styles.formField}
                    type="number"
                    value={item.deviceLimit || 0}
                    onChange={(e) => setItem({ ...item, deviceLimit: Number(e.target.value) })}
                    disabled={!admin}
                    variant="outlined"
                    fullWidth
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography className={styles.fieldLabel}>USER LIMIT</Typography>
                  <TextField
                    className={styles.formField}
                    type="number"
                    value={item.userLimit || 0}
                    onChange={(e) => setItem({ ...item, userLimit: Number(e.target.value) })}
                    disabled={!admin}
                    variant="outlined"
                    fullWidth
                  />
                </Box>
              </Box>

              <Button
                variant="outlined"
                fullWidth
                sx={{
                  borderRadius: '6px',
                  textTransform: 'uppercase',
                  fontWeight: 800,
                  fontFamily: "'Poppins', sans-serif",
                  fontSize: '0.82rem',
                  letterSpacing: '0.04em',
                  color: '#104437',
                  borderColor: '#c3d6d2',
                  py: 1.2,
                  '&:hover': {
                    borderColor: '#129661',
                    backgroundColor: 'rgba(18, 150, 97, 0.04)',
                  },
                }}
                onClick={() => setRevokeDialogOpen(true)}
              >
                REVOKE TOKEN
              </Button>

              <Divider sx={{ borderStyle: 'solid', borderColor: '#e8ede9', mt: 0, mb: 0.5 }} />

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  width: '100%',
                  mb: 2,
                  gap: 2,
                }}
              >
                <FormGroup sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={item.disabled || false}
                        onChange={(e) => setItem({ ...item, disabled: e.target.checked })}
                        sx={{
                          padding: '4px',
                          color: '#ccc',
                          '&.Mui-checked': { color: '#129661' },
                          '& .MuiSvgIcon-root': { fontSize: '1.4rem' },
                        }}
                      />
                    }
                    label={
                      <Typography
                        sx={{
                          ml: 0.5,
                          fontSize: '0.85rem',
                          color: '#555',
                          fontFamily: "'Poppins', sans-serif",
                        }}
                      >
                        Disabled
                      </Typography>
                    }
                    disabled={!manager}
                    sx={{ margin: 0 }}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={item.attributes?.disableReports || false}
                        onChange={(e) =>
                          setItem({
                            ...item,
                            attributes: { ...item.attributes, disableReports: e.target.checked },
                          })
                        }
                        sx={{
                          padding: '4px',
                          color: '#ccc',
                          '&.Mui-checked': { color: '#129661' },
                          '& .MuiSvgIcon-root': { fontSize: '1.4rem' },
                        }}
                      />
                    }
                    label={
                      <Typography
                        sx={{
                          ml: 0.5,
                          fontSize: '0.85rem',
                          color: '#555',
                          fontFamily: "'Poppins', sans-serif",
                        }}
                      >
                        Disable Reports
                      </Typography>
                    }
                    disabled={!manager}
                    sx={{ margin: 0 }}
                  />
                </FormGroup>

                <FormGroup sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={item.administrator || false}
                        onChange={(e) => setItem({ ...item, administrator: e.target.checked })}
                        sx={{
                          padding: '4px',
                          color: '#ccc',
                          '&.Mui-checked': { color: '#129661' },
                          '& .MuiSvgIcon-root': { fontSize: '1.4rem' },
                        }}
                      />
                    }
                    label={
                      <Typography
                        sx={{
                          ml: 0.5,
                          fontSize: '0.85rem',
                          color: '#555',
                          fontFamily: "'Poppins', sans-serif",
                        }}
                      >
                        Admin
                      </Typography>
                    }
                    disabled={!admin}
                    sx={{ margin: 0 }}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={item.fixedEmail || false}
                        onChange={(e) => setItem({ ...item, fixedEmail: e.target.checked })}
                        sx={{
                          padding: '4px',
                          color: '#ccc',
                          '&.Mui-checked': { color: '#129661' },
                          '& .MuiSvgIcon-root': { fontSize: '1.4rem' },
                        }}
                      />
                    }
                    label={
                      <Typography
                        sx={{
                          ml: 0.5,
                          fontSize: '0.85rem',
                          color: '#555',
                          fontFamily: "'Poppins', sans-serif",
                        }}
                      >
                        No Email Change
                      </Typography>
                    }
                    disabled={!manager}
                    sx={{ margin: 0 }}
                  />
                </FormGroup>

                <FormGroup sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={item.readonly || false}
                        onChange={(e) => setItem({ ...item, readonly: e.target.checked })}
                        sx={{
                          padding: '4px',
                          color: '#ccc',
                          '&.Mui-checked': { color: '#129661' },
                          '& .MuiSvgIcon-root': { fontSize: '1.4rem' },
                        }}
                      />
                    }
                    label={
                      <Typography
                        sx={{
                          ml: 0.5,
                          fontSize: '0.85rem',
                          color: '#555',
                          fontFamily: "'Poppins', sans-serif",
                        }}
                      >
                        Read Only
                      </Typography>
                    }
                    disabled={!manager}
                    sx={{ margin: 0 }}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={item.limitCommands || false}
                        onChange={(e) => setItem({ ...item, limitCommands: e.target.checked })}
                        sx={{
                          padding: '4px',
                          color: '#ccc',
                          '&.Mui-checked': { color: '#129661' },
                          '& .MuiSvgIcon-root': { fontSize: '1.4rem' },
                        }}
                      />
                    }
                    label={
                      <Typography
                        sx={{
                          ml: 0.5,
                          fontSize: '0.85rem',
                          color: '#555',
                          fontFamily: "'Poppins', sans-serif",
                        }}
                      >
                        Limit Commands
                      </Typography>
                    }
                    disabled={!manager}
                    sx={{ margin: 0 }}
                  />
                </FormGroup>

                <FormGroup sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={item.deviceReadonly || false}
                        onChange={(e) => setItem({ ...item, deviceReadonly: e.target.checked })}
                        sx={{
                          padding: '4px',
                          color: '#ccc',
                          '&.Mui-checked': { color: '#129661' },
                          '& .MuiSvgIcon-root': { fontSize: '1.4rem' },
                        }}
                      />
                    }
                    label={
                      <Typography
                        sx={{
                          ml: 0.5,
                          fontSize: '0.85rem',
                          color: '#555',
                          fontFamily: "'Poppins', sans-serif",
                        }}
                      >
                        Device Read Only
                      </Typography>
                    }
                    disabled={!manager}
                    sx={{ margin: 0 }}
                  />
                </FormGroup>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, pt: 1 }}>
                <Button
                  variant="outlined"
                  className={styles.cancelBtn}
                  onClick={() => navigate(-1)}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  className={styles.saveBtn}
                  onClick={handleSave}
                  disabled={!validate()}
                >
                  Save
                </Button>
              </Box>
            </AccordionDetails>
          </Accordion>

          {/* Profile Attributes */}
          <EditAttributesAccordion
            attribute={attribute}
            attributes={item.attributes}
            setAttributes={(attributes) => setItem({ ...item, attributes })}
            definitions={{ ...commonUserAttributes, ...userAttributes }}
            focusAttribute={attribute}
            classes={{
              accordion: styles.accordion,
              accordionSummary: styles.accordionSummary,
              summaryContent: styles.summaryContent,
              summaryIcon: styles.summaryIcon,
              summaryTitle: styles.summaryTitle,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, pt: 1, mt: 1 }}>
              <Button variant="outlined" className={styles.cancelBtn} onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button
                variant="contained"
                className={styles.saveBtn}
                onClick={handleSave}
                disabled={!validate()}
              >
                Save
              </Button>
            </Box>
          </EditAttributesAccordion>

          {/* Delete Account */}
          {registrationEnabled && item.id === currentUser.id && !manager && (
            <Accordion
              className={styles.accordion}
              sx={{ border: '1px solid #ffcdd2 !important' }}
              disableGutters
            >
              <AccordionSummary
                className={styles.accordionSummary}
                expandIcon={<ExpandMoreIcon />}
                sx={{ backgroundColor: '#fffafa' }}
              >
                <Typography
                  sx={{
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    fontFamily: 'Poppins',
                    color: '#d32f2f',
                  }}
                >
                  {t('userDeleteAccount')}
                </Typography>
              </AccordionSummary>
              <AccordionDetails className={commonStyles.details} sx={{ padding: '16px 20px' }}>
                <TextField
                  className={styles.formField}
                  value={deleteEmail}
                  onChange={(e) => setDeleteEmail(e.target.value)}
                  label={t('userEmail')}
                  error={deleteFailed}
                  variant="outlined"
                  fullWidth
                  placeholder={t('userDeleteAccountInfo')}
                />
                <Button
                  variant="contained"
                  color="error"
                  fullWidth
                  onClick={handleDelete}
                  startIcon={<DeleteForeverIcon />}
                  sx={{
                    mt: 1,
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontWeight: 700,
                    height: '44px',
                    fontFamily: 'Poppins',
                    boxShadow: 'none',
                  }}
                >
                  {t('userDeleteAccount')}
                </Button>
              </AccordionDetails>
            </Accordion>
          )}
        </Box>
      )}

      {/* Revoke Token Dialog */}
      <Dialog
        open={revokeDialogOpen}
        onClose={closeRevokeDialog}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: '16px' } }}
      >
        <DialogContent sx={{ p: 3 }}>
          <Typography
            sx={{ fontWeight: 700, color: '#111', mb: 2, fontFamily: 'Poppins', fontSize: '1rem' }}
          >
            {t('userRevokeToken')}
          </Typography>
          <TextField
            className={styles.formField}
            value={revokeToken}
            onChange={(e) => setRevokeToken(e.target.value)}
            label={t('userToken')}
            autoFocus
            fullWidth
            variant="outlined"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={closeRevokeDialog}
            sx={{ textTransform: 'none', fontWeight: 600, color: '#666', fontFamily: 'Poppins' }}
          >
            {t('sharedCancel')}
          </Button>
          <Button
            onClick={handleRevokeToken}
            disabled={!revokeToken}
            variant="contained"
            sx={{
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 700,
              backgroundColor: '#129661',
              fontFamily: 'Poppins',
              padding: '8px 24px',
              boxShadow: 'none',
              '&:hover': { backgroundColor: '#104437' },
            }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </EditItemView>
  );
};

export default UserPage;
