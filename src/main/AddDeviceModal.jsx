import { useState } from 'react';
import {
  Dialog,
  IconButton,
  Typography,
  Box,
  CircularProgress,
  Fade,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  FormControlLabel,
  Checkbox,
  Button,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlined';
import DevicesOtherIcon from '@mui/icons-material/DevicesOther';
import { makeStyles } from 'tss-react/mui';

import SelectField from '../common/components/SelectField';
import EditAttributesAccordion from '../settings/components/EditAttributesAccordion';
import QrCodeDialog from '../common/components/QrCodeDialog';
import deviceCategories from '../common/util/deviceCategories';
import { useTranslation } from '../common/components/LocalizationProvider';
import useDeviceAttributes from '../common/attributes/useDeviceAttributes';
import useCommonDeviceAttributes from '../common/attributes/useCommonDeviceAttributes';
import { useAdministrator } from '../common/util/permissions';
import { useCatch } from '../reactHelper';
import fetchOrThrow from '../common/util/fetchOrThrow';
import { useDispatch } from 'react-redux';
import { devicesActions } from '../store';

const useStyles = makeStyles()((theme) => ({
  dialogPaper: {
    borderRadius: '20px',
    overflow: 'hidden',
    maxWidth: '520px',
    width: '100%',
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    boxShadow:
      theme.palette.mode === 'dark'
        ? '0 24px 80px rgba(0,0,0,0.6)'
        : '0 24px 80px rgba(15, 79, 72, 0.18)',
    border: theme.palette.mode === 'dark' ? '1px solid rgba(255,255,255,0.08)' : 'none',
  },

  /* ── Header ── */
  dialogHeader: {
    background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
    padding: '18px 20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexShrink: 0,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  headerIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    background: 'rgba(255,255,255,0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(8px)',
  },
  headerTitle: {
    color: '#ffffff',
    fontWeight: 700,
    fontSize: '1rem',
    lineHeight: 1.2,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: '0.72rem',
    marginTop: '2px',
  },
  closeButton: {
    color: 'rgba(255,255,255,0.8)',
    '&:hover': {
      color: '#ffffff',
      background: 'rgba(255,255,255,0.15)',
    },
  },

  /* ── Scrollable body ── */
  dialogBody: {
    flex: 1,
    overflowY: 'auto',
    backgroundColor: theme.palette.mode === 'dark' ? '#1a1a1a' : '#f5f7f6',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    '&::-webkit-scrollbar': {
      width: '5px',
    },
    '&::-webkit-scrollbar-thumb': {
      background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(15,79,72,0.2)',
      borderRadius: '3px',
    },
  },

  /* ── Accordion styling ── */
  accordion: {
    borderRadius: '12px !important',
    border:
      theme.palette.mode === 'dark'
        ? '1px solid rgba(255,255,255,0.07)'
        : '1px solid rgba(15,79,72,0.1)',
    backgroundColor: theme.palette.background.paper,
    boxShadow: 'none !important',
    '&:before': { display: 'none' },
    '&.Mui-expanded': { margin: '0 !important' },
  },
  accordionSummary: {
    minHeight: '44px !important',
    '& .MuiAccordionSummary-content': {
      margin: '10px 0 !important',
    },
  },
  accordionTitle: {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#129661',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
  },
  accordionDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '8px 16px 16px',
  },

  /* ── Fields ── */
  field: {
    '& .MuiOutlinedInput-root': {
      borderRadius: '10px',
      backgroundColor:
        theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(15,79,72,0.03)',
      fontSize: '0.875rem',
      '& fieldset': {
        borderColor:
          theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(15,79,72,0.15)',
      },
      '&:hover fieldset': { borderColor: '#129661' },
      '&.Mui-focused fieldset': {
        borderColor: '#0F4F48',
        borderWidth: '2px',
      },
    },
    '& .MuiInputLabel-root': { fontSize: '0.875rem' },
    '& .MuiInputLabel-root.Mui-focused': { color: '#0F4F48' },
    '& .MuiFormHelperText-root': { fontSize: '0.7rem' },
  },

  /* ── QR Code button inside accordion ── */
  qrButton: {
    textTransform: 'none',
    borderRadius: '8px',
    borderColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(15,79,72,0.3)',
    color: '#129661',
    fontSize: '0.82rem',
    '&:hover': {
      borderColor: '#129661',
      background: 'rgba(18,150,97,0.06)',
    },
  },

  /* ── Footer ── */
  dialogFooter: {
    padding: '12px 16px',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    backgroundColor: theme.palette.background.paper,
    borderTop: `1px solid ${theme.palette.divider}`,
    flexShrink: 0,
  },
  cancelButton: {
    textTransform: 'none',
    borderRadius: '10px',
    padding: '7px 20px',
    fontWeight: 500,
    fontSize: '0.85rem',
    borderColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(15,79,72,0.3)',
    color: theme.palette.text.secondary,
    '&:hover': {
      borderColor: '#129661',
      color: '#129661',
      background: 'transparent',
    },
  },
  saveButton: {
    textTransform: 'none',
    borderRadius: '10px',
    padding: '7px 20px',
    fontWeight: 600,
    fontSize: '0.85rem',
    background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
    color: '#ffffff',
    boxShadow: '0 4px 14px rgba(18, 150, 97, 0.3)',
    '&:hover': {
      opacity: 0.9,
      boxShadow: '0 6px 18px rgba(18, 150, 97, 0.4)',
    },
    '&.Mui-disabled': {
      background: theme.palette.action.disabledBackground,
      color: theme.palette.action.disabled,
      boxShadow: 'none',
    },
  },
}));

const emptyItem = () => ({
  name: '',
  uniqueId: '',
  groupId: 0,
  phone: '',
  model: '',
  contact: '',
  category: 'default',
  calendarId: 0,
  expirationTime: null,
  disabled: false,
  attributes: {},
});

const AddDeviceModal = ({ open, onClose, onDeviceAdded }) => {
  const { classes } = useStyles();
  const t = useTranslation();
  const dispatch = useDispatch();
  const admin = useAdministrator();

  const commonDeviceAttributes = useCommonDeviceAttributes(t);
  const deviceAttributes = useDeviceAttributes(t);

  const [item, setItem] = useState(() => emptyItem());
  const [saving, setSaving] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const isValid = Boolean(item.name && item.uniqueId);

  const handleChange =
    (field, transform = (v) => v) =>
    (e) => {
      setItem((prev) => ({ ...prev, [field]: transform(e.target.value) }));
    };

  const handleExpirationChange = (e) => {
    if (e.target.value) {
      setItem((prev) => ({ ...prev, expirationTime: new Date(e.target.value).toISOString() }));
    }
  };

  const handleDisabledChange = (e) => {
    setItem((prev) => ({ ...prev, disabled: e.target.checked }));
  };

  const handleClose = () => {
    setItem(emptyItem());
    setShowQr(false);
    onClose();
  };

  const handleSave = useCatch(async () => {
    setSaving(true);
    try {
      const response = await fetchOrThrow('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      const saved = await response.json();
      dispatch(devicesActions.update([saved]));
      if (onDeviceAdded) onDeviceAdded(saved);
      handleClose();
    } finally {
      setSaving(false);
    }
  });

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        TransitionComponent={Fade}
        TransitionProps={{ timeout: 250 }}
        PaperProps={{ className: classes.dialogPaper }}
        maxWidth="sm"
        fullWidth
      >
        {/* ─── Header ─── */}
        <Box className={classes.dialogHeader}>
          <Box className={classes.headerLeft}>
            <Box className={classes.headerIcon}>
              <DevicesOtherIcon sx={{ color: '#fff', fontSize: '20px' }} />
            </Box>
            <Box>
              <Typography className={classes.headerTitle}>Add New Device</Typography>
              <Typography className={classes.headerSubtitle}>
                Register a new tracking device to your fleet
              </Typography>
            </Box>
          </Box>
          <IconButton className={classes.closeButton} onClick={handleClose} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* ─── Scrollable Body ─── */}
        <Box className={classes.dialogBody}>
          {/* ── Diperlukan / Required ── */}
          <Accordion defaultExpanded className={classes.accordion}>
            <AccordionSummary
              expandIcon={<ExpandMoreIcon sx={{ color: '#129661', fontSize: '18px' }} />}
              className={classes.accordionSummary}
            >
              <Typography className={classes.accordionTitle}>{t('sharedRequired')}</Typography>
            </AccordionSummary>
            <AccordionDetails className={classes.accordionDetails}>
              <TextField
                fullWidth
                label={t('sharedName')}
                value={item.name}
                onChange={handleChange('name')}
                className={classes.field}
              />
              <TextField
                fullWidth
                label={t('deviceIdentifier')}
                value={item.uniqueId}
                onChange={handleChange('uniqueId')}
                helperText={t('deviceIdentifierHelp')}
                className={classes.field}
              />
            </AccordionDetails>
          </Accordion>

          {/* ── Ekstra / Extra ── */}
          <Accordion className={classes.accordion}>
            <AccordionSummary
              expandIcon={<ExpandMoreIcon sx={{ color: '#129661', fontSize: '18px' }} />}
              className={classes.accordionSummary}
            >
              <Typography className={classes.accordionTitle}>{t('sharedExtra')}</Typography>
            </AccordionSummary>
            <AccordionDetails className={classes.accordionDetails}>
              <SelectField
                fullWidth
                value={item.groupId}
                onChange={handleChange('groupId', Number)}
                endpoint="/api/groups"
                label={t('groupParent')}
                className={classes.field}
              />
              <TextField
                fullWidth
                label={t('sharedPhone')}
                value={item.phone}
                onChange={handleChange('phone')}
                className={classes.field}
              />
              <TextField
                fullWidth
                label={t('deviceModel')}
                value={item.model}
                onChange={handleChange('model')}
                className={classes.field}
              />
              <TextField
                fullWidth
                label={t('deviceContact')}
                value={item.contact}
                onChange={handleChange('contact')}
                className={classes.field}
              />
              <SelectField
                fullWidth
                value={item.category || 'default'}
                onChange={handleChange('category')}
                data={deviceCategories
                  .map((category) => ({
                    id: category,
                    name: t(`category${category.replace(/^\w/, (c) => c.toUpperCase())}`),
                  }))
                  .sort((a, b) => a.name.localeCompare(b.name))}
                label={t('deviceCategory')}
                className={classes.field}
              />
              <SelectField
                fullWidth
                value={item.calendarId}
                onChange={handleChange('calendarId', Number)}
                endpoint="/api/calendars"
                label={t('sharedCalendar')}
                className={classes.field}
              />
              <TextField
                fullWidth
                label={t('userExpirationTime')}
                type="date"
                value={item.expirationTime ? item.expirationTime.split('T')[0] : '2099-01-01'}
                onChange={handleExpirationChange}
                disabled={!admin}
                className={classes.field}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={Boolean(item.disabled)}
                    onChange={handleDisabledChange}
                    sx={{
                      color: '#129661',
                      '&.Mui-checked': { color: '#0F4F48' },
                    }}
                  />
                }
                label={<Typography sx={{ fontSize: '0.875rem' }}>{t('sharedDisabled')}</Typography>}
                disabled={!admin}
              />
              <Button
                variant="outlined"
                fullWidth
                className={classes.qrButton}
                onClick={() => setShowQr(true)}
              >
                {t('sharedQrCode')}
              </Button>
            </AccordionDetails>
          </Accordion>

          {/* ── Semua Atribut / All Attributes ── */}
          <Box
            sx={(theme) => ({
              /* Accordion container */
              '& .MuiAccordion-root': {
                borderRadius: '12px !important',
                border:
                  theme.palette.mode === 'dark'
                    ? '1px solid rgba(255,255,255,0.07)'
                    : '1px solid rgba(15,79,72,0.1)',
                backgroundColor: theme.palette.background.paper,
                boxShadow: 'none !important',
                '&:before': { display: 'none' },
                '&.Mui-expanded': { margin: '0 !important' },
              },
              /* Summary bar */
              '& .MuiAccordionSummary-root': {
                minHeight: '44px !important',
                '& .MuiAccordionSummary-content': {
                  margin: '10px 0 !important',
                },
              },
              /* Expand icon */
              '& .MuiAccordionSummary-expandIconWrapper .MuiSvgIcon-root': {
                color: '#129661',
                fontSize: '18px',
              },
              /* Title label */
              '& .MuiAccordionSummary-content .MuiTypography-root': {
                fontSize: '0.78rem',
                fontWeight: 700,
                color: '#129661',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              },
              /* Details area */
              '& .MuiAccordionDetails-root': {
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                padding: '8px 16px 16px',
              },
              /* OutlinedInput fields */
              '& .MuiOutlinedInput-root': {
                borderRadius: '10px',
                backgroundColor:
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(15,79,72,0.03)',
                fontSize: '0.875rem',
                '& fieldset': {
                  borderColor:
                    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(15,79,72,0.15)',
                },
                '&:hover fieldset': { borderColor: '#129661' },
                '&.Mui-focused fieldset': {
                  borderColor: '#0F4F48',
                  borderWidth: '2px',
                },
              },
              /* Label focused */
              '& .MuiInputLabel-root.Mui-focused': { color: '#0F4F48' },
              /* Adornment delete icon */
              '& .MuiInputAdornment-root .MuiIconButton-root': {
                color:
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.35)' : 'rgba(15,79,72,0.35)',
                '&:hover': { color: '#d32f2f' },
              },
              /* Boolean row delete icon */
              '& .MuiGrid-root .MuiIconButton-sizeSmall': {
                color:
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.35)' : 'rgba(15,79,72,0.35)',
                '&:hover': { color: '#d32f2f' },
              },
              /* Checkbox */
              '& .MuiCheckbox-root': {
                color: '#129661',
                '&.Mui-checked': { color: '#0F4F48' },
              },
              /* + Tambah / Add button */
              '& .MuiAccordionDetails-root > .MuiButton-outlined': {
                textTransform: 'none',
                borderRadius: '8px',
                borderColor:
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(15,79,72,0.3)',
                color: '#129661',
                fontSize: '0.82rem',
                '&:hover': {
                  borderColor: '#129661',
                  background: 'rgba(18,150,97,0.06)',
                },
              },
            })}
          >
            <EditAttributesAccordion
              attributes={item.attributes}
              setAttributes={(attributes) => setItem({ ...item, attributes })}
              definitions={{ ...commonDeviceAttributes, ...deviceAttributes }}
            />
          </Box>
        </Box>

        {/* ─── Footer ─── */}
        <Box className={classes.dialogFooter}>
          <Button variant="outlined" className={classes.cancelButton} onClick={handleClose}>
            {t('sharedCancel')}
          </Button>
          <Button
            variant="contained"
            className={classes.saveButton}
            onClick={handleSave}
            disabled={!isValid || saving}
            startIcon={
              saving ? (
                <CircularProgress size={15} sx={{ color: 'rgba(255,255,255,0.7)' }} />
              ) : (
                <AddCircleOutlineIcon sx={{ fontSize: '17px' }} />
              )
            }
          >
            {saving ? 'Saving...' : t('sharedSave')}
          </Button>
        </Box>
      </Dialog>

      {/* QR Code dialog (renders outside the main dialog to avoid z-index issues) */}
      <QrCodeDialog open={showQr} onClose={() => setShowQr(false)} />
    </>
  );
};

export default AddDeviceModal;
