import { useState } from 'react';
import {
  Table,
  TableRow,
  TableCell,
  TableHead,
  TableBody,
  TableContainer,
  Paper,
  Box,
  Typography,
  Pagination,
  PaginationItem,
  Button,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import AddIcon from '@mui/icons-material/Add';
import { useAsyncTask } from '../reactHelper';
import { prefixString } from '../common/util/stringUtils';
import { useTranslation } from '../common/components/LocalizationProvider';
import PageLayout from '../common/components/PageLayout';
import SettingsMenu from './components/SettingsMenu';
import CollectionActions from './components/CollectionActions';
import TableShimmer from '../common/components/TableShimmer';
import SearchHeader from './components/SearchHeader';
import useSettingsStyles from './common/useSettingsStyles';
import fetchOrThrow from '../common/util/fetchOrThrow';
import NotificationDialog from './components/NotificationDialog';

// PST custom pages filter loaded items client-side. Upstream's SearchHeader no
// longer exports filterByKeyword (it now drives server-side keyword search), so
// keep the original client-side matcher local to this page.
const filterByKeyword = (keyword) => (item) =>
  !keyword || JSON.stringify(item).toLowerCase().includes(keyword.toLowerCase());

const useStyles = makeStyles()((theme) => ({
  root: {
    padding: theme.spacing(3, 4),
  },
  title: {
    fontSize: '1.25rem',
    fontWeight: 700,
    marginBottom: theme.spacing(3),
    fontFamily: "'Poppins', sans-serif",
    color: '#111',
  },
  tableContainer: {
    borderRadius: '8px',
    boxShadow: 'none',
    border: '1px solid #eee',
    overflow: 'hidden',
  },
  tableHead: {
    backgroundColor: '#104437',
  },
  headerCell: {
    color: '#fff !important',
    fontWeight: 600,
    textTransform: 'uppercase',
    fontSize: '0.8rem',
    fontFamily: "'Poppins', sans-serif",
    borderBottom: 'none',
  },
  row: {
    '&:nth-of-type(even)': {
      backgroundColor: '#f8f9fa',
    },
    '&:hover': {
      backgroundColor: 'rgba(0, 0, 0, 0.02) !important',
    },
  },
  cell: {
    fontSize: '0.85rem',
    color: '#333',
    fontFamily: "'Poppins', sans-serif",
    padding: '16px',
    borderBottom: '1px solid #eee',
  },
  statusYes: {
    color: '#28a745',
    fontWeight: 600,
  },
  statusNo: {
    color: '#dc3545',
    fontWeight: 600,
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing(2, 3),
    borderTop: '1px solid #eee',
    backgroundColor: '#fff',
  },
  footerText: {
    fontSize: '0.8rem',
    color: '#999',
    fontFamily: "'Poppins', sans-serif",
  },
  pagination: {
    '& .MuiPagination-ul': {
      gap: '4px',
    },
    '& .MuiPaginationItem-root': {
      fontFamily: "'Poppins', sans-serif",
      fontSize: '0.7rem',
      fontWeight: 500,
      minWidth: '24px',
      height: '24px',
      borderRadius: '3px',
      border: '1px solid #e0e0e0',
      color: '#444',
      margin: 0,
      transition: 'all 0.2s',
      '&.Mui-selected': {
        backgroundColor: '#104437 !important',
        color: '#fff !important',
        borderColor: '#104437',
        '&:hover': {
          backgroundColor: '#0b3027 !important',
        },
      },
      '&.MuiPaginationItem-previousNext': {
        color: '#bbb',
        '&:hover': {
          backgroundColor: 'rgba(0,0,0,0.04)',
          borderColor: '#ccc',
        },
      },
      '&:hover': {
        backgroundColor: 'rgba(0,0,0,0.02)',
        borderColor: '#ccc',
      },
    },
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    border: '1px solid #eee',
    padding: theme.spacing(2),
    marginBottom: theme.spacing(2),
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(1),
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '1px solid #f0f0f0',
    paddingBottom: theme.spacing(1),
    marginBottom: theme.spacing(1),
  },
  cardTitle: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#111',
    lineHeight: 1.2,
  },
  cardItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  cardLabel: {
    fontSize: '0.72rem',
    fontWeight: 800,
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  cardValue: {
    fontSize: '0.85rem',
    color: '#333',
    fontWeight: 500,
  },
  cardActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: theme.spacing(1),
    paddingTop: theme.spacing(1),
    borderTop: '1px solid #f0f0f0',
  },
}));

