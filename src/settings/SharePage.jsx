import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem as MuiMenuItem,
  Box,
  Paper,
  InputAdornment,
  IconButton,
  Tooltip,
  Snackbar,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ShareIcon from '@mui/icons-material/Share';
import EventIcon from '@mui/icons-material/Event';
import LinkIcon from '@mui/icons-material/Link';
import DevicesIcon from '@mui/icons-material/Devices';
import { useTranslation } from '../common/components/LocalizationProvider';
import PageLayout from '../common/components/PageLayout';
import { useCatchCallback } from '../reactHelper';
import fetchOrThrow from '../common/util/fetchOrThrow';

const SharePage = () => {
  const navigate = useNavigate();
  const t = useTranslation();

  const { id: urlId } = useParams();
  const devices = useSelector((state) => state.devices.items);
  const [selectedDeviceId, setSelectedDeviceId] = useState(urlId || '');

  const [expiration, setExpiration] = useState(() =>
    dayjs().add(1, 'week').locale('en').format('YYYY-MM-DD'),
  );
  const [link, setLink] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  useEffect(() => {
    if (urlId) {
      setSelectedDeviceId(urlId);
    }
  }, [urlId]);

  const handleShare = useCatchCallback(async () => {
    const expirationTime = dayjs(expiration).toISOString();
    const response = await fetchOrThrow('/api/share/device', {
      method: 'POST',
      body: new URLSearchParams(`deviceId=${selectedDeviceId}&expiration=${expirationTime}`),
    });
    const token = await response.text();
    setLink(`${window.location.origin}?token=${token}`);
  }, [selectedDeviceId, expiration, setLink]);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(link)
        .then(() => {
          setSnackbarOpen(true);
        })
        .catch(() => {
          // Fallback if clipboard API fails
          const textArea = document.createElement('textarea');
          textArea.value = link;
          textArea.style.position = 'absolute';
          textArea.style.left = '-9999px';
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
          setSnackbarOpen(true);
        });
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = link;
      textArea.style.position = 'absolute';
      textArea.style.left = '-9999px';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setSnackbarOpen(true);
    }
  };

  return (
    <PageLayout breadcrumbs={[]}>
      <Box
        sx={{
          p: { xs: 2, sm: 3, md: '24px' },
          backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#0a0d0c' : '#f8faf9'),
          minHeight: '100%',
        }}
      >
        {/* Header Section */}
        <Box sx={{ mb: { xs: 3, sm: 4 } }}>
          <Typography
            sx={{
              fontSize: '0.8rem',
              color: '#999',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '8px',
              fontFamily: "'Poppins', sans-serif",
              mb: 1.5,
            }}
          >
            {t('navigationGeneral')} <span style={{ color: '#ccc' }}>&raquo;</span>
            <span
              style={{
                fontWeight: 500,
                background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {t('navigationDataManagement')}
            </span>
            <span style={{ color: '#ccc' }}>&raquo;</span>
            <span
              style={{
                fontWeight: 600,
                background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {t('deviceShare')}
            </span>
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: '1.15rem', sm: '1.25rem' },
              fontWeight: 700,
              mb: 1,
              color: (theme) => theme.palette.text.primary,
              fontFamily: 'Poppins',
            }}
          >
            Device Access Sharing
          </Typography>
          <Typography
            sx={{ fontSize: '0.9rem', color: '#666', fontFamily: 'Poppins', maxWidth: '800px' }}
          >
            Temporarily share live tracking access for a specific device with external parties.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 4 },
              width: '100%',
              maxWidth: '600px',
              borderRadius: '24px',
              backgroundColor: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#fff',
              border: (theme) =>
                `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f0f2f1'}`,
              boxShadow: (theme) =>
                theme.palette.mode === 'dark'
                  ? '0 10px 40px rgba(0,0,0,0.3)'
                  : '0 10px 40px rgba(18, 150, 97, 0.05)',
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <Box>
                <Typography
                  component="div"
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    fontFamily: 'Poppins',
                    color: '#129661',
                    letterSpacing: '0.1em',
                    mb: 3,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Box sx={{ width: 4, height: 12, borderRadius: 1, backgroundColor: '#129661' }} />
                  {t('sharedRequired').toUpperCase()}
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ fontFamily: 'Poppins' }}>{t('sharedDevice')}</InputLabel>
                    <Select
                      value={selectedDeviceId}
                      label={t('sharedDevice')}
                      onChange={(e) => setSelectedDeviceId(e.target.value)}
                      sx={{ borderRadius: '14px', fontFamily: 'Poppins' }}
                      startAdornment={
                        <InputAdornment position="start" sx={{ ml: 1 }}>
                          <DevicesIcon fontSize="small" color="action" />
                        </InputAdornment>
                      }
                    >
                      {Object.values(devices).map((d) => (
                        <MuiMenuItem key={d.id} value={d.id} sx={{ fontFamily: 'Poppins' }}>
                          {d.name}
                        </MuiMenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <TextField
                    fullWidth
                    label={t('userExpirationTime')}
                    type="date"
                    value={expiration}
                    onChange={(e) => setExpiration(e.target.value)}
                    slotProps={{
                      inputLabel: { shrink: true },
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <EventIcon fontSize="small" color="action" />
                          </InputAdornment>
                        ),
                      },
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: '14px', fontFamily: 'Poppins' },
                    }}
                  />

                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleShare}
                    disabled={!selectedDeviceId}
                    startIcon={<ShareIcon />}
                    sx={{
                      py: 1.5,
                      borderRadius: '14px',
                      textTransform: 'none',
                      fontWeight: 600,
                      fontFamily: 'Poppins',
                      background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
                      boxShadow: '0 8px 20px rgba(18, 150, 97, 0.2)',
                      '&:hover': {
                        background: 'linear-gradient(90deg, #0c3d37 0%, #0f7a4e 100%)',
                        boxShadow: '0 10px 25px rgba(18, 150, 97, 0.3)',
                      },
                      '&.Mui-disabled': {
                        background: (theme) =>
                          theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#eee',
                        color: 'rgba(0,0,0,0.25)',
                      },
                    }}
                  >
                    Generate Secure Link
                  </Button>
                </Box>
              </Box>

              {link && (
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
                    <Box
                      sx={{ width: 4, height: 12, borderRadius: 1, backgroundColor: '#129661' }}
                    />
                    GENERATED LINK
                  </Typography>
                  <TextField
                    fullWidth
                    value={link}
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '14px',
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark'
                            ? 'rgba(18, 150, 97, 0.05)'
                            : 'rgba(18, 150, 97, 0.02)',
                        fontFamily: 'monospace',
                        color: '#129661',
                        fontSize: '0.85rem',
                      },
                    }}
                    slotProps={{
                      input: {
                        readOnly: true,
                        startAdornment: (
                          <InputAdornment position="start">
                            <LinkIcon fontSize="small" sx={{ color: '#129661' }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <Tooltip title={t('sharedCopy')}>
                              <IconButton
                                onClick={handleCopy}
                                sx={{
                                  color: '#129661',
                                  '&:hover': { backgroundColor: 'rgba(18, 150, 97, 0.1)' },
                                }}
                              >
                                <ContentCopyIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                </Box>
              )}

              <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => navigate(-1)}
                  sx={{
                    py: 1.2,
                    borderRadius: '12px',
                    textTransform: 'none',
                    fontFamily: 'Poppins',
                    fontWeight: 600,
                    borderColor: (theme) =>
                      theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.12)',
                    color: (theme) => theme.palette.text.primary,
                    '&:hover': {
                      borderColor: '#129661',
                      color: '#129661',
                      backgroundColor: 'rgba(18, 150, 97, 0.05)',
                      transform: 'translateY(-1px)',
                    },
                    transition: 'all 0.2s',
                  }}
                >
                  {t('sharedCancel')}
                </Button>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Box>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        message="Link copied to clipboard"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </PageLayout>
  );
};

export default SharePage;
