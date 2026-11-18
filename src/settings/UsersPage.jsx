import { useState, useMemo } from 'react';
import { useTheme } from '@mui/material/styles';
import {
  useMediaQuery,
  Table,
  TableRow,
  TableCell,
  TableHead,
  TableBody,
  Switch,
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  Chip,
  Pagination,
  Paper,
  FormControlLabel,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import LoginIcon from '@mui/icons-material/Login';
import LinkIcon from '@mui/icons-material/Link';
import { useCatch, useAsyncTask } from '../reactHelper';
import { useTranslation } from '../common/components/LocalizationProvider';
import PageLayout from '../common/components/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import CollectionActions from './components/CollectionActions';
import TableShimmer from '../common/components/TableShimmer';
import { useManager } from '../common/util/permissions';
import fetchOrThrow from '../common/util/fetchOrThrow';
import UserDialog from './components/UserDialog';
import UserConnectionsDialog from './components/UserConnectionsDialog';

const UsersPage = () => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const t = useTranslation();
  const manager = useManager();

  const [timestamp, setTimestamp] = useState(() => Date.now());
  const [items, setItems] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editUserId, setEditUserId] = useState(null);
  const [connectionsOpen, setConnectionsOpen] = useState(false);
  const [connectionsUserId, setConnectionsUserId] = useState(null);

  const handleOpenAdd = () => {
    setEditUserId(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (id) => {
    setEditUserId(id);
    setDialogOpen(true);
  };

  const handleOpenConnections = (id) => {
    setConnectionsUserId(id);
    setConnectionsOpen(true);
  };

  const handleDialogSaved = () => {
    setTimestamp(Date.now());
    setDialogOpen(false);
  };

  const handleLogin = useCatch(async (userId) => {
    await fetchOrThrow(`/api/session/${userId}`);
    window.location.replace('/');
  });

  const actionLogin = {
    key: 'login',
    title: t('loginLogin'),
    icon: <LoginIcon fontSize="small" />,
    handler: handleLogin,
  };

  const actionConnections = {
    key: 'connections',
    title: t('sharedConnections'),
    icon: <LinkIcon fontSize="small" />,
    handler: handleOpenConnections,
  };

  useAsyncTask(async () => {
    setLoading(true);
    try {
      const response = await fetchOrThrow('/api/users?excludeAttributes=true');
      setItems(await response.json());
    } finally {
      setLoading(false);
    }
    // timestamp is a deliberate force-refresh trigger set after create/edit/delete
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [timestamp]);

  const filteredItems = useMemo(() => {
    return items
      .filter((u) => temporary || !u.temporary)
      .filter((u) => {
        if (statusFilter === 'active') return !u.disabled;
        if (statusFilter === 'disabled') return u.disabled;
        return true;
      })
      .filter((u) => {
        const keyword = searchKeyword.toLowerCase();
        return u.name?.toLowerCase().includes(keyword) || u.email?.toLowerCase().includes(keyword);
      });
  }, [items, searchKeyword, statusFilter, temporary]);

  const paginatedItems = useMemo(() => {
    const startIndex = (page - 1) * rowsPerPage;
    return filteredItems.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredItems, page]);

  const handleExport = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Name,Username,Status'].join(',') +
      '\n' +
      filteredItems
        .map((u) => `${u.name},${u.email},${u.disabled ? 'Disabled' : 'Active'}`)
        .join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'users_list.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <PageLayout
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'settingsUsers']}
      action={
        <Button
          variant="contained"
          startIcon={<img src="/icon/add.png" alt="" style={{ width: '20px', height: '20px' }} />}
          onClick={handleOpenAdd}
          sx={{
            background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
            '&:hover': { background: 'linear-gradient(90deg, #0c3d37 0%, #0f7a4e 100%)' },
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
          Add New User
        </Button>
      }
    >
      <Box sx={{ p: 3, minHeight: '100%' }}>
        <Paper
          sx={{
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: (theme) =>
              theme.palette.mode === 'dark'
                ? '0 4px 20px rgba(0,0,0,0.4)'
                : '0 4px 20px rgba(0,0,0,0.05)',
            backgroundColor: (theme) => theme.palette.background.paper,
            backgroundImage: 'none',
          }}
        >
          {/* Controls Bar */}
          <Box
            sx={{
              p: isDesktop ? 3 : 2,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2,
              alignItems: 'center',
              backgroundColor: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'white',
            }}
          >
            <TextField
              placeholder="Search Users By Name, Username Or Email..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              size="small"
              sx={{
                width: { xs: '100%', sm: '380px' },
                maxWidth: '100%',
                '& .MuiOutlinedInput-root': {
                  backgroundColor: (theme) =>
                    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f5f7f6',
                  borderRadius: '8px',
                  '& fieldset': { border: 'none' },
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: (theme) => theme.palette.text.secondary }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'block' } }} />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              size="small"
              sx={{
                width: { xs: '100%', sm: '180px' },
                flexGrow: { xs: 1, sm: 0 },
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f5f7f6',
                borderRadius: '8px',
                '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                '& .MuiSelect-select': { fontFamily: 'Poppins', fontSize: '0.9rem' },
              }}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="disabled">Disabled</MenuItem>
            </Select>
            <Button
              variant="outlined"
              startIcon={<FileDownloadIcon />}
              onClick={handleExport}
              sx={{
                borderRadius: '8px',
                color: (theme) => theme.palette.text.secondary,
                borderColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#e0e0e0',
                textTransform: 'none',
                fontWeight: 500,
                fontFamily: 'Poppins',
                px: 3,
                flexGrow: { xs: 1, sm: 0 },
                '&:hover': {
                  borderColor: (theme) =>
                    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : '#ccc',
                  backgroundColor: (theme) =>
                    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f9f9f9',
                },
              }}
            >
              Export To CSV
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
                          py: 2,
                          pl: 4,
                          fontFamily: 'Poppins',
                        }}
                      >
                        NAME
                      </TableCell>
                      <TableCell
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          py: 2,
                          fontFamily: 'Poppins',
                        }}
                      >
                        USERNAME
                      </TableCell>
                      <TableCell
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          py: 2,
                          fontFamily: 'Poppins',
                        }}
                      >
                        PASSWORD
                      </TableCell>
                      <TableCell
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          py: 2,
                          fontFamily: 'Poppins',
                        }}
                      >
                        STATUS
                      </TableCell>
                      <TableCell
                        align="center"
                        sx={{
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          py: 2,
                          px: 4,
                          fontFamily: 'Poppins',
                        }}
                      >
                        ACTIONS
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {!loading ? (
                      paginatedItems.map((item) => (
                        <TableRow
                          key={item.id}
                          sx={{
                            '&:hover': {
                              backgroundColor: (theme) =>
                                theme.palette.mode === 'dark'
                                  ? 'rgba(255,255,255,0.02)'
                                  : '#fcfdfc',
                            },
                          }}
                        >
                          <TableCell
                            sx={{
                              pl: 4,
                              py: 2.5,
                              fontWeight: 500,
                              color: (theme) => theme.palette.text.primary,
                              fontFamily: 'Poppins',
                            }}
                          >
                            {item.name}
                          </TableCell>
                          <TableCell
                            sx={{
                              py: 2.5,
                              color: (theme) => theme.palette.text.secondary,
                              fontFamily: 'Poppins',
                            }}
                          >
                            {item.email}
                          </TableCell>
                          <TableCell
                            sx={{
                              py: 2.5,
                              color: (theme) => theme.palette.text.secondary,
                              opacity: 0.5,
                              letterSpacing: '4px',
                              fontFamily: 'Poppins',
                            }}
                          >
                            ******
                          </TableCell>
                          <TableCell sx={{ py: 2.5 }}>
                            <Chip
                              label={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                                  <Box
                                    sx={{
                                      width: 5,
                                      height: 5,
                                      borderRadius: '50%',
                                      backgroundColor: item.disabled ? '#d32f2f' : '#22C55E',
                                    }}
                                  />
                                  {item.disabled ? 'Disabled' : 'Active'}
                                </Box>
                              }
                              size="small"
                              sx={{
                                backgroundColor: (theme) =>
                                  theme.palette.mode === 'dark'
                                    ? item.disabled
                                      ? 'rgba(211, 47, 47, 0.1)'
                                      : 'rgba(34, 197, 94, 0.1)'
                                    : item.disabled
                                      ? '#fff5f5'
                                      : '#E8F9EF',
                                color: item.disabled ? '#d32f2f' : '#22C55E',
                                fontWeight: 500,
                                fontSize: '0.7rem',
                                borderRadius: '20px',
                                border: `1px solid ${item.disabled ? 'rgba(211, 47, 47, 0.3)' : 'rgba(34, 197, 94, 0.3)'}`,
                                '& .MuiChip-label': { px: 1.5, fontFamily: 'Poppins' },
                              }}
                            />
                          </TableCell>
                          <TableCell align="center" sx={{ px: 4, py: 2.5 }}>
                            <CollectionActions
                              itemId={item.id}
                              editPath="/settings/user"
                              endpoint="users"
                              onReload={() => setTimestamp(Date.now())}
                              onEdit={handleOpenEdit}
                              customActions={
                                manager ? [actionLogin, actionConnections] : [actionConnections]
                              }
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableShimmer columns={5} endAction />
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
                                  backgroundColor: item.disabled ? '#d32f2f' : '#22C55E',
                                }}
                              />
                              {item.disabled ? 'Disabled' : 'Active'}
                            </Box>
                          }
                          size="small"
                          sx={{
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark'
                                ? item.disabled
                                  ? 'rgba(211, 47, 47, 0.1)'
                                  : 'rgba(34, 197, 94, 0.1)'
                                : item.disabled
                                  ? '#fff5f5'
                                  : '#E8F9EF',
                            color: item.disabled ? '#d32f2f' : '#22C55E',
                            fontWeight: 500,
                            fontSize: '0.7rem',
                            borderRadius: '20px',
                            border: `1px solid ${item.disabled ? 'rgba(211, 47, 47, 0.3)' : 'rgba(34, 197, 94, 0.3)'}`,
                            '& .MuiChip-label': { px: 1.5, fontFamily: 'Poppins' },
                          }}
                        />
                      </Box>
                      <Box sx={{ mt: 0.5, display: 'flex', flexDirection: 'column' }}>
                        <Typography
                          sx={{
                            fontSize: '0.75rem',
                            color: '#888',
                            fontWeight: 600,
                            fontFamily: "'Poppins', sans-serif",
                            letterSpacing: '0.03em',
                          }}
                        >
                          USERNAME / EMAIL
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
                          {item.email}
                        </Typography>
                      </Box>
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
                          editPath="/settings/user"
                          endpoint="users"
                          onReload={() => setTimestamp(Date.now())}
                          onEdit={handleOpenEdit}
                          customActions={
                            manager ? [actionLogin, actionConnections] : [actionConnections]
                          }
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
              p: { xs: 2, sm: 4 },
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              gap: 2,
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid',
              borderColor: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#eee',
            }}
          >
            <Typography
              sx={{
                fontSize: '0.85rem',
                color: (theme) => theme.palette.text.secondary,
                fontFamily: 'Poppins',
                textAlign: { xs: 'center', md: 'left' },
              }}
            >
              Showing {Math.min(filteredItems.length, (page - 1) * rowsPerPage + 1)} to{' '}
              {Math.min(filteredItems.length, page * rowsPerPage)} of {filteredItems.length} entries
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: 'center',
                gap: { xs: 2, sm: 3 },
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={temporary}
                    onChange={(e) => setTemporary(e.target.checked)}
                    size="small"
                    sx={{
                      '& .MuiSwitch-switchBase.Mui-checked': { color: '#129661' },
                      '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                        backgroundColor: '#129661',
                      },
                    }}
                  />
                }
                label={t('userTemporary')}
                labelPlacement="start"
                sx={{
                  '& .MuiTypography-root': {
                    fontSize: '0.85rem',
                    color: (theme) => theme.palette.text.secondary,
                    fontFamily: 'Poppins',
                  },
                }}
              />
              <Pagination
                count={Math.ceil(filteredItems.length / rowsPerPage)}
                page={page}
                onChange={(e, v) => setPage(v)}
                shape="rounded"
                sx={{
                  '& .MuiPaginationItem-root': {
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: (theme) =>
                      theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#e0e0e0',
                    backgroundColor: (theme) =>
                      theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'white',
                    color: (theme) => theme.palette.text.secondary,
                    fontFamily: 'Poppins',
                    fontWeight: 500,
                    minWidth: '30px',
                    height: '30px',
                    fontSize: '0.8rem',
                    '&:hover': {
                      backgroundColor: (theme) =>
                        theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#f5f5f5',
                    },
                    '&.Mui-selected': {
                      backgroundColor: '#0F4F48',
                      color: 'white',
                      border: 'none',
                      '&:hover': {
                        backgroundColor: '#0c3d37',
                      },
                    },
                    '& .MuiPaginationItem-icon': {
                      color: (theme) => theme.palette.text.secondary,
                      opacity: 0.5,
                    },
                  },
                }}
              />
            </Box>
          </Box>
        </Paper>
      </Box>

      {/* User Dialog */}
      <UserDialog
        open={dialogOpen}
        userId={editUserId}
        onClose={() => setDialogOpen(false)}
        onSaved={handleDialogSaved}
      />

      {/* Connections Dialog */}
      <UserConnectionsDialog
        open={connectionsOpen}
        userId={connectionsUserId}
        onClose={() => setConnectionsOpen(false)}
      />
    </PageLayout>
  );
};

export default UsersPage;
