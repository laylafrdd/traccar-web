import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControlLabel,
  Checkbox,
  FormGroup,
  Typography,
  Box,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SettingsIcon from '@mui/icons-material/Settings';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import LabelImportantIcon from '@mui/icons-material/LabelImportant';
import { makeStyles } from 'tss-react/mui';
import { useTranslation, useTranslationKeys } from '../../common/components/LocalizationProvider';
import { prefixString, unprefixString } from '../../common/util/stringUtils';
import SelectField from '../../common/components/SelectField';
import { useCatch } from '../../reactHelper';
import fetchOrThrow from '../../common/util/fetchOrThrow';

const useStyles = makeStyles()((theme) => ({
  dialog: {
    '& .MuiDialog-paper': {
      borderRadius: '32px',
      overflow: 'hidden',
      boxShadow: '0 30px 60px -12px rgba(0, 0, 0, 0.25)',
      backgroundColor: 'rgba(255, 255, 255, 0.98)',
      backdropFilter: 'blur(20px)',
      maxWidth: '550px',
      width: '100%',
    },
  },
  header: {
    background: 'linear-gradient(135deg, #0a4d3c 0%, #129661 100%)',
    padding: theme.spacing(4),
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(2.5),
    position: 'relative',
    boxShadow: '0 10px 30px rgba(18, 150, 97, 0.15)',
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: '18px',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    boxShadow: '0 8px 16px rgba(0, 0, 0, 0.1)',
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    color: '#fff',
    fontWeight: 800,
    fontSize: '1.5rem',
    fontFamily: "'Poppins', sans-serif",
    lineHeight: 1.1,
    letterSpacing: '-0.01em',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: '0.85rem',
    fontFamily: "'Poppins', sans-serif",
    marginTop: theme.spacing(0.5),
    fontWeight: 500,
  },
  closeButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    color: '#fff',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    '&:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.25)',
      transform: 'rotate(90deg)',
    },
    padding: '6px',
  },
  content: {
    padding: theme.spacing(4),
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(3),
  },
  sectionLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.5),
    marginBottom: theme.spacing(1),
  },
  sectionIndicator: {
    width: 5,
    height: 22,
    borderRadius: 3,
    backgroundColor: '#129661',
    boxShadow: '0 0 10px rgba(18, 150, 97, 0.3)',
  },
  sectionTitle: {
    textTransform: 'uppercase',
    fontWeight: 900,
    fontSize: '0.9rem',
    color: '#104437',
    letterSpacing: '0.1em',
    fontFamily: "'Poppins', sans-serif",
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(0.5),
  },
  fieldLabel: {
    fontSize: '0.85rem',
    fontWeight: 700,
    color: '#555',
    marginLeft: theme.spacing(1),
    fontFamily: "'Poppins', sans-serif",
  },
  inputField: {
    '& .MuiOutlinedInput-root': {
      borderRadius: '20px',
      backgroundColor: '#F8FBFA',
      transition: 'all 0.3s ease',
      fontSize: '0.95rem',
      fontWeight: 500,
      fontFamily: "'Poppins', sans-serif",
      '& fieldset': {
        borderColor: '#E6EBEB',
        borderWidth: '1.5px',
      },
      '&:hover fieldset': {
        borderColor: '#129661',
      },
      '&.Mui-focused': {
        backgroundColor: '#fff',
        boxShadow: '0 0 0 4px rgba(18, 150, 97, 0.1)',
      },
      '&.Mui-focused fieldset': {
        borderColor: '#129661',
        borderWidth: '2px',
      },
    },
  },
  accordion: {
    border: '1.5px solid #F0F4F4',
    borderRadius: '20px !important',
    boxShadow: 'none',
    transition: 'all 0.3s ease',
    '&::before': { display: 'none' },
    '&.Mui-expanded': {
      borderColor: '#129661',
      backgroundColor: '#F8FBFA',
      boxShadow: '0 10px 30px rgba(18, 150, 97, 0.05)',
      '& .MuiAccordionSummary-root': {
        borderBottom: '1px solid #E6EBEB',
      },
    },
  },
  accordionSummary: {
    padding: theme.spacing(0.5, 3),
    '& .MuiTypography-root': {
      fontWeight: 700,
      fontFamily: "'Poppins', sans-serif",
      color: '#129661',
      fontSize: '0.95rem',
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1.5),
    },
  },
  actions: {
    padding: theme.spacing(2, 4, 4, 4),
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing(2),
  },
  cancelButton: {
    color: '#777',
    fontWeight: 800,
    textTransform: 'none',
    fontSize: '0.95rem',
    fontFamily: "'Poppins', sans-serif",
    padding: '12px 32px',
    borderRadius: '16px',
    '&:hover': {
      backgroundColor: 'rgba(0,0,0,0.05)',
      color: '#333',
    },
  },
  primaryActions: {
    display: 'flex',
    gap: theme.spacing(1.5),
  },
  testButton: {
    borderColor: '#129661',
    color: '#129661',
    textTransform: 'none',
    borderRadius: '16px',
    padding: '10px 24px',
    fontWeight: 700,
    fontFamily: "'Poppins', sans-serif",
    fontSize: '0.9rem',
    borderWidth: '2px',
    '&:hover': {
      backgroundColor: 'rgba(18, 150, 97, 0.05)',
      borderColor: '#104437',
      borderWidth: '2px',
    },
  },
  saveButton: {
    background: 'linear-gradient(135deg, #104437 0%, #129661 100%)',
    color: '#fff !important',
    fontWeight: 800,
    textTransform: 'none',
    padding: '12px 48px',
    borderRadius: '16px',
    fontSize: '1rem',
    fontFamily: "'Poppins', sans-serif",
    boxShadow: '0 10px 25px rgba(18, 150, 97, 0.35)',
    transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    '&:hover': {
      background: 'linear-gradient(135deg, #0b3027 0%, #108556 100%)',
      boxShadow: '0 15px 35px rgba(18, 150, 97, 0.45)',
      transform: 'translateY(-2px)',
    },
    '&:disabled': {
      background: '#eee',
      color: '#aaa !important',
      boxShadow: 'none',
    },
  },
  checkbox: {
    color: '#129661',
    '&.Mui-checked': {
      color: '#129661',
    },
  },
  checkboxLabel: {
    fontFamily: "'Poppins', sans-serif",
    fontWeight: 700,
    fontSize: '0.95rem',
    color: '#333',
  },
}));