const NotificationsPage = () => {
  const { classes: settingsClasses } = useSettingsStyles();
  const { classes } = useStyles();
  const t = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [timestamp, setTimestamp] = useState(() => Date.now());
  const [items, setItems] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(false);

  const [rowsPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useAsyncTask(async () => {
    setLoading(true);
    try {
      const response = await fetchOrThrow('/api/notifications');
      setItems(await response.json());
    } finally {
      setLoading(false);
    }
    // timestamp is a deliberate force-refresh trigger set after create/edit/delete
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [timestamp]);

  const handleEdit = (id) => {
    setEditingId(id);
    setDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingId(null);
    setDialogOpen(true);
  };

  const handleSaved = () => {
    setDialogOpen(false);
    setTimestamp(Date.now());
  };

  const filteredItems = items.filter(filterByKeyword(searchKeyword));
  const paginatedItems = filteredItems.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const formatList = (prefix, value) => {
    if (value) {
      return value
        .split(/[, ]+/)
        .filter(Boolean)
        .map((it) => t(prefixString(prefix, it)))
        .join(', ');
    }
    return '';
  };

  return (
    <PageLayout menu={<SettingsMenu />} breadcrumbs={['Map Settings']}>
      <Box className={classes.root}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2,
            mb: { xs: 2, sm: 3 },
          }}
        >
          <Typography className={classes.title} sx={{ mb: 0 }}>
            Notifications
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
            sx={{
              background: 'linear-gradient(90deg, #104437 0%, #129661 100%)',
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              fontFamily: "'Poppins', sans-serif",
              padding: '8px 24px',
              '&:hover': {
                background: 'linear-gradient(90deg, #0b3027 0%, #108556 100%)',
              },
            }}
          >
            Add Notification
          </Button>
        </Box>

        <SearchHeader keyword={searchKeyword} setKeyword={setSearchKeyword} />

        {isMobile ? (
          <Box sx={{ mt: 2 }}>
            {!loading ? (
              paginatedItems.map((item) => (
                <Box key={item.id} className={classes.card}>
                  <Box className={classes.cardHeader}>
                    <Typography className={classes.cardTitle}>{item.description}</Typography>
                    <span
                      className={item.always ? classes.statusYes : classes.statusNo}
                      style={{ fontSize: '0.75rem' }}
                    >
                      {item.always ? 'Always' : 'Not Always'}
                    </span>
                  </Box>
                  <Box className={classes.cardItem}>
                    <Typography className={classes.cardLabel}>{t('notificationType')}</Typography>
                    <Typography className={classes.cardValue}>
                      {t(prefixString('event', item.type))}
                    </Typography>
                  </Box>
                  {item.attributes.alarms && (
                    <Box className={classes.cardItem}>
                      <Typography className={classes.cardLabel}>{t('sharedAlarms')}</Typography>
                      <Typography className={classes.cardValue}>
                        {formatList('alarm', item.attributes.alarms)}
                      </Typography>
                    </Box>
                  )}
                  {item.notificators && (
                    <Box className={classes.cardItem}>
                      <Typography className={classes.cardLabel}>
                        {t('notificationNotificators')}
                      </Typography>
                      <Typography className={classes.cardValue}>
                        {formatList('notificator', item.notificators)}
                      </Typography>
                    </Box>
                  )}
                  <Box className={classes.cardActions}>
                    <CollectionActions
                      itemId={item.id}
                      editPath="/settings/notification"
                      endpoint="notifications"
                      onReload={() => setTimestamp(Date.now())}
                      onEdit={handleEdit}
                    />
                  </Box>
                </Box>
              ))
            ) : (
              <TableShimmer columns={1} />
            )}

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                mt: 2,
                mb: 4,
                backgroundColor: '#fff',
                padding: 2,
                borderRadius: '8px',
                border: '1px solid #eee',
              }}
            >
              <Pagination
                count={Math.ceil(filteredItems.length / rowsPerPage)}
                page={page}
                onChange={(_, value) => setPage(value)}
                shape="rounded"
                variant="outlined"
                className={classes.pagination}
                renderItem={(item) => (
                  <PaginationItem
                    slots={{ previous: ChevronLeftIcon, next: ChevronRightIcon }}
                    {...item}
                  />
                )}
              />
              <Typography className={classes.footerText} sx={{ textAlign: 'center' }}>
                Showing {filteredItems.length > 0 ? (page - 1) * rowsPerPage + 1 : 0} to{' '}
                {Math.min(page * rowsPerPage, filteredItems.length)} of {filteredItems.length}{' '}
                entries
              </Typography>
            </Box>
          </Box>
        ) : (
          <TableContainer component={Paper} className={classes.tableContainer}>
            <Table>
              <TableHead className={classes.tableHead}>
                <TableRow>
                  <TableCell className={classes.headerCell}>{t('sharedDescription')}</TableCell>
                  <TableCell className={classes.headerCell}>{t('notificationType')}</TableCell>
                  <TableCell className={classes.headerCell}>{t('notificationAlways')}</TableCell>
                  <TableCell className={classes.headerCell}>{t('sharedAlarms')}</TableCell>
                  <TableCell className={classes.headerCell}>
                    {t('notificationNotificators')}
                  </TableCell>
                  <TableCell className={`${classes.headerCell} ${settingsClasses.columnAction}`} />
                </TableRow>
              </TableHead>
              <TableBody>
                {!loading ? (
                  paginatedItems.map((item) => (
                    <TableRow key={item.id} className={classes.row}>
                      <TableCell className={classes.cell}>{item.description}</TableCell>
                      <TableCell className={classes.cell}>
                        {t(prefixString('event', item.type))}
                      </TableCell>
                      <TableCell className={classes.cell}>
                        <span className={item.always ? classes.statusYes : classes.statusNo}>
                          {item.always ? 'Yes' : 'No'}
                        </span>
                      </TableCell>
                      <TableCell className={classes.cell}>
                        {formatList('alarm', item.attributes.alarms)}
                      </TableCell>
                      <TableCell className={classes.cell}>
                        {formatList('notificator', item.notificators)}
                      </TableCell>
                      <TableCell
                        className={`${classes.cell} ${settingsClasses.columnAction}`}
                        padding="none"
                      >
                        <CollectionActions
                          itemId={item.id}
                          editPath="/settings/notification"
                          endpoint="notifications"
                          onReload={() => setTimestamp(Date.now())}
                          onEdit={handleEdit}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableShimmer columns={5} endAction />
                )}
              </TableBody>
            </Table>

            <Box className={classes.footer}>
              <Typography className={classes.footerText}>
                Menampilkan {filteredItems.length > 0 ? (page - 1) * rowsPerPage + 1 : 0} sampai{' '}
                {Math.min(page * rowsPerPage, filteredItems.length)} dari {filteredItems.length}{' '}
                entri data
              </Typography>
              <Pagination
                count={Math.ceil(filteredItems.length / rowsPerPage)}
                page={page}
                onChange={(_, value) => setPage(value)}
                shape="rounded"
                variant="outlined"
                className={classes.pagination}
                renderItem={(item) => (
                  <PaginationItem
                    slots={{ previous: ChevronLeftIcon, next: ChevronRightIcon }}
                    {...item}
                  />
                )}
              />
            </Box>
          </TableContainer>
        )}
      </Box>
      <NotificationDialog
        open={dialogOpen}
        itemId={editingId}
        onClose={() => setDialogOpen(false)}
        onSaved={handleSaved}
      />
    </PageLayout>
  );
};

export default NotificationsPage;
