import { useState, useMemo } from 'react';
import { useTheme } from '@mui/material/styles';
import {
  useMediaQuery,
  Table,
  TableRow,
  TableCell,
  TableHead,
  TableBody,
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  InputAdornment,
  Pagination,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useAsyncTask } from '../reactHelper';
import { useTranslation } from '../common/components/LocalizationProvider';
import PageLayout from '../common/components/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import CollectionActions from './components/CollectionActions';
import TableShimmer from '../common/components/TableShimmer';
import fetchOrThrow from '../common/util/fetchOrThrow';
import DriverDialog from './components/DriverDialog';

const DriversPage = () => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const t = useTranslation();

  const [timestamp, setTimestamp] = useState(() => Date.now());
  const [items, setItems] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDriverId, setEditDriverId] = useState(null);

  const handleOpenAdd = () => {
    setEditDriverId(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (id) => {
    setEditDriverId(id);
    setDialogOpen(true);
  };

  const handleDialogSaved = () => {
    setTimestamp(Date.now());
    setDialogOpen(false);
    setEditDriverId(null);
  };

  useAsyncTask(async () => {
    setLoading(true);
    try {
      const response = await fetchOrThrow('/api/drivers');
      setItems(await response.json());
    } finally {
      setLoading(false);
    }
    // timestamp is a deliberate force-refresh trigger set after create/edit/delete
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [timestamp]);

  const filteredItems = useMemo(() => {
    return items.filter(
      (item) =>
        item.name?.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        item.uniqueId?.toLowerCase().includes(searchKeyword.toLowerCase()),
    );
  }, [items, searchKeyword]);

  const paginatedItems = useMemo(() => {
    const startIndex = (page - 1) * rowsPerPage;
    return filteredItems.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredItems, page]);

  return (
    <PageLayout
      menu={<SettingsMenu />}
      breadcrumbs={['settingsTitle', 'sharedDrivers']}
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
            letterSpacing: '0.5px',
            fontFamily: 'Poppins',
            boxShadow: '0 4px 12px rgba(16, 68, 55, 0.2)',
            whiteSpace: 'nowrap',
          }}
        >
          Add New Driver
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
              placeholder="Search Drivers By Name Or ID..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              size="small"
              sx={{
                width: { xs: '100%', sm: '450px' },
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
            <Box sx={{ flexGrow: 1, display: { xs: 'none', sm: 'block' } }} />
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
                        {t('sharedName').toUpperCase()}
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
                        {t('deviceIdentifier').toUpperCase()}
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
                            {item.uniqueId}
                          </TableCell>
                          <TableCell align="center" sx={{ px: 4, py: 2.5 }}>
                            <CollectionActions
                              itemId={item.id}
                              editPath="/settings/driver"
                              endpoint="drivers"
                              onReload={() => setTimestamp(Date.now())}
                              onEdit={handleOpenEdit}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableShimmer columns={3} endAction />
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
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography
                          sx={{
                            fontWeight: 600,
                            fontSize: '0.95rem',
                            fontFamily: "'Poppins', sans-serif",
                          }}
                        >
                          {item.name}
                        </Typography>
                      </Box>
                      <Box sx={{ mt: 0.5 }}>
                        <Typography
                          sx={{
                            fontSize: '0.75rem',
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
                          editPath="/settings/driver"
                          endpoint="drivers"
                          onReload={() => setTimestamp(Date.now())}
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
              p: { xs: 2, sm: 4 },
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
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
                textAlign: { xs: 'center', sm: 'left' },
              }}
            >
              Showing {Math.min(filteredItems.length, (page - 1) * rowsPerPage + 1)} to{' '}
              {Math.min(filteredItems.length, page * rowsPerPage)} of {filteredItems.length} entries
            </Typography>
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
        </Paper>
      </Box>

      {/* Driver Dialog */}
      <DriverDialog
        open={dialogOpen}
        driverId={editDriverId}
        onClose={() => setDialogOpen(false)}
        onSaved={handleDialogSaved}
      />
    </PageLayout>
  );
};

export default DriversPage;
