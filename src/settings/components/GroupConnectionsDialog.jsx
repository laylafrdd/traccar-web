import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  IconButton,
  Box,
  Divider,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CloseIcon from '@mui/icons-material/Close';
import LinkIcon from '@mui/icons-material/Link';
import LinkField from '../../common/components/LinkField';
import { useTranslation } from '../../common/components/LocalizationProvider';
import { formatNotificationTitle } from '../../common/util/formatter';
import useFeatures from '../../common/util/useFeatures';

const GroupConnectionsDialog = ({ open, groupId, onClose }) => {
  const t = useTranslation();
  const features = useFeatures();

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
              <LinkIcon sx={{ color: '#fff', fontSize: 24 }} />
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
                {t('sharedConnections')}
              </Typography>
              <Typography
                sx={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontFamily: 'Poppins' }}
              >
                Manage linked resources and permissions for this group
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
          {/* Auto-save Alert */}
          <Box
            sx={{
              p: 2,
              borderRadius: '16px',
              border: '1px dashed #129661',
              backgroundColor: (theme) =>
                theme.palette.mode === 'dark'
                  ? 'rgba(18, 150, 97, 0.05)'
                  : 'rgba(18, 150, 97, 0.02)',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#129661' }} />
            <Typography
              sx={{
                fontSize: '0.85rem',
                color: (theme) => theme.palette.text.secondary,
                fontFamily: 'Poppins',
                fontWeight: 500,
              }}
            >
              Changes are saved automatically as you select or deselect items.
            </Typography>
          </Box>

          {/* Links Section */}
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
              RESOURCES & PERMISSIONS
            </Typography>

            <Accordion
              defaultExpanded
              elevation={0}
              sx={{
                border: '1px solid',
                borderColor: (theme) => theme.palette.divider,
                borderRadius: '16px !important',
                '&:before': { display: 'none' },
                backgroundColor: 'transparent',
              }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#129661' }} />}>
                <Typography sx={{ fontWeight: 600, fontFamily: 'Poppins', fontSize: '0.9rem' }}>
                  Linked Resources
                </Typography>
              </AccordionSummary>
              <AccordionDetails
                sx={{ display: 'flex', flexDirection: 'column', gap: 2, px: 3, pb: 4 }}
              >
                <LinkField
                  endpointAll="/api/geofences"
                  endpointLinked={`/api/geofences?groupId=${groupId}`}
                  baseId={groupId}
                  keyBase="groupId"
                  keyLink="geofenceId"
                  label={t('sharedGeofences')}
                />
                <LinkField
                  endpointAll="/api/notifications"
                  endpointLinked={`/api/notifications?groupId=${groupId}`}
                  baseId={groupId}
                  keyBase="groupId"
                  keyLink="notificationId"
                  titleGetter={(it) => formatNotificationTitle(t, it)}
                  label={t('sharedNotifications')}
                />
                {!features.disableComputedAttributes && (
                  <LinkField
                    endpointAll="/api/attributes/computed"
                    endpointLinked={`/api/attributes/computed?groupId=${groupId}`}
                    baseId={groupId}
                    keyBase="groupId"
                    keyLink="attributeId"
                    titleGetter={(it) => it.description}
                    label={t('sharedComputedAttributes')}
                  />
                )}
                {!features.disableDrivers && (
                  <LinkField
                    endpointAll="/api/drivers"
                    endpointLinked={`/api/drivers?groupId=${groupId}`}
                    baseId={groupId}
                    keyBase="groupId"
                    keyLink="driverId"
                    titleGetter={(it) => `${it.name} (${it.uniqueId})`}
                    label={t('sharedDrivers')}
                  />
                )}
                {!features.disableSavedCommands && (
                  <LinkField
                    endpointAll="/api/commands"
                    endpointLinked={`/api/commands?groupId=${groupId}`}
                    baseId={groupId}
                    keyBase="groupId"
                    keyLink="commandId"
                    titleGetter={(it) => it.description}
                    label={t('sharedSavedCommands')}
                  />
                )}
                {!features.disableMaintenance && (
                  <LinkField
                    endpointAll="/api/maintenance"
                    endpointLinked={`/api/maintenance?groupId=${groupId}`}
                    baseId={groupId}
                    keyBase="groupId"
                    keyLink="maintenanceId"
                    label={t('sharedMaintenance')}
                  />
                )}
              </AccordionDetails>
            </Accordion>
          </Box>
        </Box>
      </DialogContent>

      <Divider sx={{ opacity: 0.1 }} />

      <DialogActions sx={{ p: 3, pt: 2 }}>
        <Button
          onClick={onClose}
          variant="contained"
          fullWidth
          sx={{
            borderRadius: '12px',
            py: 1.5,
            textTransform: 'none',
            fontWeight: 600,
            fontFamily: 'Poppins',
            background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
            boxShadow: '0 8px 16px rgba(18, 150, 97, 0.2)',
            '&:hover': {
              background: 'linear-gradient(90deg, #0c3d37 0%, #0f7a4e 100%)',
              transform: 'translateY(-2px)',
              boxShadow: '0 10px 20px rgba(18, 150, 97, 0.3)',
            },
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GroupConnectionsDialog;
