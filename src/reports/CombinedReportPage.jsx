import { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import ReportFilter from './components/ReportFilter';
import { useTranslation } from '../common/components/LocalizationProvider';
import PageLayout from '../common/components/PageLayout';
import ReportsMenu from './components/ReportsMenu';
import ResizeHandle from './components/ResizeHandle';
import { useCatchCallback } from '../reactHelper';
import MapView from '../map/core/MapView';
import useReportStyles from './common/useReportStyles';
import TableShimmer from '../common/components/TableShimmer';
import MapCamera from '../map/MapCamera';
import MapGeofence from '../map/MapGeofence';
import { formatTime } from '../common/util/formatter';
import { prefixString } from '../common/util/stringUtils';
import MapMarkers from '../map/MapMarkers';
import MapRouteCoordinates from '../map/MapRouteCoordinates';
import MapScale from '../map/MapScale';
import fetchOrThrow from '../common/util/fetchOrThrow';
import { deviceEquality } from '../common/util/deviceEquality';

const CombinedReportPage = () => {
  const { classes } = useReportStyles();
  const t = useTranslation();

  const devices = useSelector((state) => state.devices.items, deviceEquality(['id', 'name']));

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);

  const itemsCoordinates = useMemo(() => items.flatMap((item) => item.route), [items]);

  const handleRowClick = useCallback((item, event) => {
    const position = item.positions.find((p) => event.positionId === p.id);
    if (position) {
      setSelectedPosition(position);
    }
  }, []);

  const markers = useMemo(
    () =>
      items.flatMap((item) =>
        item.events
          .map((event) => {
            const position = item.positions.find((p) => event.positionId === p.id);
            if (position && (!selectedPosition || position.id !== selectedPosition.id)) {
              return {
                latitude: position.latitude,
                longitude: position.longitude,
                image: 'default-neutral',
              };
            }
            return null;
          })
          .filter((position) => position != null),
      ),
    [items, selectedPosition],
  );

  const selectedMarker = useMemo(() => {
    if (selectedPosition) {
      const item = items.find((it) => it.positions.some((p) => p.id === selectedPosition.id));
      const event = item?.events.find((e) => e.positionId === selectedPosition.id);
      return [
        {
          latitude: selectedPosition.latitude,
          longitude: selectedPosition.longitude,
          image: 'default-success',
          title: event
            ? `${t(prefixString('event', event.type))} (${formatTime(event.eventTime, 'seconds')})`
            : '',
        },
      ];
    }
    return [];
  }, [selectedPosition, items, t]);

  const onShow = useCatchCallback(async ({ deviceIds, groupIds, from, to }) => {
    const query = new URLSearchParams({ from, to });
    deviceIds.forEach((deviceId) => query.append('deviceId', deviceId));
    groupIds.forEach((groupId) => query.append('groupId', groupId));
    setLoading(true);
    setSelectedPosition(null);
    try {
      const response = await fetchOrThrow(`/api/reports/combined?${query.toString()}`);
      setItems(await response.json());
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <PageLayout menu={<ReportsMenu />} breadcrumbs={['reportTitle', 'reportCombined']}>
      <div className={classes.container}>
        {Boolean(items.length) && (
          <>
            <div className={classes.containerMap}>
              <MapView>
                <MapGeofence />
                {items.map((item) => (
                  <MapRouteCoordinates
                    key={item.deviceId}
                    name={devices[item.deviceId].name}
                    coordinates={item.route}
                    deviceId={item.deviceId}
                  />
                ))}
                <MapMarkers markers={markers} />
                {selectedMarker.length > 0 && (
                  <MapMarkers markers={selectedMarker} showTitles iconSize={1.5} />
                )}
              </MapView>
              <MapScale />
              <MapCamera
                latitude={selectedPosition?.latitude}
                longitude={selectedPosition?.longitude}
                coordinates={selectedPosition ? null : itemsCoordinates}
              />
            </div>
            <ResizeHandle />
          </>
        )}
        <div className={classes.containerMain}>
          <div className={classes.header}>
            <ReportFilter onShow={onShow} deviceType="multiple" loading={loading} />
          </div>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('sharedDevice')}</TableCell>
                <TableCell align="center">{t('positionFixTime')}</TableCell>
                <TableCell align="center">{t('sharedType')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!loading ? (
                items.flatMap((item) =>
                  item.events.map((event) => (
                    <TableRow
                      key={event.id}
                      hover
                      onClick={() => handleRowClick(item, event)}
                      sx={{
                        cursor: 'pointer',
                        backgroundColor:
                          selectedPosition?.id === event.positionId ? '#f0f7f4' : 'inherit',
                        '&:hover': {
                          backgroundColor:
                            selectedPosition?.id === event.positionId
                              ? '#e6f2ee !important'
                              : '#f9f9f9',
                        },
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <DirectionsCarIcon sx={{ color: '#104437' }} />
                          <Box>
                            <Typography
                              sx={{
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                color: '#1a1a1a',
                                fontFamily: "'Poppins', sans-serif",
                              }}
                            >
                              {devices[item.deviceId].name}
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: '0.65rem',
                                color: '#888',
                                letterSpacing: '0.02em',
                                fontFamily: "'Poppins', sans-serif",
                              }}
                            >
                              Fleet ID: #{devices[item.deviceId].uniqueId}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Typography
                          sx={{
                            fontWeight: 500,
                            fontSize: '0.8rem',
                            color: '#333',
                            fontFamily: "'Poppins', sans-serif",
                          }}
                        >
                          {formatTime(event.eventTime, 'seconds')}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={t(prefixString('event', event.type))}
                          sx={{
                            backgroundColor: '#e6f7ef',
                            color: '#129661',
                            fontWeight: 600,
                            borderRadius: '20px',
                            height: '24px',
                            fontSize: '0.7rem',
                            letterSpacing: '0.02em',
                            fontFamily: "'Poppins', sans-serif",
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  )),
                )
              ) : (
                <TableShimmer columns={3} />
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </PageLayout>
  );
};

export default CombinedReportPage;
