import { Dialog, DialogActions, Button, Typography, Box, IconButton, Fade } from '@mui/material';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from './LocalizationProvider';
import { useCatch } from '../../reactHelper';
import fetchOrThrow from '../util/fetchOrThrow';

const RemoveDialog = ({ open, endpoint, itemId, onResult }) => {
  const t = useTranslation();

  const handleRemove = useCatch(async () => {
    await fetchOrThrow(`/api/${endpoint}/${itemId}`, { method: 'DELETE' });
    onResult(true);
  });

  const handleClose = () => {
    onResult(false);
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      TransitionComponent={Fade}
      TransitionProps={{ timeout: 400 }}
      PaperProps={{
        sx: {
          borderRadius: '24px',
          backgroundImage: 'none',
          maxWidth: '400px',
          width: '100%',
          overflow: 'hidden',
          boxShadow: (theme) =>
            theme.palette.mode === 'dark'
              ? '0 20px 50px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,100,100,0.1)'
              : '0 20px 50px rgba(211, 47, 47, 0.12), 0 0 0 1px rgba(0,0,0,0.02)',
          backdropFilter: 'blur(20px)',
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark' ? 'rgba(30, 20, 20, 0.95)' : 'rgba(255, 255, 255, 0.98)',
        },
      }}
    >
      <Box sx={{ position: 'relative', pt: 4, pb: 2, px: 3, textAlign: 'center' }}>
        <IconButton
          onClick={handleClose}
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            color: 'text.secondary',
            '&:hover': { transform: 'rotate(90deg)', color: 'error.main' },
            transition: 'all 0.3s',
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>

        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: '20px',
            background: 'linear-gradient(135deg, #ff5f6d 0%, #ffc371 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            boxShadow: '0 10px 20px rgba(255, 95, 109, 0.3)',
          }}
        >
          <DeleteForeverIcon sx={{ color: '#fff', fontSize: 32 }} />
        </Box>

        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            fontFamily: 'Poppins',
            color: (theme) => theme.palette.text.primary,
            mb: 1,
          }}
        >
          {t('sharedRemoveConfirm')}
        </Typography>

        <Typography
          sx={{ fontSize: '0.9rem', color: 'text.secondary', fontFamily: 'Poppins', px: 2, mb: 3 }}
        >
          This action cannot be undone. All data associated with this item will be permanently
          deleted.
        </Typography>
      </Box>

      <DialogActions sx={{ p: 3, pt: 0, gap: 1.5, justifyContent: 'center' }}>
        <Button
          onClick={handleClose}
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
          {t('sharedCancel')}
        </Button>
        <Button
          variant="contained"
          onClick={handleRemove}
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
              transform: 'translateY(-2px)',
              boxShadow: '0 6px 15px rgba(211, 47, 47, 0.4)',
            },
            transition: 'all 0.2s',
          }}
        >
          {t('sharedRemove')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RemoveDialog;
