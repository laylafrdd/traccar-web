import { useState } from 'react';
import dayjs from 'dayjs';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Container,
  FormControl,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  FormGroup,
  InputAdornment,
  IconButton,
  OutlinedInput,
  Autocomplete,
  TextField,
  createFilterOptions,
  Button,
  Box,
  Chip,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { makeStyles } from 'tss-react/mui';
import CancelIcon from '@mui/icons-material/Cancel';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { useTranslation, useTranslationKeys } from '../common/components/LocalizationProvider';
import PageLayout from '../common/components/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import usePositionAttributes from '../common/attributes/usePositionAttributes';
import { prefixString, unprefixString } from '../common/util/stringUtils';
import useMapStyles from '../map/core/useMapStyles';
import useMapOverlays from '../map/overlay/useMapOverlays';
import { useCatch, useAsyncTask } from '../reactHelper';
import { sessionActions } from '../store';
import { useAdministrator, useRestriction } from '../common/util/permissions';
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../common/util/fetchOrThrow';

const deviceFields = [
  { id: 'name', name: 'sharedName' },
  { id: 'uniqueId', name: 'deviceIdentifier' },
  { id: 'phone', name: 'sharedPhone' },
  { id: 'model', name: 'deviceModel' },
  { id: 'contact', name: 'deviceContact' },
  { id: 'geofenceIds', name: 'sharedGeofence' },
  { id: 'driverUniqueId', name: 'sharedDriver' },
  { id: 'motion', name: 'positionMotion' },
];

