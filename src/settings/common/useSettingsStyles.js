import { makeStyles } from 'tss-react/mui';

export default makeStyles()((theme) => ({
  table: {
    marginBottom: theme.spacing(10),
  },
  columnAction: {
    width: '1%',
    paddingRight: theme.spacing(1),
  },
  container: {
    marginTop: theme.spacing(2),
    backgroundColor: 'transparent',
    padding: 0,
    '& .MuiAccordion-root': {
      borderRadius: '12px !important',
      marginBottom: theme.spacing(2),
      boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      border: '1px solid #edf2f0',
      '&:before': { display: 'none' },
    },
    '& .MuiAccordionSummary-root': {
      backgroundColor: '#fafcfb',
      padding: theme.spacing(1, 3),
      borderRadius: '12px',
    },
    '& .MuiTypography-subtitle1': {
      fontWeight: 600,
      fontFamily: "'Poppins', sans-serif",
      color: '#1a2b23',
    },
  },
  buttons: {
    marginTop: theme.spacing(4),
    marginBottom: theme.spacing(4),
    display: 'flex',
    justifyContent: 'flex-end',
    gap: theme.spacing(2),
    '& .MuiButton-containedPrimary': {
      background: 'linear-gradient(90deg, #0F4F48 0%, #129661 100%)',
      '&:hover': { opacity: 0.9 },
    },
    '& > *': {
      height: '48px',
      borderRadius: '10px',
      width: '150px',
      textTransform: 'none',
      fontWeight: '600',
      fontFamily: "'Poppins', sans-serif",
      letterSpacing: '0.02em',
    },
  },
  details: {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(2.5),
    padding: theme.spacing(3),
    '& .MuiTextField-root': {
      '& .MuiOutlinedInput-root': {
        borderRadius: '10px',
        backgroundColor: '#fdfdfd',
      },
    },
  },
  verticalActions: {
    display: 'flex',
    flexDirection: 'column',
  },
}));
