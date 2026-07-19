import { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  TextField,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Divider,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import { useTranslation } from '../../common/components/LocalizationProvider';
import { useCatch } from '../../reactHelper';
import fetchOrThrow from '../../common/util/fetchOrThrow';

const GroupCommandDialog = ({ open, groupId, onClose }) => {
  const t = useTranslation();
  const [item, setItem] = useState({ type: 'custom', attributes: {} });
  const textEnabled = useSelector((state) => state.session.server.textEnabled);

  const handleSend = useCatch(async () => {
    const query = new URLSearchParams({ groupId });
    await fetchOrThrow(`/api/commands/send?${query.toString()}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    onClose();
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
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
              <SendIcon sx={{ color: '#fff', fontSize: 24 }} />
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
                {t('deviceCommand')}
              </Typography>
              <Typography
                sx={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontFamily: 'Poppins' }}
              >
                Send command to all devices in group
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

      <DialogContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <FormControl fullWidth>
            <InputLabel sx={{ fontFamily: 'Poppins' }}>{t('sharedType')}</InputLabel>
            <Select
              label={t('sharedType')}
              value="custom"
              disabled
              sx={{ borderRadius: '14px', fontFamily: 'Poppins' }}
            >
              <MenuItem value="custom">{t('commandCustom')}</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            multiline
            rows={3}
            label={t('commandData')}
            value={item.attributes.data}
            onChange={(e) =>
              setItem({ ...item, attributes: { ...item.attributes, data: e.target.value } })
            }
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '16px',
                fontFamily: 'Poppins',
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: (theme) =>
                    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                },
                '&.Mui-focused fieldset': { borderColor: '#129661', borderWidth: '2px' },
              },
              '& .MuiInputLabel-root': { fontFamily: 'Poppins' },
            }}
          />
          {textEnabled && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={item.textChannel}
                  onChange={(event) => setItem({ ...item, textChannel: event.target.checked })}
                  sx={{ color: '#129661', '&.Mui-checked': { color: '#129661' } }}
                />
              }
              label={
                <Typography sx={{ fontFamily: 'Poppins', fontSize: '0.9rem' }}>
                  {t('commandSendSms')}
                </Typography>
              }
            />
          )}
        </Box>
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
            '&:hover': {
              backgroundColor: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
            },
          }}
        >
          {t('sharedCancel')}
        </Button>
        <Button
          variant="contained"
          disabled={!item.attributes.data}
          onClick={handleSend}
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
              transform: 'translateY(-2px)',
              boxShadow: '0 10px 25px rgba(18, 150, 97, 0.35)',
            },
            '&.Mui-disabled': {
              background: '#ccc',
              boxShadow: 'none',
            },
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {t('commandSend')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GroupCommandDialog;