const PreferencesPage = () => {
  const { classes: settingsClasses } = useSettingsStyles();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const t = useTranslation();

  const { classes } = makeStyles()((theme) => ({
    pageTitle: {
      fontSize: '1.2rem',
      fontWeight: 700,
      marginBottom: theme.spacing(2),
      marginTop: theme.spacing(2),
      color: '#333',
      fontFamily: "'Poppins', sans-serif",
      textAlign: 'left',
    },
    rootContainer: {
      backgroundColor: '#fff',
      borderRadius: '8px',
      border: `1px solid #eee`,
      padding: theme.spacing(1, 0),
      boxShadow: 'none',
    },
    accordion: {
      backgroundColor: 'transparent',
      '&:before': { display: 'none' },
      borderBottom: `1px solid #eee`,
      '&:last-of-type': {
        borderBottom: 'none',
      },
      '& .MuiAccordionSummary-root': {
        padding: theme.spacing(0, 3),
        minHeight: '56px',
        '&.Mui-expanded': {
          minHeight: '56px',
        },
      },
      '& .MuiAccordionSummary-content': {
        margin: '12px 0',
        '&.Mui-expanded': {
          margin: '12px 0',
        },
      },
      '& .MuiAccordionDetails-root': {
        padding: theme.spacing(1, 3, 3, 3),
      },
    },
    accordionTitle: {
      fontWeight: 600,
      fontSize: '0.95rem',
      color: '#333',
      fontFamily: "'Poppins', sans-serif",
    },
    buttonsRow: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: theme.spacing(2),
      marginTop: theme.spacing(3),
      marginBottom: theme.spacing(2),
      paddingRight: theme.spacing(3),
      [theme.breakpoints.down('sm')]: {
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'stretch',
        padding: theme.spacing(0, 3),
      },
    },
    cancelButton: {
      textTransform: 'none',
      fontWeight: 600,
      borderRadius: '8px',
      padding: '10px 48px',
      color: '#d32f2f',
      border: '1px solid #ffcdd2',
      fontSize: '14px',
      flex: { xs: 1, sm: 'none' },
      '&:hover': {
        backgroundColor: 'rgba(211, 47, 47, 0.04)',
        borderColor: '#d32f2f',
      },
    },
    saveButton: {
      textTransform: 'none',
      fontWeight: 600,
      borderRadius: '8px',
      padding: '10px 48px',
      background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
      color: '#fff',
      fontSize: '14px',
      flex: { xs: 1, sm: 'none' },
      '&:hover': {
        background: 'linear-gradient(90deg, #105a52 0%, #14a96d 100%)',
      },
    },
    fieldLabel: {
      fontSize: '0.85rem',
      fontWeight: 600,
      color: '#333',
      marginBottom: theme.spacing(0.5),
      fontFamily: "'Poppins', sans-serif",
    },
    inputField: {
      backgroundColor: '#F2F6F5 !important',
      borderRadius: '5px',
      '& .MuiOutlinedInput-root': {
        backgroundColor: '#F2F6F5 !important',
      },
      '& .MuiOutlinedInput-notchedOutline': {
        border: 'none',
      },
      '& .MuiSelect-select': {
        color: '#666',
        fontSize: '0.9rem',
      },
      '& input::-webkit-calendar-picker-indicator': {
        display: 'none',
        WebkitAppearance: 'none',
      },
    },
    chip: {
      backgroundColor: '#104437 !important',
      color: '#fff !important',
      fontWeight: '400 !important',
      borderRadius: '20px', // More rounded like the mockup
      margin: '4px !important',
      letterSpacing: '0.06em',
      height: '32px !important',
      fontFamily: "'Poppins', sans-serif", // Ensure consistent font
      '& .MuiChip-deleteIcon': {
        color: '#fff !important', // White icon with green showing through the "X" hole
        fontSize: '18px !important',
        margin: '0 8px 0 -2px !important',
        opacity: 1,
        '&:hover': {
          opacity: 0.8,
        },
      },
      '& .MuiChip-label': {
        paddingLeft: '14px !important',
        paddingRight: '6px !important',
        fontSize: '11px',
        display: 'flex',
        alignItems: 'center',
      },
    },
    listItemSelected: {
      '&.Mui-selected': {
        backgroundColor: 'rgba(16, 68, 55, 0.1) !important',
        color: '#104437 !important',
        '&:hover': {
          backgroundColor: 'rgba(16, 68, 55, 0.2) !important',
        },
      },
    },
    verticalActions: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1),
      alignItems: 'center',
    },
    infoButton: {
      textTransform: 'uppercase',
      fontWeight: 600,
      borderRadius: '5px',
      padding: '8px 0',
      width: '100%',
      marginBottom: theme.spacing(1),
      fontSize: '14px',
      letterSpacing: '0.06em',
    },
    emulatorButton: {
      borderColor: '#104437',
      color: '#104437',
      '&:hover': {
        backgroundColor: 'rgba(16, 68, 55, 0.04)',
        borderColor: '#0b3027',
      },
    },
    rebootButton: {
      borderColor: '#d32f2f',
      color: '#d32f2f',
      '&:hover': {
        backgroundColor: 'rgba(211, 47, 47, 0.04)',
        borderColor: '#b71c1c',
      },
    },
  }))();

  const admin = useAdministrator();
  const readonly = useRestriction('readonly');

  const user = useSelector((state) => state.session.user);
  const [attributes, setAttributes] = useState(user.attributes);

  const versionApp = import.meta.env.VITE_APP_VERSION;
  const versionServer = useSelector((state) => state.session.server.version);
  const socket = useSelector((state) => state.session.socket);

  const [token, setToken] = useState(null);
  const [tokenExpiration, setTokenExpiration] = useState(() =>
    dayjs().add(1, 'week').locale('en').format('YYYY-MM-DD'),
  );

  const mapStyles = useMapStyles();
  const mapOverlays = useMapOverlays();

  const positionAttributes = usePositionAttributes(t);

  const [notificationTypes, setNotificationTypes] = useState([]);
  useAsyncTask(async () => {
    const response = await fetch('/api/notifications/types');
    if (response.ok) {
      setNotificationTypes(await response.json());
    }
  }, []);

  const filter = createFilterOptions();

  const generateToken = useCatch(async () => {
    const expiration = dayjs(tokenExpiration, 'YYYY-MM-DD').toISOString();
    const response = await fetchOrThrow('/api/session/token', {
      method: 'POST',
      body: new URLSearchParams(`expiration=${expiration}`),
    });
    setToken(await response.text());
  });

  const alarms = useTranslationKeys((it) => it.startsWith('alarm')).map((it) => ({
    key: unprefixString('alarm', it),
    name: t(it),
  }));

  const handleSave = useCatch(async () => {
    const response = await fetchOrThrow(`/api/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...user, attributes }),
    });
    dispatch(sessionActions.updateUser(await response.json()));
    navigate(-1);
  });

  const handleReboot = useCatch(async () => {
    const response = await fetch('/api/server/reboot', { method: 'POST' });
    throw Error(response.statusText);
  });

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['Map Settings']}>
      <Container maxWidth="lg" sx={{ mt: 3, mb: 10, px: { xs: 2, sm: 3 } }}>
        <Typography className={classes.pageTitle}>Preferences</Typography>
        <Box className={classes.rootContainer}>
          {!readonly && (
            <>
              <Accordion defaultExpanded elevation={0} className={classes.accordion}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography className={classes.accordionTitle}>{t('mapTitle')}</Typography>
                </AccordionSummary>
                <AccordionDetails className={settingsClasses.details}>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography className={classes.fieldLabel}>{t('mapActive')}</Typography>
                    <FormControl fullWidth size="small">
                      <Select
                        className={classes.inputField}
                        value={
                          attributes.activeMapStyles?.split(',') || [
                            'locationIqStreets',
                            'locationIqDark',
                            'openFreeMap',
                          ]
                        }
                        onChange={(e, child) => {
                          const clicked = mapStyles.find((s) => s.id === child.props.value);
                          if (clicked.available) {
                            setAttributes({
                              ...attributes,
                              activeMapStyles: e.target.value.join(','),
                            });
                          } else if (clicked.id !== 'custom') {
                            const query = new URLSearchParams({ attribute: clicked.attribute });
                            navigate(`/settings/user/${user.id}?${query.toString()}`);
                          }
                        }}
                        multiple
                      >
                        {mapStyles.map((style) => (
                          <MenuItem key={style.id} value={style.id}>
                            <Typography
                              component="span"
                              color={style.available ? 'textPrimary' : 'error'}
                            >
                              {style.title}
                            </Typography>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography className={classes.fieldLabel}>{t('mapOverlay')}</Typography>
                    <FormControl fullWidth size="small">
                      <Select
                        className={classes.inputField}
                        value={attributes.selectedMapOverlay || ''}
                        onChange={(e) => {
                          const clicked = mapOverlays.find((o) => o.id === e.target.value);
                          if (!clicked || clicked.available) {
                            setAttributes({ ...attributes, selectedMapOverlay: e.target.value });
                          } else if (clicked.id !== 'custom') {
                            const query = new URLSearchParams({ attribute: clicked.attribute });
                            navigate(`/settings/user/${user.id}?${query.toString()}`);
                          }
                        }}
                      >
                        <MenuItem value="">{'\u00a0'}</MenuItem>
                        {mapOverlays.map((overlay) => (
                          <MenuItem key={overlay.id} value={overlay.id}>
                            <Typography
                              component="span"
                              color={overlay.available ? 'textPrimary' : 'error'}
                            >
                              {overlay.title}
                            </Typography>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography className={classes.fieldLabel}>
                      {t('attributePopupInfo')}
                    </Typography>
                    <Autocomplete
                      multiple
                      freeSolo
                      options={Object.keys(positionAttributes)}
                      getOptionLabel={(option) => {
                        if (typeof option === 'object' && option.inputValue) {
                          return option.inputValue;
                        }
                        return positionAttributes[option]?.name || option;
                      }}
                      value={
                        attributes.positionItems?.split(',') || [
                          'fixTime',
                          'address',
                          'speed',
                          'totalDistance',
                        ]
                      }
                      onChange={(_, newValue) => {
                        setAttributes({
                          ...attributes,
                          positionItems: newValue
                            .map((x) => (typeof x === 'string' ? x : x.inputValue))
                            .join(','),
                        });
                      }}
                      filterOptions={(options, params) => {
                        const filtered = filter(options, params);
                        if (params.inputValue && !options.includes(params.inputValue)) {
                          filtered.push({
                            inputValue: params.inputValue,
                            name: `${t('sharedAdd')} "${params.inputValue}"`,
                          });
                        }
                        return filtered;
                      }}
                      renderOption={(props, option) => (
                        <li {...props} className={classes.listItemSelected}>
                          {option.name ? option.name : positionAttributes[option]?.name || option}
                        </li>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          className={classes.inputField}
                          fullWidth
                          size="small"
                        />
                      )}
                      renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                          <Chip
                            key={option}
                            {...getTagProps({ index })}
                            className={classes.chip}
                            label={positionAttributes[option]?.name || option}
                            deleteIcon={<CancelIcon />}
                          />
                        ))
                      }
                    />
                  </Box>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography className={classes.fieldLabel}>{t('mapLiveRoutes')}</Typography>
                    <FormControl fullWidth size="small">
                      <Select
                        className={classes.inputField}
                        value={attributes.mapLiveRoutes || 'none'}
                        onChange={(e) =>
                          setAttributes({ ...attributes, mapLiveRoutes: e.target.value })
                        }
                      >
                        <MenuItem value="none">{t('sharedDisabled')}</MenuItem>
                        <MenuItem value="selected">{t('deviceSelected')}</MenuItem>
                        <MenuItem value="all">{t('notificationAlways')}</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography className={classes.fieldLabel}>{t('mapDirection')}</Typography>
                    <FormControl fullWidth size="small">
                      <Select
                        className={classes.inputField}
                        value={attributes.mapDirection || 'selected'}
                        onChange={(e) =>
                          setAttributes({ ...attributes, mapDirection: e.target.value })
                        }
                      >
                        <MenuItem value="none">{t('sharedDisabled')}</MenuItem>
                        <MenuItem value="selected">{t('deviceSelected')}</MenuItem>
                        <MenuItem value="all">{t('notificationAlways')}</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                  <FormGroup sx={{ mt: 1 }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={
                            attributes.hasOwnProperty('mapGeofences')
                              ? attributes.mapGeofences
                              : true
                          }
                          onChange={(e) =>
                            setAttributes({ ...attributes, mapGeofences: e.target.checked })
                          }
                        />
                      }
                      label={
                        <Typography sx={{ fontSize: '0.9rem', color: '#333' }}>
                          {t('attributeShowGeofences')}
                        </Typography>
                      }
                    />
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={
                            attributes.hasOwnProperty('mapFollow') ? attributes.mapFollow : false
                          }
                          onChange={(e) =>
                            setAttributes({ ...attributes, mapFollow: e.target.checked })
                          }
                        />
                      }
                      label={
                        <Typography sx={{ fontSize: '0.9rem', color: '#333' }}>
                          {t('deviceFollow')}
                        </Typography>
                      }
                    />
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={
                            attributes.hasOwnProperty('mapCluster') ? attributes.mapCluster : true
                          }
                          onChange={(e) =>
                            setAttributes({ ...attributes, mapCluster: e.target.checked })
                          }
                        />
                      }
                      label={
                        <Typography sx={{ fontSize: '0.9rem', color: '#333' }}>
                          {t('mapClustering')}
                        </Typography>
                      }
                    />
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={
                            attributes.hasOwnProperty('mapOnSelect') ? attributes.mapOnSelect : true
                          }
                          onChange={(e) =>
                            setAttributes({ ...attributes, mapOnSelect: e.target.checked })
                          }
                        />
                      }
                      label={
                        <Typography sx={{ fontSize: '0.9rem', color: '#333' }}>
                          {t('mapOnSelect')}
                        </Typography>
                      }
                    />
                  </FormGroup>
                </AccordionDetails>
              </Accordion>
              <Accordion elevation={0} className={classes.accordion}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography className={classes.accordionTitle}>{t('deviceTitle')}</Typography>
                </AccordionSummary>
                <AccordionDetails className={settingsClasses.details}>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography className={classes.fieldLabel}>Device Title</Typography>
                    <FormControl fullWidth size="small">
                      <Select
                        className={classes.inputField}
                        IconComponent={KeyboardArrowDownIcon}
                        value={attributes.devicePrimary || 'name'}
                        onChange={(e) =>
                          setAttributes({ ...attributes, devicePrimary: e.target.value })
                        }
                      >
                        {deviceFields.map((it) => (
                          <MenuItem key={it.id} value={it.id}>
                            {t(it.name)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography className={classes.fieldLabel}>Device Detail</Typography>
                    <FormControl fullWidth size="small">
                      <Select
                        className={classes.inputField}
                        IconComponent={KeyboardArrowDownIcon}
                        value={attributes.deviceSecondary || ''}
                        onChange={(e) =>
                          setAttributes({ ...attributes, deviceSecondary: e.target.value })
                        }
                      >
                        <MenuItem value="">{'\u00a0'}</MenuItem>
                        {deviceFields.map((it) => (
                          <MenuItem key={it.id} value={it.id}>
                            {t(it.name)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>
                </AccordionDetails>
              </Accordion>
              <Accordion elevation={0} className={classes.accordion}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography className={classes.accordionTitle}>Notification Sound</Typography>
                </AccordionSummary>
                <AccordionDetails className={settingsClasses.details}>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography className={classes.fieldLabel}>Sound Effect</Typography>
                    <Autocomplete
                      multiple
                      options={notificationTypes}
                      getOptionLabel={(it) => t(prefixString('event', it.type))}
                      value={notificationTypes.filter((it) =>
                        (attributes.soundEvents?.split(',') || []).includes(it.type),
                      )}
                      onChange={(_, newValue) => {
                        setAttributes({
                          ...attributes,
                          soundEvents: newValue.map((it) => it.type).join(','),
                        });
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          className={classes.inputField}
                          fullWidth
                          size="small"
                          placeholder="Sound Effect"
                        />
                      )}
                      renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                          <Chip
                            key={option.type}
                            {...getTagProps({ index })}
                            className={classes.chip}
                            label={t(prefixString('event', option.type))}
                            deleteIcon={<CancelIcon />}
                          />
                        ))
                      }
                    />
                  </Box>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography className={classes.fieldLabel}>Sound Alarms</Typography>
                    <Autocomplete
                      multiple
                      options={alarms}
                      getOptionLabel={(it) => it.name}
                      value={alarms.filter((it) =>
                        (attributes.soundAlarms?.split(',') || []).includes(it.key),
                      )}
                      onChange={(_, newValue) => {
                        setAttributes({
                          ...attributes,
                          soundAlarms: newValue.map((it) => it.key).join(','),
                        });
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          className={classes.inputField}
                          fullWidth
                          size="small"
                        />
                      )}
                      renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                          <Chip
                            key={option.key}
                            {...getTagProps({ index })}
                            className={classes.chip}
                            label={option.name}
                            deleteIcon={<CancelIcon />}
                          />
                        ))
                      }
                    />
                  </Box>
                </AccordionDetails>
              </Accordion>
            </>
          )}
          <Accordion elevation={0} className={classes.accordion}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography className={classes.accordionTitle}>Token</Typography>
            </AccordionSummary>
            <AccordionDetails className={settingsClasses.details}>
              <Box sx={{ mb: 1.5 }}>
                <Typography className={classes.fieldLabel}>Expiration</Typography>
                <TextField
                  fullWidth
                  className={classes.inputField}
                  type="date"
                  value={tokenExpiration}
                  onChange={(e) => {
                    setTokenExpiration(e.target.value);
                    setToken(null);
                  }}
                  size="small"
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <img
                            src="/icon/calendar.png"
                            alt="calendar"
                            style={{ width: '16px', height: '16px', opacity: 0.7 }}
                          />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>
              <Box>
                <FormControl fullWidth>
                  <OutlinedInput
                    className={classes.inputField}
                    multiline
                    rows={4}
                    readOnly
                    type="text"
                    placeholder=" "
                    value={token || ''}
                    endAdornment={
                      <InputAdornment position="end">
                        <div className={classes.verticalActions}>
                          <IconButton size="small" onClick={generateToken} disabled={!!token}>
                            <img
                              src="/icon/sync.png"
                              alt="sync"
                              style={{
                                width: '16px',
                                height: '16px',
                                filter: token ? 'grayscale(1)' : 'none',
                              }}
                            />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => navigator.clipboard.writeText(token)}
                            disabled={!token}
                          >
                            <img
                              src="/icon/copy.png"
                              alt="copy"
                              style={{
                                width: '16px',
                                height: '16px',
                                filter: !token ? 'grayscale(1)' : 'none',
                              }}
                            />
                          </IconButton>
                        </div>
                      </InputAdornment>
                    }
                  />
                </FormControl>
              </Box>
            </AccordionDetails>
          </Accordion>
          {!readonly && (
            <>
              <Accordion elevation={0} className={classes.accordion} sx={{ borderBottom: 'none' }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography className={classes.accordionTitle}>{t('sharedInfoTitle')}</Typography>
                </AccordionSummary>
                <AccordionDetails className={settingsClasses.details}>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography className={classes.fieldLabel} sx={{ fontWeight: 400 }}>
                      {t('settingsAppVersion')}
                    </Typography>
                    <TextField
                      fullWidth
                      className={classes.inputField}
                      value={versionApp}
                      size="small"
                      disabled
                    />
                  </Box>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography className={classes.fieldLabel} sx={{ fontWeight: 400 }}>
                      {t('settingsServerVersion')}
                    </Typography>
                    <TextField
                      fullWidth
                      className={classes.inputField}
                      value={versionServer || '-'}
                      size="small"
                      disabled
                    />
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography className={classes.fieldLabel} sx={{ fontWeight: 400 }}>
                      {t('settingsConnection')}
                    </Typography>
                    <TextField
                      fullWidth
                      className={classes.inputField}
                      value={socket ? t('deviceStatusOnline') : t('deviceStatusOffline')}
                      size="small"
                      disabled
                    />
                  </Box>
                  <Button
                    className={`${classes.infoButton} ${classes.emulatorButton}`}
                    variant="outlined"
                    onClick={() => navigate('/emulator')}
                  >
                    {t('sharedEmulator')}
                  </Button>
                  {admin && (
                    <Button
                      className={`${classes.infoButton} ${classes.rebootButton}`}
                      variant="outlined"
                      onClick={handleReboot}
                    >
                      {t('serverReboot')}
                    </Button>
                  )}
                </AccordionDetails>
              </Accordion>

              <Box className={classes.buttonsRow}>
                <Button
                  type="button"
                  className={classes.cancelButton}
                  variant="outlined"
                  onClick={() => navigate(-1)}
                >
                  {t('sharedCancel')}
                </Button>
                <Button
                  type="button"
                  className={classes.saveButton}
                  variant="contained"
                  onClick={handleSave}
                >
                  {t('sharedSave')}
                </Button>
              </Box>
            </>
          )}
        </Box>
      </Container>
    </PageLayout>
  );
};

export default PreferencesPage;
