import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  IconButton,
  Box,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LinkIcon from '@mui/icons-material/Link';
import LinkField from '../../common/components/LinkField';
import { useTranslation } from '../../common/components/LocalizationProvider';
import { formatNotificationTitle } from '../../common/util/formatter';

const UserConnectionsDialog = ({ open, userId, onClose }) => {
  const t = useTranslation();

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
                sx={{ fontWeight: 700, fontSize: '1.25rem', fontFamily: 'Poppins', color: '#fff' }}
              >
                {t('sharedConnections')}
              </Typography>
              <Typography
                sx={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontFamily: 'Poppins' }}
              >
                Manage linked resources and permissions for this user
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

      {/* Content */}
      <DialogContent sx={{ p: 4, pb: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Information Alert */}
          <Box
            sx={{
              p: 2,
              borderRadius: '16px',
              backgroundColor: (theme) =>
                theme.palette.mode === 'dark'
                  ? 'rgba(34, 197, 94, 0.05)'
                  : 'rgba(18, 150, 97, 0.05)',
              border: '1px dashed',
              borderColor: '#129661',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Typography
              sx={{
                fontFamily: 'Poppins',
                fontSize: '0.85rem',
                color: (theme) => (theme.palette.mode === 'dark' ? '#22C55E' : '#104437'),
              }}
            >
              Koneksi yang Anda pilih akan segera tersimpan secara otomatis setelah Anda memilihnya.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {/* Core Access Section */}
            <Box>
              <Typography
                component="div"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  fontFamily: 'Poppins',
                  color: '#129661',
                  letterSpacing: '0.1em',
                  mb: 2.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <Box sx={{ width: 4, height: 12, borderRadius: 1, backgroundColor: '#129661' }} />
                CORE ACCESS & GROUPS
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <LinkField
                  endpointAll="/api/devices?all=true&excludeAttributes=true"
                  endpointLinked={`/api/devices?userId=${userId}&excludeAttributes=true`}
                  baseId={userId}
                  keyBase="userId"
                  keyLink="deviceId"
                  titleGetter={(it) => `${it.name} (${it.uniqueId})`}
                  label={t('deviceTitle')}
                />
                <LinkField
                  endpointAll="/api/groups?all=true"
                  endpointLinked={`/api/groups?userId=${userId}`}
                  baseId={userId}
                  keyBase="userId"
                  keyLink="groupId"
                  label={t('settingsGroups')}
                />
                <LinkField
                  endpointAll="/api/users?all=true&excludeAttributes=true"
                  endpointLinked={`/api/users?userId=${userId}&excludeAttributes=true`}
                  baseId={userId}
                  keyBase="userId"
                  keyLink="managedUserId"
                  label={t('settingsUsers')}
                />
              </Box>
            </Box>

            {/* Monitoring Section */}
            <Box>
              <Typography
                component="div"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  fontFamily: 'Poppins',
                  color: '#129661',
                  letterSpacing: '0.1em',
                  mb: 2.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <Box sx={{ width: 4, height: 12, borderRadius: 1, backgroundColor: '#129661' }} />
                MONITORING & ALERTS
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <LinkField
                  endpointAll="/api/geofences?all=true"
                  endpointLinked={`/api/geofences?userId=${userId}`}
                  baseId={userId}
                  keyBase="userId"
                  keyLink="geofenceId"
                  label={t('sharedGeofences')}
                />
                <LinkField
                  endpointAll="/api/notifications?all=true"
                  endpointLinked={`/api/notifications?userId=${userId}`}
                  baseId={userId}
                  keyBase="userId"
                  keyLink="notificationId"
                  titleGetter={(it) => formatNotificationTitle(t, it, true)}
                  label={t('sharedNotifications')}
                />
                <LinkField
                  endpointAll="/api/calendars?all=true"
                  endpointLinked={`/api/calendars?userId=${userId}`}
                  baseId={userId}
                  keyBase="userId"
                  keyLink="calendarId"
                  label={t('sharedCalendars')}
                />
              </Box>
            </Box>

            {/* Resources Section */}
            <Box>
              <Typography
                component="div"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  fontFamily: 'Poppins',
                  color: '#129661',
                  letterSpacing: '0.1em',
                  mb: 2.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <Box sx={{ width: 4, height: 12, borderRadius: 1, backgroundColor: '#129661' }} />
                RESOURCES & PERMISSIONS
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <LinkField
                  endpointAll="/api/attributes/computed?all=true"
                  endpointLinked={`/api/attributes/computed?userId=${userId}`}
                  baseId={userId}
                  keyBase="userId"
                  keyLink="attributeId"
                  titleGetter={(it) => it.description}
                  label={t('sharedComputedAttributes')}
                />
                <LinkField
                  endpointAll="/api/drivers?all=true"
                  endpointLinked={`/api/drivers?userId=${userId}`}
                  baseId={userId}
                  keyBase="userId"
                  keyLink="driverId"
                  titleGetter={(it) => `${it.name} (${it.uniqueId})`}
                  label={t('sharedDrivers')}
                />
                <LinkField
                  endpointAll="/api/commands?all=true"
                  endpointLinked={`/api/commands?userId=${userId}`}
                  baseId={userId}
                  keyBase="userId"
                  keyLink="commandId"
                  titleGetter={(it) => it.description}
                  label={t('sharedSavedCommands')}
                />
                <LinkField
                  endpointAll="/api/maintenance?all=true"
                  endpointLinked={`/api/maintenance?userId=${userId}`}
                  baseId={userId}
                  keyBase="userId"
                  keyLink="maintenanceId"
                  label={t('sharedMaintenance')}
                />
              </Box>
            </Box>
          </Box>
        </Box>
      </DialogContent>

      {/* Footer */}
      <DialogActions sx={{ p: 4, pt: 2, backgroundColor: 'transparent' }}>
        <Box sx={{ flexGrow: 1 }} />
        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #0c3d37 0%, #0f7a4e 100%)',
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 25px rgba(18, 150, 97, 0.4)',
            },
            transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            borderRadius: '18px',
            textTransform: 'none',
            fontFamily: 'Poppins',
            fontWeight: 600,
            letterSpacing: '0.02em',
            px: 6,
            py: 1.5,
            boxShadow: '0 6px 20px rgba(18, 150, 97, 0.25)',
          }}
        >
          {t('sharedClose')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UserConnectionsDialog;
