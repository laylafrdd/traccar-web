import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Snackbar,
  TextField,
  Tooltip,
} from '@mui/material';
import LinkIcon from '@mui/icons-material/Link';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import { useCatch } from '../reactHelper';
import fetchOrThrow from '../common/util/fetchOrThrow';
import { useTranslation } from '../common/components/LocalizationProvider';
import { snackBarDurationShortMs } from '../common/util/duration';
import { driverLinkUrl, fillTemplate, whatsappUrl } from './taskModel';

const TaskLinkMenu = ({ task, onTaskUpdated }) => {
  const t = useTranslation();

  const [anchorEl, setAnchorEl] = useState(null);
  const [copied, setCopied] = useState(false);
  const [fallbackUrl, setFallbackUrl] = useState(null);
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);

  const requestToken = async () => {
    const response = await fetchOrThrow(`/api/tasks/${task.id}/token`, { method: 'POST' });
    const updated = await response.json();
    onTaskUpdated(updated);
    return updated.driverToken;
  };

  const ensureToken = async () => task.driverToken || requestToken();

  const handleCopy = useCatch(async () => {
    setAnchorEl(null);
    const url = driverLinkUrl(window.location.origin, await ensureToken());
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setFallbackUrl(url);
    }
  });

  const handleWhatsapp = useCatch(async () => {
    setAnchorEl(null);
    // Opened before any await so the popup keeps the click's user activation.
    const popup = window.open('', '_blank');
    if (!popup) {
      throw new Error(t('taskPopupBlocked'));
    }
    popup.opener = null;
    try {
      const url = driverLinkUrl(window.location.origin, await ensureToken());
      const text = fillTemplate(t('taskWhatsappMessage'), { name: task.name, url });
      popup.location.href = whatsappUrl(text);
    } catch (error) {
      popup.close();
      throw error;
    }
  });

  const handleRegenerate = useCatch(async () => {
    setConfirmRegenerate(false);
    await requestToken();
  });

  return (
    <>
      <Tooltip title={t('taskDriverLink')}>
        <IconButton
          size="small"
          onClick={(event) => setAnchorEl(event.currentTarget)}
          sx={{
            bgcolor: 'rgba(15, 79, 72, 0.1)',
            color: '#0F4F48',
            borderRadius: '10px',
            width: 34,
            height: 34,
            '&:hover': { bgcolor: 'rgba(15, 79, 72, 0.2)' },
          }}
        >
          <LinkIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        <MenuItem onClick={handleCopy}>
          <ListItemIcon>
            <ContentCopyIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('taskCopyLink')}</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleWhatsapp}>
          <ListItemIcon>
            <WhatsAppIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('taskShareWhatsapp')}</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            setConfirmRegenerate(true);
          }}
        >
          <ListItemIcon>
            <AutorenewIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('taskRegenerateLink')}</ListItemText>
        </MenuItem>
      </Menu>
      <Snackbar
        open={copied}
        onClose={() => setCopied(false)}
        autoHideDuration={snackBarDurationShortMs}
        message={t('taskLinkCopied')}
      />
      <Dialog open={fallbackUrl != null} onClose={() => setFallbackUrl(null)} fullWidth>
        <DialogContent>
          <TextField
            fullWidth
            autoFocus
            label={t('taskDriverLink')}
            value={fallbackUrl ?? ''}
            slotProps={{
              htmlInput: { readOnly: true, onFocus: (event) => event.target.select() },
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFallbackUrl(null)}>{t('sharedHide')}</Button>
        </DialogActions>
      </Dialog>
      <Dialog open={confirmRegenerate} onClose={() => setConfirmRegenerate(false)}>
        <DialogContent>
          <DialogContentText>{t('taskRegenerateConfirm')}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmRegenerate(false)}>{t('sharedCancel')}</Button>
          <Button onClick={handleRegenerate} color="error">
            {t('sharedAccept')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default TaskLinkMenu;
