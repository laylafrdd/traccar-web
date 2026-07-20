import dayjs from 'dayjs';
import { useState } from 'react';
import { FormControl, Select, MenuItem, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  Brush,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ReportFilter from './components/ReportFilter';
import { formatTime } from '../common/util/formatter';
import { useTranslation } from '../common/components/LocalizationProvider';
import PageLayout from '../common/components/PageLayout';
import ReportsMenu from './components/ReportsMenu';
import usePositionAttributes from '../common/attributes/usePositionAttributes';
import { useCatchCallback } from '../reactHelper';
import { useAttributePreference } from '../common/util/preferences';
import {
  altitudeFromMeters,
  distanceFromMeters,
  speedFromKnots,
  speedToKnots,
  volumeFromLiters,
} from '../common/util/converter';
import useReportStyles from './common/useReportStyles';
import fetchOrThrow from '../common/util/fetchOrThrow';

const allowedKeys = ['odometer', 'power', 'battery', 'batteryLevel', 'totalDistance', 'speed'];

const ChartReportPage = () => {
  const { classes } = useReportStyles();
  const theme = useTheme();
  const t = useTranslation();

  const positionAttributes = usePositionAttributes(t);

  const distanceUnit = useAttributePreference('distanceUnit');
  const altitudeUnit = useAttributePreference('altitudeUnit');
  const speedUnit = useAttributePreference('speedUnit');
  const volumeUnit = useAttributePreference('volumeUnit');

  const [items, setItems] = useState([]);
  const [types, setTypes] = useState(allowedKeys);
  const [selectedTypes, setSelectedTypes] = useState('speed');
  const [timeType, setTimeType] = useState('fixTime');

  const values = items.map((it) => it[selectedTypes]).filter((value) => value != null);
  const minValue = values.length ? Math.min(...values) : 0;
  const maxValue = values.length ? Math.max(...values) : 100;
  const valueRange = maxValue - minValue;

  const onShow = useCatchCallback(
    async ({ deviceIds, from, to }) => {
      const query = new URLSearchParams({ from, to });
      deviceIds.forEach((deviceId) => query.append('deviceId', deviceId));
      const response = await fetchOrThrow(`/api/reports/route?${query.toString()}`, {
        headers: { Accept: 'application/json' },
      });
      const positions = await response.json();
      const keySet = new Set();
      const formattedPositions = positions.map((position) => {
        const data = { ...position, ...position.attributes };
        const formatted = {};
        formatted.fixTime = dayjs(position.fixTime).valueOf();
        formatted.deviceTime = dayjs(position.deviceTime).valueOf();
        formatted.serverTime = dayjs(position.serverTime).valueOf();
        Object.keys(data)
          .filter((key) => !['id', 'deviceId'].includes(key))
          .forEach((key) => {
            const value = data[key];
            if (typeof value === 'number') {
              keySet.add(key);
              const definition = positionAttributes[key] || {};
              switch (definition.dataType) {
                case 'speed':
                  if (key == 'obdSpeed') {
                    formatted[key] = speedFromKnots(speedToKnots(value, 'kmh'), speedUnit).toFixed(
                      2,
                    );
                  } else {
                    formatted[key] = speedFromKnots(value, speedUnit).toFixed(2);
                  }
                  break;
                case 'altitude':
                  formatted[key] = altitudeFromMeters(value, altitudeUnit).toFixed(2);
                  break;
                case 'distance':
                  formatted[key] = distanceFromMeters(value, distanceUnit).toFixed(2);
                  break;
                case 'volume':
                  formatted[key] = volumeFromLiters(value, volumeUnit).toFixed(2);
                  break;
                case 'hours':
                  formatted[key] = (value / 1000).toFixed(2);
                  break;
                default:
                  formatted[key] = value;
                  break;
              }
            }
          });
        return formatted;
      });
      const filteredKeyList = [];
      Object.keys(positionAttributes).forEach((key) => {
        if (keySet.has(key) && allowedKeys.includes(key)) {
          filteredKeyList.push(key);
          keySet.delete(key);
        }
      });
      const finalTypes = [
        ...filteredKeyList,
        ...Array.from(keySet).filter((key) => allowedKeys.includes(key)),
      ];
      setTypes(finalTypes.length > 0 ? finalTypes : allowedKeys);
      setItems(formattedPositions);
    },
    [positionAttributes, speedUnit, altitudeUnit, distanceUnit, volumeUnit],
  );

  const colorPalette = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.error.main,
    theme.palette.warning.main,
    theme.palette.info.main,
    theme.palette.success.main,
    theme.palette.text.secondary,
  ];

  return (
    <PageLayout menu={<ReportsMenu />} breadcrumbs={['reportTitle', 'reportChart']}>
      <div className={classes.containerMain}>
        <div className={classes.header}>
          <ReportFilter onShow={onShow} deviceType="single">
            <div className={classes.filterItem}>
              <Typography
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  mb: 1,
                  letterSpacing: '0.05em',
                  color: '#333',
                }}
              >
                {t('reportChartType').toUpperCase()}
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={selectedTypes}
                  size="small"
                  onChange={(e) => setSelectedTypes(e.target.value)}
                  disabled={!items.length}
                  sx={{
                    backgroundColor: '#f5f7f5',
                    borderRadius: '4px',
                    '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                  }}
                >
                  {types
                    .filter((key) => allowedKeys.includes(key))
                    .map((key) => (
                      <MenuItem key={key} value={key}>
                        {positionAttributes[key]?.name || key}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </div>
            <div className={classes.filterItem}>
              <Typography
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  mb: 1,
                  letterSpacing: '0.05em',
                  color: '#333',
                }}
              >
                {t('reportTimeType').toUpperCase()}
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={timeType}
                  size="small"
                  onChange={(e) => setTimeType(e.target.value)}
                  disabled={!items.length}
                  sx={{
                    backgroundColor: '#f5f7f5',
                    borderRadius: '4px',
                    '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                  }}
                >
                  <MenuItem value="fixTime">{t('positionFixTime')}</MenuItem>
                  <MenuItem value="deviceTime">{t('positionDeviceTime')}</MenuItem>
                  <MenuItem value="serverTime">{t('positionServerTime')}</MenuItem>
                </Select>
              </FormControl>
            </div>
          </ReportFilter>
        </div>
        {items.length > 0 && (
          <div className={classes.chart} style={{ height: '500px', minHeight: '400px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={items}
                margin={{
                  top: 10,
                  right: 40,
                  left: 0,
                  bottom: 10,
                }}
              >
                <XAxis
                  stroke={theme.palette.text.primary}
                  dataKey={timeType}
                  type="number"
                  tickFormatter={(value) => formatTime(value, 'time')}
                  domain={['dataMin', 'dataMax']}
                  scale="time"
                />
                <YAxis
                  stroke={theme.palette.text.primary}
                  type="number"
                  tickFormatter={(value) => value.toFixed(2)}
                  domain={[minValue - valueRange / 5, maxValue + valueRange / 5]}
                />
                <CartesianGrid stroke={theme.palette.divider} strokeDasharray="3 3" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme.palette.background.default,
                    color: theme.palette.text.primary,
                  }}
                  formatter={(value, key) => [value, positionAttributes[key]?.name || key]}
                  labelFormatter={(value) => formatTime(value, 'seconds')}
                />
                <Brush
                  dataKey={timeType}
                  height={30}
                  stroke={theme.palette.primary.main}
                  tickFormatter={() => ''}
                />
                <Line
                  type="monotone"
                  dataKey={selectedTypes}
                  stroke={colorPalette[0]}
                  dot={false}
                  activeDot={{ r: 6 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default ChartReportPage;
