import { Box } from '@mui/material';
import { makeStyles } from 'tss-react/mui';

const useStyles = makeStyles()((theme) => ({
  root: {
    minHeight: '100vh',
    backgroundColor: theme.palette.background.paper,
    display: 'flex',
    flexDirection: 'column',
    fontFamily: "'Poppins', sans-serif",
    overflowX: 'hidden',
    position: 'relative',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      width: '50%',
      height: '100%',
      backgroundImage: `radial-gradient(${theme.palette.mode === 'dark' ? '#333333' : '#dcdcdc'} 1px, transparent 1px)`,
      backgroundSize: '30px 30px',
      zIndex: 0,
    },
    [theme.breakpoints.down('md')]: {
      '&::before': {
        width: '100%',
      },
    },
  },
  navbar: {
    padding: theme.spacing(4, 2, 0, 8),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
    width: '100%',
    [theme.breakpoints.down('md')]: {
      padding: theme.spacing(2, 3),
    },
  },
  content: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    padding: theme.spacing(0, 0, 4, 8),
    zIndex: 2,
    width: '100%',
    boxSizing: 'border-box',
    [theme.breakpoints.down('md')]: {
      flexDirection: 'column',
      padding: theme.spacing(4, 3),
      alignItems: 'center',
      justifyContent: 'center',
    },
    [theme.breakpoints.down('sm')]: {
      padding: theme.spacing(4, 2),
    },
  },
  formContainer: {
    flex: 1,
    maxWidth: '800px',
    width: '100%',
    [theme.breakpoints.down('md')]: {
      maxWidth: '100%',
      marginBottom: theme.spacing(6),
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    },
  },
  imageContainer: {
    flex: 1.4,
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    position: 'relative',
    height: '100%',
    marginTop: '60px',
    [theme.breakpoints.down('md')]: {
      display: 'none',
    },
  },
  illustration: {
    width: 'auto',
    maxWidth: '100%',
    height: '85vh',
    objectFit: 'contain',
    objectPosition: 'right center',
  },
}));

const LoginLayout = ({ children }) => {
  const { classes } = useStyles();

  return (
    <Box className={classes.root}>
      <nav className={classes.navbar}></nav>

      <main className={classes.content}>
        <Box
          className={classes.formContainer}
          sx={{
            animation: 'fadeIn 0.8s ease-out',
            '@keyframes fadeIn': {
              '0%': { opacity: 0, transform: 'translateY(20px)' },
              '100%': { opacity: 1, transform: 'translateY(0)' },
            },
          }}
        >
          {children}
        </Box>

        <Box className={classes.imageContainer}>
          <img src="/login.png" alt="Login Illustration" className={classes.illustration} />
        </Box>
      </main>
    </Box>
  );
};

export default LoginLayout;
