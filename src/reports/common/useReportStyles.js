import { makeStyles } from 'tss-react/mui';

export default makeStyles()((theme) => ({
  container: {
    flexGrow: 1,
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  containerMap: {
    flexBasis: 'var(--report-map-height, 25%)',
    flexShrink: 0,
    padding: theme.spacing(2, 3, 0, 3),
    '& > div': {
      borderRadius: '16px',
      overflow: 'hidden',
    },
  },
  containerMain: {
    overflow: 'auto',
    padding: theme.spacing(3),
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(3),
    '& .MuiTable-root': {
      backgroundColor: theme.palette.background.paper,
      borderRadius: '8px',
      overflow: 'hidden',
      borderCollapse: 'separate',
      borderSpacing: 0,
      fontFamily: "'Poppins', sans-serif",
    },
    '& .MuiTableHead-root': {
      backgroundColor: theme.palette.mode === 'dark' ? '#129661' : '#104437', // Adjusted for dark mode
    },
    '& .MuiTableCell-head': {
      color: '#ffffff',
      fontWeight: 600,
      fontSize: '0.8rem',
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
      borderBottom: 'none',
      padding: '16px',
    },
    '& .MuiTableRow-root:nth-of-type(even)': {
      backgroundColor: theme.palette.mode === 'dark' ? '#1e2e25' : '#f6fdf3', // Light alternating green/gray row
    },
    '& .MuiTableRow-root:hover': {
      backgroundColor: theme.palette.mode === 'dark' ? '#27382e' : '#edf5ec',
    },
    '& .MuiTableCell-body': {
      borderBottom: `1px solid ${theme.palette.divider}`,
      padding: '16px',
      fontSize: '0.85rem',
      color: theme.palette.text.primary,
      fontWeight: 500,
    },
  },
  header: {
    position: 'sticky',
    left: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  columnAction: {
    width: '1%',
    paddingLeft: theme.spacing(1),
    '@media print': {
      display: 'none',
    },
  },
  columnActionContainer: {
    display: 'flex',
  },
  filter: {
    display: 'inline-flex',
    flexWrap: 'wrap',
    gap: theme.spacing(2),
    padding: theme.spacing(3),
    backgroundColor: theme.palette.background.paper,
    borderRadius: '8px',
    alignItems: 'end',
    border: `1px solid ${theme.palette.divider}`,
    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
    '@media print': {
      display: 'none !important',
    },
  },
  filterItem: {
    minWidth: 0,
    flex: `1 1 ${theme.dimensions.filterFormWidth}`,
  },
  filterButtons: {
    display: 'flex',
    gap: theme.spacing(1),
    flex: `1 1 ${theme.dimensions.filterFormWidth}`,
  },
  filterButton: {
    flexGrow: 1,
  },
  chart: {
    flexGrow: 1,
    overflow: 'hidden',
  },
  actionCellPadding: {
    '&.MuiTableCell-body': {
      paddingTop: 0,
      paddingBottom: 0,
    },
    '@media print': {
      display: 'none',
    },
  },
}));
