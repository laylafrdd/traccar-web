import { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import {
  useMediaQuery,
  Table,
  TableRow,
  TableCell,
  TableHead,
  TableBody,
  Button,
  FormControlLabel,
  Switch,
  Box,
  Typography,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  Chip,
  Pagination,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import LinkIcon from '@mui/icons-material/Link';
import RotateLeftIcon from '@mui/icons-material/RotateLeft';
import { useTheme } from '@mui/material/styles';
import { useAsyncTask } from '../reactHelper';
import { useTranslation } from '../common/components/LocalizationProvider';
import PageLayout from '../common/components/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import CollectionActions from './components/CollectionActions';
import TableShimmer from '../common/components/TableShimmer';
import { formatAddress, formatTime } from '../common/util/formatter';
import { useDeviceReadonly, useManager, useRestriction } from '../common/util/permissions';
import { usePreference } from '../common/util/preferences';
import DeviceUsersValue from './components/DeviceUsersValue';
import usePersistedState from '../common/util/usePersistedState';
import fetchOrThrow from '../common/util/fetchOrThrow';
import AddressValue from '../common/components/AddressValue';
import exportExcel from '../common/util/exportExcel';
import DeviceDialog from './components/DeviceDialog';
import DeviceConnectionsDialog from './components/DeviceConnectionsDialog';

const DevicesPage = () => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const location = useLocation();
  const t = useTranslation();

  const isDataManagementPath =
    /^\/settings\/(devices|groups|drivers|users|calendars|attributes|maintenances|commands)\/?$/.test(
      location.pathname,
    );
  const defaultLayout = isDataManagementPath ? 'main' : 'settings';
  const passedLayout = location.state?.layout;
  const currentLayout =
    passedLayout || window.sessionStorage.getItem('currentLayout') || defaultLayout;
  const isSettingsLayout = currentLayout === 'settings';

  const groups = useSelector((state) => state.groups.items);
  const manager = useManager();
  const deviceReadonly = useDeviceReadonly();
  const readonly = useRestriction('readonly');
  const coordinateFormat = usePreference('coordinateFormat');
  const positions = useSelector((state) => state.session.positions);

  const [timestamp, setTimestamp] = useState(() => Date.now());
  const [items, setItems] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAll, setShowAll] = usePersistedState('showAllDevices', false);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDeviceId, setEditDeviceId] = useState(null);
  const [connectionsOpen, setConnectionsOpen] = useState(false);
  const [connectionsDeviceId, setConnectionsDeviceId] = useState(null);
  const [resetDeviceId, setResetDeviceId] = useState(null);

  const handleOpenAdd = () => {
    setEditDeviceId(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (id) => {
    setEditDeviceId(id);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditDeviceId(null);
  };

  const handleDialogSaved = () => {
    setTimestamp(Date.now());
    handleDialogClose();
  };

  useAsyncTask(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ all: showAll });
      const response = await fetchOrThrow(`/api/devices?${query.toString()}`);
      setItems(await response.json());
    } finally {
      setLoading(false);
    }
    // timestamp is a deliberate force-refresh trigger set after create/edit/delete
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [timestamp, showAll]);

  const filteredItems = useMemo(() => {
    return items
      .filter((u) => {
        if (statusFilter === 'online') return u.status === 'online';
        if (statusFilter === 'offline') return u.status === 'offline';
        return true;
      })
      .filter((item) => {
        const keyword = searchKeyword.toLowerCase();
        return (
          item.name?.toLowerCase().includes(keyword) ||
          item.uniqueId?.toLowerCase().includes(keyword) ||
          item.phone?.toLowerCase().includes(keyword)
        );
      });
  }, [items, searchKeyword, statusFilter]);

  const paginatedItems = useMemo(() => {
    const startIndex = (page - 1) * rowsPerPage;
    return filteredItems.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredItems, page]);

  const handleExport = async () => {
    const data = filteredItems.map((item) => ({
      [t('sharedName')]: item.name,
      [t('deviceIdentifier')]: item.uniqueId,
      [t('groupParent')]: item.groupId ? groups[item.groupId]?.name : null,
      [t('sharedPhone')]: item.phone,
      [t('deviceModel')]: item.model,
      [t('deviceContact')]: item.contact,
      [t('userExpirationTime')]: formatTime(item.expirationTime, 'date'),
      [t('deviceStatus')]: item.status,
      [t('deviceLastUpdate')]: formatTime(item.lastUpdate, 'minutes'),
      [t('positionAddress')]: positions[item.id]
        ? formatAddress(positions[item.id], coordinateFormat)
        : '',
    }));
    const sheets = new Map();
    sheets.set(t('deviceTitle'), data);
    await exportExcel(t('deviceTitle'), 'devices.xlsx', sheets, theme);
  };

  const actionConnections = {
    key: 'connections',
    title: t('sharedConnections'),
    icon: <LinkIcon fontSize="small" />,
    handler: (deviceId) => {
      setConnectionsDeviceId(deviceId);
      setConnectionsOpen(true);
    },
  };

  const actionResetDistance = {
    key: 'resetDistance',
    title: t('sharedResetDistance'),
    icon: <RotateLeftIcon fontSize="small" />,
    handler: (deviceId) => {
      setResetDeviceId(deviceId);
    },
  };

  const handleResetConfirm = async () => {
    if (!resetDeviceId) return;
    const position = positions[resetDeviceId];
    const resetItem = {
      deviceId: resetDeviceId,
      hours: position?.attributes?.hours || 0,
      totalDistance: 0,
    };
    await fetchOrThrow(`/api/devices/${resetDeviceId}/accumulators`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(resetItem),
    });
    setResetDeviceId(null);
  };

  return (
    <PageLayout
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'sharedDevice']}
      action={
        !isSettingsLayout &&
        !readonly &&
        !deviceReadonly && (
          <Button
            variant="contained"
            startIcon={<img src="/icon/add.png" alt="" style={{ width: '20px', height: '20px' }} />}
            onClick={handleOpenAdd}
            sx={{
              background: 'linear-gradient(90deg, #104437 0%, #129661 100%)',
              '&:hover': { background: 'linear-gradient(90deg, #0b3027 0%, #0f7a4e 100%)' },
              borderRadius: '12px',
              textTransform: 'none',
              padding: '12px 24px',
              fontWeight: 600,
              letterSpacing: '0.06em',
              fontFamily: 'Poppins',
              boxShadow: '0 4px 12px rgba(16, 68, 55, 0.2)',
              whiteSpace: 'nowrap',
            }}
          >
            Add New GPS
          </Button>
        )
      }
    >
      <Box sx={{ p: 3, pt: isSettingsLayout ? 1 : 3, minHeight: '100%' }}>
        {isSettingsLayout && (
          <Box
            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}
          >
            <Typography
              sx={{
                fontSize: '1.4rem',
                fontWeight: 800,
                fontFamily: "'Poppins', sans-serif",
                color: '#111',
              }}
            >
              Devices
            </Typography>
            {!readonly && !deviceReadonly && (
              <Button
                variant="contained"
                startIcon={
                  <img src="/icon/add.png" alt="" style={{ width: '16px', height: '16px' }} />
                }
                onClick={handleOpenAdd}
                sx={{
                  background: 'linear-gradient(90deg, #104437 0%, #129661 100%)',
                  '&:hover': { background: 'linear-gradient(90deg, #0b3027 0%, #0f7a4e 100%)' },
                  borderRadius: '12px',
                  textTransform: 'none',
                  padding: '10px 20px',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  fontFamily: "'Poppins', sans-serif",
                  boxShadow: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                Add New GPS
              </Button>
            )}
          </Box>
        )}
        <Paper
          sx={
            isSettingsLayout
              ? {
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: 'none',
                  backgroundColor: '#fff',
                  border: '1px solid #e8ede9',
                }
              : {
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: (theme) =>
                    theme.palette.mode === 'dark'
                      ? '0 4px 20px rgba(0,0,0,0.4)'
                      : '0 4px 20px rgba(0,0,0,0.05)',
                  backgroundColor: (theme) => theme.palette.background.paper,
                  backgroundImage: 'none',
                }
          }
        >
          {/* Controls Bar */}
          <Box
            sx={{
              p: isSettingsLayout ? 2 : 3,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2,
              alignItems: 'center',
              backgroundColor: isSettingsLayout
                ? '#fff'
                : (theme) => (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'white'),
            }}
          >
            <TextField
              placeholder={
                isSettingsLayout
                  ? 'Search Device By Name, Id Or Phone...'
                  : 'Search Devices By Name, ID Or Phone...'
              }
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              size="small"
              sx={{
                width: isSettingsLayout ? '380px' : '450px',
                maxWidth: '100%',
                '& .MuiOutlinedInput-root': {
                  backgroundColor: isSettingsLayout
                    ? '#f9fbf9'
                    : (theme) =>
                        theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f5f7f6',
                  borderRadius: '8px',
                  '& fieldset': { border: 'none' },
                  ...(isSettingsLayout && {
                    fontFamily: "'Poppins', sans-serif",
                    fontSize: '0.85rem',
                  }),
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon
                        sx={{
                          color: isSettingsLayout
                            ? '#aaa'
                            : (theme) => theme.palette.text.secondary,
                          fontSize: isSettingsLayout ? '1.2rem' : undefined,
                        }}
                      />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Box sx={{ flexGrow: 1, display: { xs: 'none', sm: 'block' } }} />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              size="small"
              sx={{
                width: isSettingsLayout ? '140px' : '180px',
                flexGrow: { xs: 1, sm: 0 },
                backgroundColor: isSettingsLayout
                  ? '#f9fbf9'
                  : (theme) =>
                      theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f5f7f6',
                borderRadius: '8px',
                '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                ...(isSettingsLayout && {
                  fontFamily: "'Poppins', sans-serif",
                  fontSize: '0.85rem',
                  color: '#555',
                  fontWeight: 500,
                }),
              }}
            >
              <MenuItem
                sx={
                  isSettingsLayout
                    ? { fontFamily: "'Poppins', sans-serif", fontSize: '0.85rem' }
                    : undefined
                }
                value="all"
              >
                All Status
              </MenuItem>
              <MenuItem
                sx={
                  isSettingsLayout
                    ? { fontFamily: "'Poppins', sans-serif", fontSize: '0.85rem' }
                    : undefined
                }
                value="online"
              >
                Online
              </MenuItem>
              <MenuItem
                sx={
                  isSettingsLayout
                    ? { fontFamily: "'Poppins', sans-serif", fontSize: '0.85rem' }
                    : undefined
                }
                value="offline"
              >
                Offline
              </MenuItem>
            </Select>
            <Button
              variant={isSettingsLayout ? 'outlined' : 'outlined'}
              startIcon={
                <FileDownloadIcon sx={isSettingsLayout ? { color: '#104437' } : undefined} />
              }
              onClick={handleExport}
              sx={
                isSettingsLayout
                  ? {
                      borderRadius: '8px',
                      color: '#555',
                      backgroundColor: '#f9fbf9',
                      textTransform: 'none',
                      fontWeight: 600,
                      fontFamily: "'Poppins', sans-serif",
                      fontSize: '0.85rem',
                      px: 2,
                      border: 'none',
                      flexGrow: { xs: 1, sm: 0 },
                      '&:hover': {
                        backgroundColor: '#e9eaea',
                        border: 'none',
                      },
                    }
                  : {
                      borderRadius: '8px',
                      color: (theme) => theme.palette.text.secondary,
                      borderColor: (theme) =>
                        theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#e0e0e0',
                      textTransform: 'none',
                      fontWeight: 500,
                      px: 3,
                      flexGrow: { xs: 1, sm: 0 },
                      '&:hover': {
                        borderColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : '#ccc',
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#f9f9f9',
                      },
                    }
              }
            >
              {isSettingsLayout ? 'Export To CSV' : 'Export'}
            </Button>
          </Box>

          {/* List/Table Section */}
          <Box sx={{ width: '100%' }}>
            {isDesktop ? (
              <Box sx={{ overflowX: 'auto', width: '100%' }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#104437' }}>
                      <TableCell
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          py: isSettingsLayout ? 1.5 : 2,
                          pl: 4,
                          borderBottom: isSettingsLayout ? 'none' : undefined,
                          fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
                        }}
                      >
                        {t('sharedName').toUpperCase()}
                      </TableCell>
                      <TableCell
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          py: isSettingsLayout ? 1.5 : 2,
                          borderBottom: isSettingsLayout ? 'none' : undefined,
                          fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
                        }}
                      >
                        {t('deviceIdentifier').toUpperCase()}
                      </TableCell>
                      <TableCell
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          py: isSettingsLayout ? 1.5 : 2,
                          borderBottom: isSettingsLayout ? 'none' : undefined,
                          fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
                        }}
                      >
                        {t('groupParent').toUpperCase()}
                      </TableCell>
                      <TableCell
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          py: isSettingsLayout ? 1.5 : 2,
                          borderBottom: isSettingsLayout ? 'none' : undefined,
                          fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
                        }}
                      >
                        STATUS
                      </TableCell>
                      <TableCell
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          py: isSettingsLayout ? 1.5 : 2,
                          borderBottom: isSettingsLayout ? 'none' : undefined,
                          fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
                        }}
                      >
                        {t('positionAddress').toUpperCase()}
                      </TableCell>
                      {manager && (
                        <TableCell
                          sx={{
                            color: 'white',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            py: isSettingsLayout ? 1.5 : 2,
                            borderBottom: isSettingsLayout ? 'none' : undefined,
                            fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
                          }}
                        >
                          {t('settingsUsers').toUpperCase()}
                        </TableCell>
                      )}
                      <TableCell
                        align="center"
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          py: isSettingsLayout ? 1.5 : 2,
                          px: 4,
                          borderBottom: isSettingsLayout ? 'none' : undefined,
                          fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
                        }}
                      >
                        ACTIONS
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {!loading ? (
                      paginatedItems.map((item, index) => (
                        <TableRow
                          key={item.id}
                          sx={
                            isSettingsLayout
                              ? {
                                  backgroundColor: index % 2 === 0 ? '#fff' : '#f9fbf9',
                                  '&:hover': { backgroundColor: '#f0f4f2' },
                                }
                              : {
                                  '&:hover': {
                                    backgroundColor: (theme) =>
                                      theme.palette.mode === 'dark'
                                        ? 'rgba(255,255,255,0.02)'
                                        : '#fcfdfc',
                                  },
                                }
                          }
                        >
                          <TableCell
                            sx={{
                              pl: 4,
                              py: isSettingsLayout ? 1.5 : 2.5,
                              fontWeight: 500,
                              color: isSettingsLayout
                                ? '#333'
                                : (theme) => theme.palette.text.primary,
                              borderBottom: isSettingsLayout ? 'none' : undefined,
                              fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
                              fontSize: isSettingsLayout ? '0.85rem' : undefined,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.name}
                          </TableCell>
                          <TableCell
                            sx={{
                              py: isSettingsLayout ? 1.5 : 2.5,
                              color: isSettingsLayout
                                ? '#555'
                                : (theme) => theme.palette.text.secondary,
                              borderBottom: isSettingsLayout ? 'none' : undefined,
                              fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
                              fontSize: isSettingsLayout ? '0.85rem' : undefined,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.uniqueId}
                          </TableCell>
                          <TableCell
                            sx={{
                              py: isSettingsLayout ? 1.5 : 2.5,
                              color: isSettingsLayout
                                ? '#555'
                                : (theme) => theme.palette.text.secondary,
                              borderBottom: isSettingsLayout ? 'none' : undefined,
                              fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
                              fontSize: isSettingsLayout ? '0.85rem' : undefined,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.groupId ? groups[item.groupId]?.name : '-'}
                          </TableCell>
                          <TableCell
                            sx={{
                              py: isSettingsLayout ? 1.5 : 2.5,
                              borderBottom: isSettingsLayout ? 'none' : undefined,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {isSettingsLayout ? (
                              <Typography
                                sx={{
                                  color: '#333',
                                  fontFamily: "'Poppins', sans-serif",
                                  fontSize: '0.85rem',
                                }}
                              >
                                {item.status
                                  ? item.status.charAt(0).toUpperCase() + item.status.slice(1)
                                  : '-'}
                              </Typography>
                            ) : (
                              <Chip
                                label={
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                                    <Box
                                      sx={{
                                        width: 5,
                                        height: 5,
                                        borderRadius: '50%',
                                        backgroundColor:
                                          item.status === 'online' ? '#22C55E' : '#d32f2f',
                                      }}
                                    />
                                    {item.status === 'online' ? 'Online' : 'Offline'}
                                  </Box>
                                }
                                size="small"
                                sx={{
                                  backgroundColor:
                                    item.status === 'online'
                                      ? (theme) =>
                                          theme.palette.mode === 'dark'
                                            ? 'rgba(34, 197, 94, 0.1)'
                                            : '#E8F9EF'
                                      : (theme) =>
                                          theme.palette.mode === 'dark'
                                            ? 'rgba(211, 47, 47, 0.1)'
                                            : '#fff5f5',
                                  color: item.status === 'online' ? '#22C55E' : '#d32f2f',
                                  fontWeight: 500,
                                  fontSize: '0.7rem',
                                  borderRadius: '20px',
                                  border: `1px solid ${item.status === 'online' ? '#22C55E' : (theme) => (theme.palette.mode === 'dark' ? '#d32f2f' : '#ffccd2')}`,
                                  '& .MuiChip-label': { px: 1.5 },
                                }}
                              />
                            )}
                          </TableCell>
                          <TableCell
                            sx={{
                              py: isSettingsLayout ? 1.5 : 2.5,
                              borderBottom: isSettingsLayout ? 'none' : undefined,
                              minWidth: '150px',
                              color: isSettingsLayout ? '#555' : undefined,
                              fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
                              fontSize: isSettingsLayout ? '0.85rem' : undefined,
                            }}
                          >
                            {positions[item.id] ? (
                              <AddressValue
                                latitude={positions[item.id].latitude}
                                longitude={positions[item.id].longitude}
                                originalAddress={positions[item.id]?.address}
                                updateWhenEmpty
                              />
                            ) : (
                              '-'
                            )}
                          </TableCell>
                          {manager && (
                            <TableCell
                              sx={{
                                py: isSettingsLayout ? 1.5 : 2.5,
                                borderBottom: isSettingsLayout ? 'none' : undefined,
                                color: isSettingsLayout ? '#555' : undefined,
                                fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
                                fontSize: isSettingsLayout ? '0.85rem' : undefined,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              <DeviceUsersValue deviceId={item.id} />
                            </TableCell>
                          )}
                          <TableCell
                            align="center"
                            sx={{
                              px: 4,
                              py: isSettingsLayout ? 1.5 : 2.5,
                              borderBottom: isSettingsLayout ? 'none' : undefined,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <CollectionActions
                              itemId={item.id}
                              editPath="/settings/device"
                              endpoint="devices"
                              onReload={() => setTimestamp(Date.now())}
                              customActions={[actionResetDistance, actionConnections]}
                              readonly={deviceReadonly}
                              onEdit={handleOpenEdit}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableShimmer columns={manager ? 7 : 6} endAction />
                    )}
                  </TableBody>
                </Table>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 2 }}>
                {!loading ? (
                  paginatedItems.map((item) => (
                    <Paper
                      key={item.id}
                      sx={{
                        p: 2,
                        borderRadius: '12px',
                        border: '1px solid #eee',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <Typography
                          sx={{
                            fontWeight: 600,
                            fontSize: '0.95rem',
                            fontFamily: "'Poppins', sans-serif",
                          }}
                        >
                          {item.name}
                        </Typography>
                        <Chip
                          label={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                              <Box
                                sx={{
                                  width: 5,
                                  height: 5,
                                  borderRadius: '50%',
                                  backgroundColor: item.status === 'online' ? '#22C55E' : '#d32f2f',
                                }}
                              />
                              {item.status === 'online' ? 'Online' : 'Offline'}
                            </Box>
                          }
                          size="small"
                          sx={{
                            backgroundColor:
                              item.status === 'online'
                                ? (theme) =>
                                    theme.palette.mode === 'dark'
                                      ? 'rgba(34, 197, 94, 0.1)'
                                      : '#E8F9EF'
                                : (theme) =>
                                    theme.palette.mode === 'dark'
                                      ? 'rgba(211, 47, 47, 0.1)'
                                      : '#fff5f5',
                            color: item.status === 'online' ? '#22C55E' : '#d32f2f',
                            fontWeight: 500,
                            fontSize: '0.7rem',
                            borderRadius: '20px',
                            border: `1px solid ${item.status === 'online' ? '#22C55E' : (theme) => (theme.palette.mode === 'dark' ? '#d32f2f' : '#ffccd2')}`,
                            '& .MuiChip-label': { px: 1.5 },
                          }}
                        />
                      </Box>
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: 1.5,
                          mt: 1,
                          mb: 0.5,
                        }}
                      >
                        <Box>
                          <Typography
                            sx={{
                              fontSize: '0.7rem',
                              color: '#888',
                              fontWeight: 600,
                              fontFamily: "'Poppins', sans-serif",
                              letterSpacing: '0.03em',
                            }}
                          >
                            ID
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '0.85rem',
                              color: '#444',
                              fontFamily: "'Poppins', sans-serif",
                              wordBreak: 'break-all',
                              lineHeight: 1.2,
                            }}
                          >
                            {item.uniqueId}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            sx={{
                              fontSize: '0.7rem',
                              color: '#888',
                              fontWeight: 600,
                              fontFamily: "'Poppins', sans-serif",
                              letterSpacing: '0.03em',
                            }}
                          >
                            GROUP
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '0.85rem',
                              color: '#444',
                              fontFamily: "'Poppins', sans-serif",
                              wordBreak: 'break-word',
                              lineHeight: 1.2,
                            }}
                          >
                            {item.groupId ? groups[item.groupId]?.name : '-'}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ mt: 1, backgroundColor: '#f9f9f9', p: 1.5, borderRadius: '8px' }}>
                        <Typography
                          sx={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: '#888',
                            mb: 0.5,
                            fontFamily: "'Poppins', sans-serif",
                          }}
                        >
                          {t('positionAddress').toUpperCase()}
                        </Typography>
                        <Box
                          sx={{
                            fontSize: '0.85rem',
                            color: '#444',
                            fontFamily: "'Poppins', sans-serif",
                          }}
                        >
                          {positions[item.id] ? (
                            <AddressValue
                              latitude={positions[item.id].latitude}
                              longitude={positions[item.id].longitude}
                              originalAddress={positions[item.id]?.address}
                              updateWhenEmpty
                            />
                          ) : (
                            '-'
                          )}
                        </Box>
                      </Box>
                      {manager && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <Typography
                            sx={{
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              color: '#888',
                              fontFamily: "'Poppins', sans-serif",
                            }}
                          >
                            {t('settingsUsers').toUpperCase()}:
                          </Typography>
                          <Typography
                            sx={{ fontSize: '0.85rem', fontFamily: "'Poppins', sans-serif" }}
                          >
                            <DeviceUsersValue deviceId={item.id} />
                          </Typography>
                        </Box>
                      )}
                      <Box
                        sx={{
                          mt: 1,
                          display: 'flex',
                          justifyContent: 'flex-end',
                          borderTop: '1px solid #f0f0f0',
                          pt: 1.5,
                        }}
                      >
                        <CollectionActions
                          itemId={item.id}
                          editPath="/settings/device"
                          endpoint="devices"
                          onReload={() => setTimestamp(Date.now())}
                          customActions={[actionResetDistance, actionConnections]}
                          readonly={deviceReadonly}
                          onEdit={handleOpenEdit}
                        />
                      </Box>
                    </Paper>
                  ))
                ) : (
                  <TableShimmer columns={1} endAction />
                )}
              </Box>
            )}
          </Box>

          {/* Pagination Footer */}
          <Box
            sx={{
              p: isSettingsLayout ? 3 : 4,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: isSettingsLayout ? '#fff' : undefined,
              borderTop: isSettingsLayout ? 'none' : '1px solid',
              borderColor: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#eee',
            }}
          >
            <Typography
              sx={{
                fontSize: '0.85rem',
                color: isSettingsLayout ? '#888' : (theme) => theme.palette.text.secondary,
                fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : undefined,
              }}
            >
              Menampilkan {filteredItems.length === 0 ? 0 : (page - 1) * rowsPerPage + 1} sampai{' '}
              {Math.min(filteredItems.length, page * rowsPerPage)} dari {filteredItems.length} entri
              data
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              {manager && (
                <FormControlLabel
                  control={
                    <Switch
                      checked={showAll}
                      onChange={(e) => setShowAll(e.target.checked)}
                      size="small"
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': { color: '#104437' },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: '#104437',
                        },
                      }}
                    />
                  }
                  label={t('notificationAlways')}
                  labelPlacement="start"
                  sx={{
                    '& .MuiTypography-root': {
                      fontSize: '0.85rem',
                      color: (theme) => theme.palette.text.secondary,
                    },
                  }}
                />
              )}
              <Pagination
                count={Math.ceil(filteredItems.length / rowsPerPage)}
                page={page}
                onChange={(e, v) => setPage(v)}
                shape="rounded"
                sx={{
                  '& .MuiPaginationItem-root': {
                    borderRadius: isSettingsLayout ? '4px' : '8px',
                    border: '1px solid',
                    borderColor: isSettingsLayout
                      ? '#e8ede9'
                      : (theme) =>
                          theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#e0e0e0',
                    backgroundColor: isSettingsLayout
                      ? '#fff'
                      : (theme) =>
                          theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'white',
                    color: isSettingsLayout ? '#888' : (theme) => theme.palette.text.secondary,
                    fontFamily: isSettingsLayout ? "'Poppins', sans-serif" : 'Poppins',
                    fontWeight: isSettingsLayout ? 600 : 500,
                    minWidth: isSettingsLayout ? '28px' : '30px',
                    height: isSettingsLayout ? '28px' : '30px',
                    fontSize: '0.8rem',
                    '&:hover': {
                      backgroundColor: '#f5f5f5',
                    },
                    '&.Mui-selected': {
                      backgroundColor: '#104437',
                      color: 'white',
                      border: 'none',
                      '&:hover': {
                        backgroundColor: isSettingsLayout ? '#0a3026' : '#0c3d37',
                      },
                    },
                    '& .MuiPaginationItem-icon': {
                      color: isSettingsLayout ? '#888' : '#999',
                    },
                  },
                }}
              />
            </Box>
          </Box>
        </Paper>
      </Box>

      {/* Modal Add/Edit Device */}
      <DeviceDialog
        open={dialogOpen}
        deviceId={editDeviceId}
        onClose={handleDialogClose}
        onSaved={handleDialogSaved}
      />
      <DeviceConnectionsDialog
        open={connectionsOpen}
        deviceId={connectionsDeviceId}
        onClose={() => setConnectionsOpen(false)}
      />
      <Dialog open={!!resetDeviceId} onClose={() => setResetDeviceId(null)}>
        <DialogTitle>{t('sharedResetDistance')}</DialogTitle>
        <DialogContent>{t('sharedResetDistanceConfirm')}</DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDeviceId(null)}>{t('sharedCancel')}</Button>
          <Button color="secondary" variant="contained" onClick={handleResetConfirm}>
            {t('sharedResetDistance')}
          </Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
};

export default DevicesPage;
