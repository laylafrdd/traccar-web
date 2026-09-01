import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  TextField,
  IconButton,
  Box,
  Divider,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CloseIcon from '@mui/icons-material/Close';

import LayersIcon from '@mui/icons-material/Layers';
import SelectField from '../../common/components/SelectField';
import { useTranslation } from '../../common/components/LocalizationProvider';
import { useCatch, useAsyncTask } from '../../reactHelper';
import fetchOrThrow from '../../common/util/fetchOrThrow';
import EditAttributesAccordion from './EditAttributesAccordion';
import useCommonDeviceAttributes from '../../common/attributes/useCommonDeviceAttributes';
import useGroupAttributes from '../../common/attributes/useGroupAttributes';

const GroupDialog = ({ open, groupId, onClose, onSaved }) => {
  const t = useTranslation();
  const [item, setItem] = useState(null);
  const commonDeviceAttributes = useCommonDeviceAttributes(t);
  const groupAttributes = useGroupAttributes(t);

  useAsyncTask(async () => {
    if (open) {
      if (groupId) {
        const response = await fetchOrThrow(`/api/groups/${groupId}`);
        setItem(await response.json());
      } else {
        setItem({});
      }
    }
  }, [open, groupId]);

  const handleSave = useCatch(async () => {
    const url = groupId ? `/api/groups/${groupId}` : '/api/groups';
    const method = groupId ? 'PUT' : 'POST';
    const response = await fetchOrThrow(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (onSaved) {
      onSaved(await response.json());
    }
  });

  const validate = () => item && item.name;

  return (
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
              ? '0 20px 50px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,100,100,0.05)'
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
        {/* Decorative Elements */}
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
              <LayersIcon sx={{ color: '#fff', fontSize: 24 }} />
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
                {groupId ? t('sharedEdit') : t('sharedAdd')} {t('groupDialog')}
              </Typography>
              <Typography
                sx={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontFamily: 'Poppins' }}
              >
                {groupId
                  ? 'Update existing group parameters'
                  : 'Create a new group for your devices'}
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
              </Box>
            </Box>

            {/* Extra Section (Accordion) */}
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
              <AccordionDetails sx={{ px: 3, pb: 4 }}>
                <SelectField
                  fullWidth
                  label={t('groupParent')}
                  value={item.groupId}
                  onChange={(event) => setItem({ ...item, groupId: Number(event.target.value) })}
                  endpoint="/api/groups"
                  sx={{
                    '& .MuiOutlinedInput-root': { borderRadius: '12px', fontFamily: 'Poppins' },
                  }}
                />
              </AccordionDetails>
            </Accordion>

            {/* Attributes Section */}
            <EditAttributesAccordion
              attributes={item.attributes}
              setAttributes={(attributes) => setItem({ ...item, attributes })}
              definitions={{ ...commonDeviceAttributes, ...groupAttributes }}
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
            boxShadow: '0 4px 12px rgba(18, 150, 97, 0.2)',
            '&:hover': {
              background: 'linear-gradient(90deg, #0c3d37 0%, #0f7a4e 100%)',
              transform: 'translateY(-1px)',
              boxShadow: '0 6px 20px rgba(18, 150, 97, 0.3)',
            },
            '&.Mui-disabled': {
              background: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#eee',
              color: (theme) => (theme.palette.mode === 'dark' ? '#555' : '#aaa'),
              boxShadow: 'none',
            },
            transition: 'all 0.2s ease',
          }}
        >
          {t('sharedSave')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GroupDialog;
