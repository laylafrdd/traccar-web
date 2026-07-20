import { useParams } from 'react-router-dom';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Container,
  Box,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LinkField from '../common/components/LinkField';
import { useTranslation } from '../common/components/LocalizationProvider';
import SettingsMenu from './components/SettingsMenu';
import { formatNotificationTitle } from '../common/util/formatter';
import PageLayout from '../common/components/PageLayout';
import useFeatures from '../common/util/useFeatures';

const DeviceConnectionsPage = () => {
  const t = useTranslation();

  const { id } = useParams();

  const features = useFeatures();

  return (
    <PageLayout
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'sharedDevice', 'sharedConnections']}
    >
      <Box
        sx={{
          p: { xs: 2, sm: 3, md: 4 },
          minHeight: '100%',
          backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#0a0d0c' : '#f8faf9'),
        }}
      >
        <Container maxWidth="md" sx={{ px: { xs: 0, sm: 2 } }}>
          <Accordion
            defaultExpanded
            sx={{
              borderRadius: '16px !important',
              overflow: 'hidden',
              boxShadow: (theme) =>
                theme.palette.mode === 'dark'
                  ? '0 4px 20px rgba(0,0,0,0.4)'
                  : '0 10px 40px rgba(18, 150, 97, 0.05)',
              '&:before': { display: 'none' },
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon sx={{ color: '#129661' }} />}
              sx={{
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#fff',
                borderBottom: '1px solid',
                borderColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f0f2f1',
                px: 3,
                py: 1,
              }}
            >
              <Typography
                sx={{
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  fontFamily: 'Poppins',
                  color: (theme) => (theme.palette.mode === 'dark' ? '#fff' : '#104437'),
                }}
              >
                {t('sharedConnections')} Configuration
              </Typography>
            </AccordionSummary>
            <AccordionDetails
              sx={{
                p: { xs: 2, sm: 4 },
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.01)' : '#fff',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <LinkField
                endpointAll="/api/devices"
                endpointLinked={`/api/devices?deviceId=${id}`}
                baseId={id}
                keyBase="deviceId"
                keyLink="linkedDeviceId"
                label={t('deviceTitle')}
              />
              <LinkField
                endpointAll="/api/geofences"
                endpointLinked={`/api/geofences?deviceId=${id}`}
                baseId={id}
                keyBase="deviceId"
                keyLink="geofenceId"
                label={t('sharedGeofences')}
              />
              <LinkField
                endpointAll="/api/notifications"
                endpointLinked={`/api/notifications?deviceId=${id}`}
                baseId={id}
                keyBase="deviceId"
                keyLink="notificationId"
                titleGetter={(it) => formatNotificationTitle(t, it)}
                label={t('sharedNotifications')}
              />
              {!features.disableDrivers && (
                <LinkField
                  endpointAll="/api/drivers"
                  endpointLinked={`/api/drivers?deviceId=${id}`}
                  baseId={id}
                  keyBase="deviceId"
                  keyLink="driverId"
                  titleGetter={(it) => `${it.name} (${it.uniqueId})`}
                  label={t('sharedDrivers')}
                />
              )}
              {!features.disableComputedAttributes && (
                <LinkField
                  endpointAll="/api/attributes/computed"
                  endpointLinked={`/api/attributes/computed?deviceId=${id}`}
                  baseId={id}
                  keyBase="deviceId"
                  keyLink="attributeId"
                  titleGetter={(it) => it.description}
                  label={t('sharedComputedAttributes')}
                />
              )}
              {!features.disableSavedCommands && (
                <LinkField
                  endpointAll="/api/commands"
                  endpointLinked={`/api/commands?deviceId=${id}`}
                  baseId={id}
                  keyBase="deviceId"
                  keyLink="commandId"
                  titleGetter={(it) => it.description}
                  label={t('sharedSavedCommands')}
                />
              )}
              {!features.disableMaintenance && (
                <LinkField
                  endpointAll="/api/maintenance"
                  endpointLinked={`/api/maintenance?deviceId=${id}`}
                  baseId={id}
                  keyBase="deviceId"
                  keyLink="maintenanceId"
                  label={t('sharedMaintenance')}
                />
              )}
            </AccordionDetails>
          </Accordion>
        </Container>
      </Box>
    </PageLayout>
  );
};

export default DeviceConnectionsPage;
