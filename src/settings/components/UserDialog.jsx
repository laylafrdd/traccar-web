import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  TextField,
  IconButton,
  Box,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  FormGroup,
  InputAdornment,
  OutlinedInput,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import CachedIcon from '@mui/icons-material/Cached';
import { useTranslation } from '../../common/components/LocalizationProvider';
import { useCatch, useAsyncTask } from '../../reactHelper';
import fetchOrThrow from '../../common/util/fetchOrThrow';
import EditAttributesAccordion from './EditAttributesAccordion';
import useUserAttributes from '../../common/attributes/useUserAttributes';
import { sessionActions } from '../../store';
import SelectField from '../../common/components/SelectField';
import useCommonUserAttributes from '../../common/attributes/useCommonUserAttributes';
import { useAdministrator, useRestriction, useManager } from '../../common/util/permissions';
import useMapStyles from '../../map/core/useMapStyles';
import { map } from '../../map/core/MapView';

const UserDialog = ({ open, userId, onClose, onSaved }) => {
  const t = useTranslation();
  const dispatch = useDispatch();
  const [item, setItem] = useState(null);

  const admin = useAdministrator();
  const manager = useManager();
  const fixedEmail = useRestriction('fixedEmail');

  const currentUser = useSelector((state) => state.session.user);
  const server = useSelector((state) => state.session.server);
  const totpEnable = server.attributes.totpEnable;
  const totpForce = server.attributes.totpForce;
  const openIdForced = server.openIdForce;

  const mapStyles = useMapStyles();
  const commonUserAttributes = useCommonUserAttributes(t);
  const userAttributes = useUserAttributes(t);

  useAsyncTask(async () => {
    if (open) {
      if (userId) {
        const response = await fetchOrThrow(`/api/users/${userId}`);
        setItem(await response.json());
      } else {
        setItem(admin ? { deviceLimit: -1, attributes: {} } : { attributes: {} });
      }
    }
  }, [open, userId, admin]);

  const handleSave = useCatch(async () => {
    const url = userId ? `/api/users/${userId}` : '/api/users';
    const method = userId ? 'PUT' : 'POST';
    const response = await fetchOrThrow(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    const result = await response.json();
    if (result.id === currentUser.id) {
      dispatch(sessionActions.updateUser(result));
    }
    if (onSaved) {
      onSaved(result);
    }
  });

  const handleGenerateTotp = useCatch(async () => {
    const response = await fetchOrThrow('/api/users/totp', { method: 'POST' });
    setItem({ ...item, totpKey: await response.text() });
  });

  const validate = () =>
    item &&
    item.name &&
    item.email &&
    (userId || item.password) &&
    (admin || !totpForce || item.totpKey);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: {
          borderRadius: '24px',
          backgroundImage: 'none',
          overflow: 'hidden',
          boxShadow: (theme) =>
            theme.palette.mode === 'dark'
              ? '0 20px 50px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05)'
              : '0 20px 50px rgba(16, 68, 55, 0.12), 0 0 0 1px rgba(0,0,0,0.02)',
          backdropFilter: 'blur(20px)',
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark' ? 'rgba(26, 29, 28, 0.95)' : 'rgba(255, 255, 255, 0.98)',
        },
      }}
      TransitionProps={{ timeout: 400 }}
    >
      {/* Premium Header */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
          position: 'relative',
          overflow: 'hidden',
          pt: 4,
          pb: 3,
          px: 4,
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: -50,
            right: -50,
            width: 150,
            height: 150,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.05)',
            pointerEvents: 'none',
          }}
        />

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '14px',
                backgroundColor: 'rgba(255,255,255,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            >
              <PersonIcon sx={{ color: '#fff', fontSize: 24 }} />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, fontSize: '1.25rem', fontFamily: 'Poppins', color: '#fff' }}
              >
                {userId ? t('sharedEdit') : t('sharedAdd')} {t('settingsUser')}
              </Typography>
              <Typography
                sx={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontFamily: 'Poppins' }}
              >
                {userId
                  ? 'Modify access details and user settings'
                  : 'Define new system user with specific permissions'}
              </Typography>
            </Box>
          </Box>
          <IconButton
            onClick={onClose}
            sx={{
              color: '#fff',
              backgroundColor: 'rgba(255,255,255,0.1)',
              '&:hover': { backgroundColor: 'rgba(255,255,255,0.2)', transform: 'rotate(90deg)' },
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      <DialogContent sx={{ p: 4, pb: 2 }}>
        {item && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Required Section */}
            <Box
              sx={{
                p: 3,
                borderRadius: '20px',
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#fcfdfc',
                border: '1px solid',
                borderColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f0f2f1',
              }}
            >
              <Typography
                component="div"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  fontFamily: 'Poppins',
                  color: '#129661',
                  letterSpacing: '0.1em',
                  mb: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <Box sx={{ width: 4, height: 12, borderRadius: 1, backgroundColor: '#129661' }} />
                {t('sharedRequired').toUpperCase()}
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 2.5,
                }}
              >
                <TextField
                  fullWidth
                  label={t('sharedName')}
                  value={item.name || ''}
                  onChange={(e) => setItem({ ...item, name: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': { borderRadius: '14px', fontFamily: 'Poppins' },
                  }}
                />
                <TextField
                  fullWidth
                  label={t('userEmail')}
                  value={item.email || ''}
                  onChange={(e) => setItem({ ...item, email: e.target.value })}
                  disabled={fixedEmail && item.id === currentUser.id}
                  sx={{
                    '& .MuiOutlinedInput-root': { borderRadius: '14px', fontFamily: 'Poppins' },
                  }}
                />
                {!openIdForced && (
                  <TextField
                    fullWidth
                    type="password"
                    label={t('userPassword')}
                    onChange={(e) => setItem({ ...item, password: e.target.value })}
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: '14px', fontFamily: 'Poppins' },
                    }}
                  />
                )}
                {totpEnable && (
                  <FormControl fullWidth>
                    <InputLabel>{t('loginTotpKey')}</InputLabel>
                    <OutlinedInput
                      readOnly
                      label={t('loginTotpKey')}
                      value={item.totpKey || ''}
                      sx={{ borderRadius: '14px', fontFamily: 'Poppins' }}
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
              </Box>
            </Box>

            {/* Preferences Accordion */}
            <Accordion
              sx={{
                borderRadius: '20px !important',
                border: '1px solid rgba(0,0,0,0.05)',
                backgroundColor: 'transparent',
              }}
              elevation={0}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography sx={{ fontWeight: 600, fontFamily: 'Poppins', fontSize: '0.9rem' }}>
                  {t('sharedPreferences')}
                </Typography>
              </AccordionSummary>
              <AccordionDetails
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: 2,
                }}
              >
                <TextField
                  label={t('sharedPhone')}
                  value={item.phone || ''}
                  onChange={(e) => setItem({ ...item, phone: e.target.value })}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                />
                <FormControl fullWidth>
                  <InputLabel>{t('mapDefault')}</InputLabel>
                  <Select
                    label={t('mapDefault')}
                    value={item.map || 'locationIqStreets'}
                    onChange={(e) => setItem({ ...item, map: e.target.value })}
                    sx={{ borderRadius: '12px' }}
                  >
                    {mapStyles
                      .filter((style) => style.available)
                      .map((style) => (
                        <MenuItem key={style.id} value={style.id}>
                          {style.title}
                        </MenuItem>
                      ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>{t('settingsCoordinateFormat')}</InputLabel>
                  <Select
                    label={t('settingsCoordinateFormat')}
                    value={item.coordinateFormat || 'dd'}
                    onChange={(e) => setItem({ ...item, coordinateFormat: e.target.value })}
                    sx={{ borderRadius: '12px' }}
                  >
                    <MenuItem value="dd">{t('sharedDecimalDegrees')}</MenuItem>
                    <MenuItem value="ddm">{t('sharedDegreesDecimalMinutes')}</MenuItem>
                    <MenuItem value="dms">{t('sharedDegreesMinutesSeconds')}</MenuItem>
                  </Select>
                </FormControl>
                <SelectField
                  value={item.attributes?.speedUnit || 'kn'}
                  onChange={(e) =>
                    setItem({
                      ...item,
                      attributes: { ...item.attributes, speedUnit: e.target.value },
                    })
                  }
                  label={t('settingsSpeedUnit')}
                  data={[
                    { id: 'kn', name: t('sharedKn') },
                    { id: 'kmh', name: t('sharedKmh') },
                    { id: 'mph', name: t('sharedMph') },
                  ]}
                />
                <SelectField
                  value={item.attributes?.distanceUnit || 'km'}
                  onChange={(e) =>
                    setItem({
                      ...item,
                      attributes: { ...item.attributes, distanceUnit: e.target.value },
                    })
                  }
                  label={t('settingsDistanceUnit')}
                  data={[
                    { id: 'km', name: t('sharedKm') },
                    { id: 'mi', name: t('sharedMi') },
                    { id: 'nmi', name: t('sharedNmi') },
                  ]}
                />
                <SelectField
                  value={item.attributes?.altitudeUnit || 'm'}
                  onChange={(e) =>
                    setItem({
                      ...item,
                      attributes: { ...item.attributes, altitudeUnit: e.target.value },
                    })
                  }
                  label={t('settingsAltitudeUnit')}
                  data={[
                    { id: 'm', name: t('sharedMeters') },
                    { id: 'ft', name: t('sharedFeet') },
                  ]}
                />
                <SelectField
                  value={item.attributes?.volumeUnit || 'ltr'}
                  onChange={(e) =>
                    setItem({
                      ...item,
                      attributes: { ...item.attributes, volumeUnit: e.target.value },
                    })
                  }
                  label={t('settingsVolumeUnit')}
                  data={[
                    { id: 'ltr', name: t('sharedLiter') },
                    { id: 'usGal', name: t('sharedUsGallon') },
                    { id: 'impGal', name: t('sharedImpGallon') },
                  ]}
                />
                <SelectField
                  value={item.attributes?.timezone}
                  onChange={(e) =>
                    setItem({
                      ...item,
                      attributes: { ...item.attributes, timezone: e.target.value },
                    })
                  }
                  endpoint="/api/server/timezones"
                  keyGetter={(it) => it}
                  titleGetter={(it) => it}
                  label={t('sharedTimezone')}
                />
              </AccordionDetails>
            </Accordion>

            {/* Location Details */}
            <Accordion
              sx={{
                borderRadius: '20px !important',
                border: '1px solid rgba(0,0,0,0.05)',
                backgroundColor: 'transparent',
              }}
              elevation={0}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography sx={{ fontWeight: 600, fontFamily: 'Poppins', fontSize: '0.9rem' }}>
                  {t('sharedLocation')}
                </Typography>
              </AccordionSummary>
              <AccordionDetails
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: 2,
                }}
              >
                <TextField
                  type="number"
                  label={t('positionLatitude')}
                  value={item.latitude || 0}
                  onChange={(e) => setItem({ ...item, latitude: Number(e.target.value) })}
                />
                <TextField
                  type="number"
                  label={t('positionLongitude')}
                  value={item.longitude || 0}
                  onChange={(e) => setItem({ ...item, longitude: Number(e.target.value) })}
                />
                <TextField
                  type="number"
                  label={t('serverZoom')}
                  value={item.zoom || 0}
                  onChange={(e) => setItem({ ...item, zoom: Number(e.target.value) })}
                />
                <Button
                  variant="outlined"
                  onClick={() => {
                    const { lng, lat } = map.getCenter();
                    setItem({
                      ...item,
                      latitude: Number(lat.toFixed(6)),
                      longitude: Number(lng.toFixed(6)),
                      zoom: Number(map.getZoom().toFixed(1)),
                    });
                  }}
                  sx={{ borderRadius: '12px' }}
                >
                  {t('mapCurrentLocation')}
                </Button>
              </AccordionDetails>
            </Accordion>

            {/* Permissions Accordion */}
            <Accordion
              sx={{
                borderRadius: '20px !important',
                border: '1px solid rgba(0,0,0,0.05)',
                backgroundColor: 'transparent',
              }}
              elevation={0}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography sx={{ fontWeight: 600, fontFamily: 'Poppins', fontSize: '0.9rem' }}>
                  {t('sharedPermissions')}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 2,
                    mb: 3,
                  }}
                >
                  <TextField
                    label={t('userExpirationTime')}
                    type="date"
                    value={item.expirationTime ? item.expirationTime.split('T')[0] : '2099-01-01'}
                    onChange={(e) =>
                      setItem({
                        ...item,
                        expirationTime: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : null,
                      })
                    }
                    disabled={!manager}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                  <TextField
                    type="number"
                    label={t('userDeviceLimit')}
                    value={item.deviceLimit || 0}
                    onChange={(e) => setItem({ ...item, deviceLimit: Number(e.target.value) })}
                    disabled={!admin}
                  />
                  <TextField
                    type="number"
                    label={t('userUserLimit')}
                    value={item.userLimit || 0}
                    onChange={(e) => setItem({ ...item, userLimit: Number(e.target.value) })}
                    disabled={!admin}
                  />
                </Box>
                <Divider sx={{ mb: 2, opacity: 0.5 }} />
                <FormGroup
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: 1,
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={item.disabled || false}
                        onChange={(e) => setItem({ ...item, disabled: e.target.checked })}
                      />
                    }
                    label={t('sharedDisabled')}
                    disabled={!manager}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={item.administrator || false}
                        onChange={(e) => setItem({ ...item, administrator: e.target.checked })}
                      />
                    }
                    label={t('userAdmin')}
                    disabled={!admin}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={item.readonly || false}
                        onChange={(e) => setItem({ ...item, readonly: e.target.checked })}
                      />
                    }
                    label={t('serverReadonly')}
                    disabled={!manager}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={item.limitCommands || false}
                        onChange={(e) => setItem({ ...item, limitCommands: e.target.checked })}
                      />
                    }
                    label={t('userLimitCommands')}
                    disabled={!manager}
                  />
                </FormGroup>
              </AccordionDetails>
            </Accordion>

            {/* Extra Attributes */}
            <EditAttributesAccordion
              attributes={item.attributes}
              setAttributes={(attributes) => setItem({ ...item, attributes })}
              definitions={{ ...commonUserAttributes, ...userAttributes }}
            />
          </Box>
        )}
      </DialogContent>

      <Divider sx={{ opacity: 0.1 }} />

      <DialogActions sx={{ p: 4, gap: 1.5 }}>
        <Button
          onClick={onClose}
          sx={{
            borderRadius: '12px',
            px: 3,
            py: 1.2,
            textTransform: 'none',
            fontWeight: 600,
            fontFamily: 'Poppins',
            color: (theme) => theme.palette.text.secondary,
          }}
        >
          {t('sharedCancel')}
        </Button>
        <Button
          variant="contained"
          disabled={!validate()}
          onClick={handleSave}
          sx={{
            borderRadius: '12px',
            px: 4,
            py: 1.2,
            textTransform: 'none',
            fontWeight: 600,
            fontFamily: 'Poppins',
            background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
            boxShadow: '0 8px 20px rgba(18, 150, 97, 0.25)',
            '&:hover': {
              background: 'linear-gradient(90deg, #0c3d37 0%, #0f7a4e 100%)',
              transform: 'translateY(-1px)',
              boxShadow: '0 10px 25px rgba(18, 150, 97, 0.35)',
            },
            '&.Mui-disabled': { background: '#ccc', boxShadow: 'none' },
          }}
        >
          {t('sharedSave')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UserDialog;