const NotificationDialog = ({ open, itemId, onClose, onSaved }) => {
  const { classes } = useStyles();
  const t = useTranslation();
  const [item, setItem] = useState({ always: true, notificators: '' });

  const alarms = useTranslationKeys((it) => it.startsWith('alarm')).map((it) => ({
    key: unprefixString('alarm', it),
    name: t(it),
  }));

  useEffect(() => {
    if (open) {
      if (itemId) {
        const controller = new AbortController();
        fetch(`/api/notifications/${itemId}`, { signal: controller.signal })
          .then((response) => response.json())
          .then((data) => setItem(data))
          .catch((error) => {
            if (error.name === 'AbortError') {
              return;
            }
            throw error;
          });
        return () => controller.abort();
      }
      setItem({ always: true, notificators: '' });
    }
    return undefined;
  }, [open, itemId]);

  const handleSave = useCatch(async () => {
    const url = itemId ? `/api/notifications/${itemId}` : '/api/notifications';
    const method = itemId ? 'PUT' : 'POST';
    const response = await fetchOrThrow(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    const result = await response.json();
    onSaved(result);
  });

  const testNotificators = useCatch(async () => {
    if (item.notificators) {
      await Promise.all(
        item.notificators.split(/[, ]+/).map(async (notificator) => {
          await fetchOrThrow(`/api/notifications/test/${notificator}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item),
          });
        }),
      );
    }
  });

  const validate = () =>
    item &&
    item.type &&
    item.notificators &&
    (!item.notificators?.includes('command') || item.commandId);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth className={classes.dialog}>
      <Box className={classes.header}>
        <Box className={classes.headerIcon}>
          <NotificationsActiveIcon sx={{ color: '#fff', fontSize: 28 }} />
        </Box>
        <Box className={classes.headerText}>
          <Typography className={classes.headerTitle}>
            {itemId ? 'Update' : 'Add New'} Notification
          </Typography>
          <Typography className={classes.headerSubtitle}>
            Setup smart alerts for your tracking devices
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} className={classes.closeButton}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <DialogContent className={classes.content}>
        <Box className={classes.sectionLabel}>
          <Box className={classes.sectionIndicator} />
          <Typography className={classes.sectionTitle}>Required Configuration</Typography>
        </Box>

        <Box className={classes.inputGroup}>
          <Typography className={classes.fieldLabel}>{t('sharedType')}</Typography>
          <SelectField
            fullWidth
            className={classes.inputField}
            value={item.type || ''}
            onChange={(e) => setItem({ ...item, type: e.target.value })}
            endpoint="/api/notifications/types"
            keyGetter={(it) => it.type}
            titleGetter={(it) => t(prefixString('event', it.type))}
            placeholder="Choose notification type"
          />
        </Box>

        {item.type === 'alarm' && (
          <Box className={classes.inputGroup}>
            <Typography className={classes.fieldLabel}>{t('sharedAlarms')}</Typography>
            <SelectField
              multiple
              fullWidth
              className={classes.inputField}
              value={item.attributes?.alarms ? item.attributes.alarms.split(/[, ]+/) : []}
              onChange={(e) =>
                setItem({
                  ...item,
                  attributes: { ...item.attributes, alarms: e.target.value.join() },
                })
              }
              data={alarms}
              keyGetter={(it) => it.key}
            />
          </Box>
        )}

        <Box className={classes.inputGroup}>
          <Typography className={classes.fieldLabel}>{t('notificationNotificators')}</Typography>
          <SelectField
            multiple
            fullWidth
            className={classes.inputField}
            value={item.notificators ? item.notificators.split(/[, ]+/) : []}
            onChange={(e) => setItem({ ...item, notificators: e.target.value.join() })}
            endpoint="/api/notifications/notificators"
            keyGetter={(it) => it.type}
            titleGetter={(it) => t(prefixString('notificator', it.type))}
          />
        </Box>

        {item.notificators?.includes('command') && (
          <Box className={classes.inputGroup}>
            <Typography className={classes.fieldLabel}>{t('sharedSavedCommand')}</Typography>
            <SelectField
              fullWidth
              className={classes.inputField}
              value={item.commandId || ''}
              onChange={(e) => setItem({ ...item, commandId: Number(e.target.value) })}
              endpoint="/api/commands"
              titleGetter={(it) => it.description}
            />
          </Box>
        )}

        <Accordion disableGutters className={classes.accordion}>
          <AccordionSummary
            expandIcon={<ExpandMoreIcon color="primary" />}
            className={classes.accordionSummary}
          >
            <Typography sx={{ m: 0 }}>
              <SettingsIcon fontSize="small" /> Extra - Optional Details
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box className={classes.inputGroup}>
              <Typography className={classes.fieldLabel}>{t('sharedDescription')}</Typography>
              <TextField
                fullWidth
                variant="outlined"
                className={classes.inputField}
                value={item.description || ''}
                onChange={(e) => setItem({ ...item, description: e.target.value })}
                placeholder="Enter description..."
              />
            </Box>
            <Box className={classes.inputGroup}>
              <Typography className={classes.fieldLabel}>{t('sharedCalendar')}</Typography>
              <SelectField
                fullWidth
                className={classes.inputField}
                value={item.calendarId || ''}
                onChange={(e) => setItem({ ...item, calendarId: Number(e.target.value) })}
                endpoint="/api/calendars"
                placeholder="Select calendar schedule"
              />
            </Box>
          </AccordionDetails>
        </Accordion>

        <Accordion disableGutters className={classes.accordion}>
          <AccordionSummary
            expandIcon={<ExpandMoreIcon color="primary" />}
            className={classes.accordionSummary}
          >
            <Typography sx={{ m: 0 }}>
              <LabelImportantIcon fontSize="small" /> Notification Behavior
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ p: 4, pt: 2 }}>
            <FormGroup sx={{ gap: 1 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    className={classes.checkbox}
                    checked={!!item.always}
                    onChange={(e) => setItem({ ...item, always: e.target.checked })}
                  />
                }
                label={
                  <Typography className={classes.checkboxLabel}>
                    {t('notificationAlways')}
                  </Typography>
                }
              />
              <FormControlLabel
                control={
                  <Checkbox
                    className={classes.checkbox}
                    checked={!!(item.attributes && item.attributes.priority)}
                    onChange={(e) =>
                      setItem({
                        ...item,
                        attributes: { ...item.attributes, priority: e.target.checked },
                      })
                    }
                  />
                }
                label={
                  <Typography className={classes.checkboxLabel}>{t('sharedPriority')}</Typography>
                }
              />
            </FormGroup>
          </AccordionDetails>
        </Accordion>
      </DialogContent>

      <DialogActions className={classes.actions}>
        <Button onClick={onClose} className={classes.cancelButton} disableRipple>
          {t('sharedCancel')}
        </Button>
        <Box className={classes.primaryActions}>
          <Button
            variant="outlined"
            onClick={testNotificators}
            disabled={!item.notificators}
            className={classes.testButton}
          >
            {t('sharedTestNotificators')}
          </Button>
          <Button
            onClick={handleSave}
            disabled={!validate()}
            variant="contained"
            className={classes.saveButton}
          >
            {t('sharedSave')}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default NotificationDialog;
