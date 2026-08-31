import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FormControl,
  Select,
  MenuItem,
  Button,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { useTranslation } from '../../common/components/LocalizationProvider';
import useReportStyles from '../common/useReportStyles';
import SplitButton from '../../common/components/SplitButton';
import SelectField from '../../common/components/SelectField';
import { useRestriction } from '../../common/util/permissions';
import { deviceEquality } from '../../common/util/deviceEquality';

export const updateReportParams = (searchParams, setSearchParams, key, values) => {
  const newParams = new URLSearchParams(searchParams);
  newParams.delete(key);
  newParams.delete('from');
  newParams.delete('to');
  values.forEach((value) => newParams.append(key, value));
  setSearchParams(newParams, { replace: true });
};

const ReportFilter = ({ children, onShow, onExport, onSchedule, deviceType, loading, formats }) => {
  const { classes } = useReportStyles();
  const t = useTranslation();
  const theme = useTheme();

  const [searchParams, setSearchParams] = useSearchParams();

  const readonly = useRestriction('readonly');

  const devices = useSelector((state) => state.devices.items, deviceEquality(['id', 'name']));
  const groups = useSelector((state) => state.groups.items);
  const deviceList = useMemo(
    () => [
      { id: 'all', name: t('notificationAlways') },
      ...Object.values(devices).sort((a, b) => a.name.localeCompare(b.name)),
    ],
    [devices, t],
  );
  const groupList = useMemo(
    () => Object.values(groups).sort((a, b) => a.name.localeCompare(b.name)),
    [groups],
  );

  const deviceIds = useMemo(
    () => searchParams.getAll('deviceId').map((it) => (it === 'all' ? it : Number(it))),
    [searchParams],
  );
  const groupIds = useMemo(() => searchParams.getAll('groupId').map(Number), [searchParams]);
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const [period, setPeriod] = useState('today');
  const [customFrom, setCustomFrom] = useState(() =>
    dayjs().subtract(1, 'hour').locale('en').format('YYYY-MM-DDTHH:mm'),
  );
  const [customTo, setCustomTo] = useState(() => dayjs().locale('en').format('YYYY-MM-DDTHH:mm'));
  const [selectedOption, setSelectedOption] = useState('json');

  const [description, setDescription] = useState();
  const [calendarId, setCalendarId] = useState();

  const evaluateDisabled = () => {
    if (deviceType === 'single' && !deviceIds.length) {
      return true;
    }
    if (deviceType === 'multiple' && !deviceIds.length && !groupIds.length) {
      return true;
    }
    if (selectedOption === 'schedule' && (!description || !calendarId)) {
      return true;
    }
    return loading;
  };
  const disabled = evaluateDisabled();
  const loaded = from && to;

  const evaluateOptions = () => {
    const result = {
      json: t('reportShow'),
    };
    if (onExport && loaded) {
      formats.forEach((format) => {
        result[format] = `${t('reportExport')} (${format.toUpperCase()})`;
      });
      result.print = t('reportPrint');
    }
    if (onSchedule && !readonly) {
      result.schedule = t('reportSchedule');
    }
    return result;
  };
  const options = evaluateOptions();

  useEffect(() => {
    if (from && to) {
      onShow({ deviceIds: deviceIds.filter((it) => it !== 'all'), groupIds, from, to });
    }
  }, [deviceIds, groupIds, from, to, onShow]);

  const showReport = () => {
    let selectedFrom;
    let selectedTo;
    switch (period) {
      case 'today':
        selectedFrom = dayjs().startOf('day');
        selectedTo = dayjs().endOf('day');
        break;
      case 'yesterday':
        selectedFrom = dayjs().subtract(1, 'day').startOf('day');
        selectedTo = dayjs().subtract(1, 'day').endOf('day');
        break;
      case 'thisWeek':
        selectedFrom = dayjs().startOf('week');
        selectedTo = dayjs().endOf('week');
        break;
      case 'previousWeek':
        selectedFrom = dayjs().subtract(1, 'week').startOf('week');
        selectedTo = dayjs().subtract(1, 'week').endOf('week');
        break;
      case 'thisMonth':
        selectedFrom = dayjs().startOf('month');
        selectedTo = dayjs().endOf('month');
        break;
      case 'previousMonth':
        selectedFrom = dayjs().subtract(1, 'month').startOf('month');
        selectedTo = dayjs().subtract(1, 'month').endOf('month');
        break;
      default:
        selectedFrom = dayjs(customFrom, 'YYYY-MM-DDTHH:mm');
        selectedTo = dayjs(customTo, 'YYYY-MM-DDTHH:mm');
        break;
    }

    const newParams = new URLSearchParams(searchParams);
    newParams.set('from', selectedFrom.toISOString());
    newParams.set('to', selectedTo.toISOString());
    setSearchParams(newParams, { replace: true });
  };

  const onSelected = (type) => {
    switch (type) {
      case 'xlsx':
      case 'csv':
      case 'gpx':
      case 'kml':
      case 'kmz':
        setSelectedOption(type);
        break;
      case 'print':
        window.print();
        break;
      default:
        setSelectedOption(type);
        break;
    }
  };

  const onClick = (type) => {
    switch (type) {
      case 'xlsx':
      case 'csv':
      case 'gpx':
      case 'kml':
      case 'kmz':
        onExport({
          deviceIds: deviceIds.filter((it) => it !== 'all'),
          groupIds,
          from,
          to,
          format: type,
        });
        break;
      case 'schedule':
        onSchedule(
          deviceIds.filter((it) => it !== 'all'),
          groupIds,
          {
            description,
            calendarId,
            attributes: {},
          },
        );
        break;
      case 'json':
      default:
        showReport();
        break;
    }
  };

  return (
    <div className={classes.filter}>
      {deviceType !== 'none' && (
        <div className={classes.filterItem}>
          <Typography
            sx={{
              fontSize: '0.75rem',
              fontWeight: 700,
              mb: 1,
              letterSpacing: '0.05em',
              color: theme.palette.text.secondary,
            }}
          >
            {t(deviceType === 'multiple' ? 'deviceTitle' : 'reportDevice').toUpperCase()}
          </Typography>
          <SelectField
            data={
              deviceType === 'multiple' ? deviceList : deviceList.filter((it) => it.id !== 'all')
            }
            value={deviceType === 'multiple' ? deviceIds : deviceIds.find(() => true)}
            allValue="all"
            onChange={(e) => {
              const values =
                deviceType === 'multiple' ? e.target.value : [e.target.value].filter((id) => id);
              updateReportParams(searchParams, setSearchParams, 'deviceId', values);
            }}
            multiple={deviceType === 'multiple'}
            singleLine={deviceType === 'multiple'}
            size="small"
            fullWidth
            sx={{
              backgroundColor: theme.palette.mode === 'dark' ? '#2f2f2f' : '#f5f7f5',
              borderRadius: '4px',
              '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
            }}
          />
        </div>
      )}
      {deviceType === 'multiple' && (
        <div className={classes.filterItem}>
          <Typography
            sx={{
              fontSize: '0.75rem',
              fontWeight: 700,
              mb: 1,
              letterSpacing: '0.05em',
              color: theme.palette.text.secondary,
            }}
          >
            {t('settingsGroups').toUpperCase()}
          </Typography>
          <SelectField
            data={groupList}
            value={groupIds}
            onChange={(e) => {
              const values = e.target.value;
              updateReportParams(searchParams, setSearchParams, 'groupId', values);
            }}
            multiple
            singleLine
            size="small"
            fullWidth
            sx={{
              backgroundColor: theme.palette.mode === 'dark' ? '#2f2f2f' : '#f5f7f5',
              borderRadius: '4px',
              '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
            }}
          />
        </div>
      )}
      {selectedOption !== 'schedule' ? (
        <>
          <div className={classes.filterItem}>
            <Typography
              sx={{
                fontSize: '0.75rem',
                fontWeight: 700,
                mb: 1,
                letterSpacing: '0.05em',
                color: theme.palette.text.secondary,
              }}
            >
              {t('reportPeriod').toUpperCase()}
            </Typography>
            <FormControl fullWidth size="small">
              <Select
                value={period}
                size="small"
                onChange={(e) => setPeriod(e.target.value)}
                sx={{
                  backgroundColor: theme.palette.mode === 'dark' ? '#2f2f2f' : '#f5f7f5',
                  borderRadius: '4px',
                  '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                }}
              >
                <MenuItem value="today">{t('reportToday')}</MenuItem>
                <MenuItem value="yesterday">{t('reportYesterday')}</MenuItem>
                <MenuItem value="thisWeek">{t('reportThisWeek')}</MenuItem>
                <MenuItem value="previousWeek">{t('reportPreviousWeek')}</MenuItem>
                <MenuItem value="thisMonth">{t('reportThisMonth')}</MenuItem>
                <MenuItem value="previousMonth">{t('reportPreviousMonth')}</MenuItem>
                <MenuItem value="custom">{t('reportCustom')}</MenuItem>
              </Select>
            </FormControl>
          </div>
          {period === 'custom' && (
            <div className={classes.filterItem}>
              <Typography
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  mb: 1,
                  letterSpacing: '0.05em',
                  color: theme.palette.text.secondary,
                }}
              >
                {t('reportFrom').toUpperCase()}
              </Typography>
              <TextField
                type="datetime-local"
                value={customFrom}
                size="small"
                onChange={(e) => setCustomFrom(e.target.value)}
                fullWidth
                sx={{
                  backgroundColor: theme.palette.mode === 'dark' ? '#2f2f2f' : '#f5f7f5',
                  borderRadius: '4px',
                  '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                }}
              />
            </div>
          )}
          {period === 'custom' && (
            <div className={classes.filterItem}>
              <Typography
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  mb: 1,
                  letterSpacing: '0.05em',
                  color: theme.palette.text.secondary,
                }}
              >
                {t('reportTo').toUpperCase()}
              </Typography>
              <TextField
                type="datetime-local"
                value={customTo}
                size="small"
                onChange={(e) => setCustomTo(e.target.value)}
                fullWidth
                sx={{
                  backgroundColor: theme.palette.mode === 'dark' ? '#2f2f2f' : '#f5f7f5',
                  borderRadius: '4px',
                  '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                }}
              />
            </div>
          )}
        </>
      ) : (
        <>
          <div className={classes.filterItem}>
            <Typography
              sx={{
                fontSize: '0.75rem',
                fontWeight: 700,
                mb: 1,
                letterSpacing: '0.05em',
                color: theme.palette.text.secondary,
              }}
            >
              {t('sharedDescription').toUpperCase()}
            </Typography>
            <TextField
              value={description || ''}
              onChange={(event) => setDescription(event.target.value)}
              size="small"
              fullWidth
              sx={{
                backgroundColor: theme.palette.mode === 'dark' ? '#2f2f2f' : '#f5f7f5',
                borderRadius: '4px',
                '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
              }}
            />
          </div>
          <div className={classes.filterItem}>
            <Typography
              sx={{
                fontSize: '0.75rem',
                fontWeight: 700,
                mb: 1,
                letterSpacing: '0.05em',
                color: theme.palette.text.secondary,
              }}
            >
              {t('sharedCalendar').toUpperCase()}
            </Typography>
            <SelectField
              value={calendarId}
              onChange={(event) => setCalendarId(Number(event.target.value))}
              endpoint="/api/calendars"
              size="small"
              fullWidth
              sx={{
                backgroundColor: theme.palette.mode === 'dark' ? '#2f2f2f' : '#f5f7f5',
                borderRadius: '4px',
                '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
              }}
            />
          </div>
        </>
      )}
      {children}
      <div className={classes.filterItem}>
        {Object.keys(options).length === 1 ? (
          <Button
            fullWidth
            variant="contained"
            disabled={disabled}
            onClick={onClick}
            sx={{
              background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
              color: '#ffffff !important',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '0.9rem',
              height: '40px',
              textTransform: 'none',
              fontFamily: "'Poppins', sans-serif",
              '&:disabled': {
                opacity: 0.5,
                background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
                color: 'rgba(255, 255, 255, 0.8) !important',
              },
            }}
            endIcon={<SearchIcon sx={{ color: 'inherit' }} />}
          >
            {t(loading ? 'sharedLoading' : 'reportShow')}
          </Button>
        ) : (
          <SplitButton
            fullWidth
            variant="contained"
            disabled={disabled}
            onClick={onClick}
            selected={selectedOption}
            setSelected={onSelected}
            options={options}
            sx={{
              height: '40px',
              borderRadius: '8px',
              boxShadow: 'none',
              alignItems: 'stretch',
              '& .MuiButton-root': {
                height: '100%',
                background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
                color: '#ffffff !important',
                fontWeight: 700,
                fontSize: '0.9rem',
                textTransform: 'none',
                fontFamily: "'Poppins', sans-serif",
                border: 'none',
                '&:disabled': {
                  opacity: 0.5,
                  background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
                  color: 'rgba(255, 255, 255, 0.8) !important',
                },
              },
              '& .MuiButton-root:hover': {
                opacity: 0.9,
                border: 'none',
              },
              '& .MuiButtonGroup-grouped:not(:last-of-type)': {
                borderRight: '1px solid rgba(255,255,255,0.2)',
              },
            }}
            endIcon={<SearchIcon sx={{ color: 'inherit' }} />}
          />
        )}
      </div>
    </div>
  );
};

export default ReportFilter;
