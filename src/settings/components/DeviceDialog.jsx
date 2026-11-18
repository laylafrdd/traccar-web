import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  FormControlLabel,
  Checkbox,
  TextField,
  IconButton,
  Box,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AddIcon from '@mui/icons-material/Add';
import SelectField from '../../common/components/SelectField';
import deviceCategories from '../../common/util/deviceCategories';
import { useTranslation } from '../../common/components/LocalizationProvider';
import useDeviceAttributes from '../../common/attributes/useDeviceAttributes';
import { useAdministrator } from '../../common/util/permissions';
import useCommonDeviceAttributes from '../../common/attributes/useCommonDeviceAttributes';
import { useCatch, useAsyncTask } from '../../reactHelper';
import QrCodeDialog from '../../common/components/QrCodeDialog';
import EditAttributesAccordion from './EditAttributesAccordion';
import fetchOrThrow from '../../common/util/fetchOrThrow';

const DeviceDialog = ({ open, deviceId, onClose, onSaved }) => {
  const t = useTranslation();
  const admin = useAdministrator();

  const commonDeviceAttributes = useCommonDeviceAttributes(t);
  const deviceAttributes = useDeviceAttributes(t);

  const [item, setItem] = useState(null);
  const [showQr, setShowQr] = useState(false);

  // Load device data jika edit (ada deviceId), atau inisialisasi kosong jika add baru
  useAsyncTask(async () => {
    if (open) {
      if (deviceId) {
        const response = await fetchOrThrow(`/api/devices/${deviceId}`);
        setItem(await response.json());
      } else {
        setItem({});
      }
    }
  }, [open, deviceId]);

  // Reset state saat dialog ditutup
  useEffect(() => {
    if (!open) {
      setItem(null);
      setShowQr(false);
    }
  }, [open]);

  const validate = () => item && item.name && item.uniqueId;

  const handleSave = useCatch(async () => {
    let url = '/api/devices';
    if (deviceId) {
      url += `/${deviceId}`;
    }

    const response = await fetchOrThrow(url, {
      method: !deviceId ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });

    if (onSaved) {
      onSaved(await response.json());
    }
    onClose();
  });

  const isEdit = Boolean(deviceId);

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="sm"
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
              theme.palette.mode === 'dark'
                ? 'rgba(26, 29, 28, 0.95)'
                : 'rgba(255, 255, 255, 0.98)',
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
          {/* Decorative Circle */}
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
                <AddIcon sx={{ color: '#fff', fontSize: 28 }} />
              </Box>
              <Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    fontSize: '1.25rem',
                    fontFamily: 'Poppins',
                    color: '#fff',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {isEdit ? t('sharedEdit') : 'Add New GPS'}
                </Typography>
                <Typography
                  sx={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontFamily: 'Poppins' }}
                >
                  {isEdit
                    ? 'Update your device configuration'
                    : 'Configure and register your new tracking device'}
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

        {/* Content with Gradient Background */}
        <DialogContent sx={{ p: 4, pb: 2 }}>
          {item && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {/* Required Section */}
              <Box>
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
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, px: 0.5 }}>
                  <TextField
                    fullWidth
                    label={t('sharedName')}
                    value={item.name || ''}
                    onChange={(event) => setItem({ ...item, name: event.target.value })}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '16px',
                        fontFamily: 'Poppins',
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark'
                            ? 'rgba(255,255,255,0.03)'
                            : 'rgba(0,0,0,0.02)',
                        transition: 'all 0.2s',
                        '&:hover': {
                          backgroundColor: (theme) =>
                            theme.palette.mode === 'dark'
                              ? 'rgba(255,255,255,0.05)'
                              : 'rgba(0,0,0,0.03)',
                        },
                        '&.Mui-focused fieldset': { borderColor: '#129661', borderWidth: '2px' },
                      },
                      '& .MuiInputLabel-root': { fontFamily: 'Poppins' },
                    }}
                  />
                  <TextField
                    fullWidth
                    label={t('deviceIdentifier')}
                    value={item.uniqueId || ''}
                    onChange={(event) => setItem({ ...item, uniqueId: event.target.value })}
                    helperText={t('deviceIdentifierHelp')}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '16px',
                        fontFamily: 'Poppins',
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark'
                            ? 'rgba(255,255,255,0.03)'
                            : 'rgba(0,0,0,0.02)',
                        transition: 'all 0.2s',
                        '&:hover': {
                          backgroundColor: (theme) =>
                            theme.palette.mode === 'dark'
                              ? 'rgba(255,255,255,0.05)'
                              : 'rgba(0,0,0,0.03)',
                        },
                        '&.Mui-focused fieldset': { borderColor: '#129661', borderWidth: '2px' },
                      },
                      '& .MuiInputLabel-root': { fontFamily: 'Poppins' },
                      '& .MuiFormHelperText-root': { fontFamily: 'Poppins', ml: 1 },
                    }}
                  />
                </Box>
              </Box>

              {/* Options with Accordions (Refined) */}
              <Accordion
                elevation={0}
                sx={{
                  backgroundColor: (theme) =>
                    theme.palette.mode === 'dark'
                      ? 'rgba(255,255,255,0.03)'
                      : 'rgba(18, 150, 97, 0.03)',
                  borderRadius: '20px !important',
                  border: '1px solid',
                  borderColor: (theme) =>
                    theme.palette.mode === 'dark'
                      ? 'rgba(255,255,255,0.05)'
                      : 'rgba(18, 150, 97, 0.1)',
                  '&:before': { display: 'none' },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon sx={{ color: '#129661' }} />}
                  sx={{ px: 3 }}
                >
                  <Typography
                    sx={{
                      fontWeight: 600,
                      fontFamily: 'Poppins',
                      fontSize: '0.9rem',
                      color: '#129661',
                    }}
                  >
                    {t('sharedExtra')} - Optional Details
                  </Typography>
                </AccordionSummary>
                <AccordionDetails
                  sx={{ px: 3, pb: 4, display: 'flex', flexDirection: 'column', gap: 3 }}
                >
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <SelectField
                      label={t('groupParent')}
                      value={item.groupId}
                      onChange={(event) =>
                        setItem({ ...item, groupId: Number(event.target.value) })
                      }
                      endpoint="/api/groups"
                      fullWidth
                      sx={{
                        '& .MuiOutlinedInput-root': { borderRadius: '14px', fontFamily: 'Poppins' },
                      }}
                    />
                    <TextField
                      fullWidth
                      label={t('sharedPhone')}
                      value={item.phone || ''}
                      onChange={(event) => setItem({ ...item, phone: event.target.value })}
                      sx={{
                        '& .MuiOutlinedInput-root': { borderRadius: '14px', fontFamily: 'Poppins' },
                      }}
                    />
                    <TextField
                      fullWidth
                      label={t('deviceModel')}
                      value={item.model || ''}
                      onChange={(event) => setItem({ ...item, model: event.target.value })}
                      sx={{
                        '& .MuiOutlinedInput-root': { borderRadius: '14px', fontFamily: 'Poppins' },
                      }}
                    />
                    <TextField
                      fullWidth
                      label={t('deviceContact')}
                      value={item.contact || ''}
                      onChange={(event) => setItem({ ...item, contact: event.target.value })}
                      sx={{
                        '& .MuiOutlinedInput-root': { borderRadius: '14px', fontFamily: 'Poppins' },
                      }}
                    />
                    <SelectField
                      label={t('deviceCategory')}
                      value={item.category || 'default'}
                      onChange={(event) => setItem({ ...item, category: event.target.value })}
                      data={deviceCategories
                        .map((category) => ({
                          id: category,
                          name: t(`category${category.replace(/^\w/, (c) => c.toUpperCase())}`),
                        }))
                        .sort((a, b) => a.name.localeCompare(b.name))}
                      fullWidth
                      sx={{
                        '& .MuiOutlinedInput-root': { borderRadius: '14px', fontFamily: 'Poppins' },
                      }}
                    />
                    <SelectField
                      label={t('sharedCalendar')}
                      value={item.calendarId}
                      onChange={(event) =>
                        setItem({ ...item, calendarId: Number(event.target.value) })
                      }
                      endpoint="/api/calendars"
                      fullWidth
                      sx={{
                        '& .MuiOutlinedInput-root': { borderRadius: '14px', fontFamily: 'Poppins' },
                      }}
                    />
                    <TextField
                      fullWidth
                      label={t('userExpirationTime')}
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
                      disabled={!admin}
                      slotProps={{ inputLabel: { shrink: true, sx: { fontFamily: 'Poppins' } } }}
                      sx={{
                        '& .MuiOutlinedInput-root': { borderRadius: '14px', fontFamily: 'Poppins' },
                      }}
                    />
                  </Box>

                  <Box
                    sx={{
                      p: 2,
                      borderRadius: '16px',
                      backgroundColor: (theme) =>
                        theme.palette.mode === 'dark'
                          ? 'rgba(255,255,255,0.02)'
                          : 'rgba(0,0,0,0.01)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={item.disabled || false}
                          onChange={(event) => setItem({ ...item, disabled: event.target.checked })}
                          sx={{ color: '#129661', '&.Mui-checked': { color: '#129661' } }}
                        />
                      }
                      label={
                        <Typography
                          sx={{ fontFamily: 'Poppins', fontSize: '0.9rem', fontWeight: 500 }}
                        >
                          {t('sharedDisabled')}
                        </Typography>
                      }
                      disabled={!admin}
                    />
                    <Button
                      variant="text"
                      onClick={() => setShowQr(true)}
                      sx={{
                        textTransform: 'none',
                        fontFamily: 'Poppins',
                        fontWeight: 600,
                        color: '#129661',
                        borderRadius: '10px',
                        px: 2,
                        '&:hover': { backgroundColor: 'rgba(18, 150, 97, 0.08)' },
                      }}
                    >
                      {t('sharedQrCode')}
                    </Button>
                  </Box>
                </AccordionDetails>
              </Accordion>

              {/* Attributes Accordion (Refined) */}
              <EditAttributesAccordion
                attributes={item.attributes}
                setAttributes={(attributes) => setItem({ ...item, attributes })}
                definitions={{ ...commonDeviceAttributes, ...deviceAttributes }}
              />
            </Box>
          )}
        </DialogContent>

        {/* Footer with Floating Action (WOW Effect) */}
        <DialogActions sx={{ p: 4, pt: 2, backgroundColor: 'transparent' }}>
          <Button
            onClick={onClose}
            sx={{
              borderRadius: '16px',
              textTransform: 'none',
              fontFamily: 'Poppins',
              fontWeight: 500,
              px: 4,
              py: 1.5,
              color: '#666',
              '&:hover': {
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f5f5f5',
              },
            }}
          >
            {t('sharedCancel')}
          </Button>
          <Box sx={{ flexGrow: 1 }} />
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={!item || !validate()}
            sx={{
              background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
              '&:hover': {
                background: 'linear-gradient(90deg, #0c3d37 0%, #0f7a4e 100%)',
                transform: 'translateY(-1px)',
                boxShadow: '0 6px 20px rgba(18, 150, 97, 0.3)',
              },
              transition: 'all 0.2s ease',
              borderRadius: '12px',
              textTransform: 'none',
              fontFamily: 'Poppins',
              fontWeight: 600,
              px: 4,
              py: 1.2,
              boxShadow: '0 4px 12px rgba(18, 150, 97, 0.2)',
              '&.Mui-disabled': {
                background: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#eee',
                color: (theme) => (theme.palette.mode === 'dark' ? '#555' : '#aaa'),
                boxShadow: 'none',
              },
            }}
          >
            {t('sharedSave')}
          </Button>
        </DialogActions>
      </Dialog>

      <QrCodeDialog open={showQr} onClose={() => setShowQr(false)} />
    </>
  );
};

export default DeviceDialog;
