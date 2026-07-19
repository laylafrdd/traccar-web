import { Box, Button, Typography } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useNavigate } from 'react-router-dom';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import BoltIcon from '@mui/icons-material/Bolt';

const useStyles = makeStyles()((theme) => ({
  root: {
    minHeight: '100vh',
    backgroundColor: '#ffffff',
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
      backgroundImage: 'radial-gradient(#dcdcdc 1px, transparent 1px)',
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
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.5),
  },
  content: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    padding: theme.spacing(0, 0, 0, 8),
    zIndex: 2,
    width: '100%',
    [theme.breakpoints.down('md')]: {
      flexDirection: 'column',
      padding: theme.spacing(2, 3),
      textAlign: 'center',
    },
  },
  textContent: {
    flex: 1.5,
    paddingRight: theme.spacing(4),
    [theme.breakpoints.down('md')]: {
      paddingRight: 0,
      maxWidth: '100%',
      marginBottom: theme.spacing(6),
    },
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#DCF3D8',
    color: '#0F4F48',
    padding: '8px 20px',
    borderRadius: '50px',
    marginBottom: theme.spacing(3),
    border: '1px solid #0F4F48',
    fontWeight: 600,
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  title: {
    fontSize: '3.0rem',
    fontWeight: 700,
    color: '#1a2b23',
    lineHeight: 1.2,
    marginBottom: theme.spacing(3),
    fontFamily: "'Poppins', sans-serif",
    letterSpacing: '0.06em',
    [theme.breakpoints.down('lg')]: {
      fontSize: '3rem',
    },
    [theme.breakpoints.down('md')]: {
      fontSize: '2.4rem',
    },
  },
  gradientText: {
    background: 'linear-gradient(to bottom, #104437, #63BF43)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '0.06em',
  },
  description: {
    fontSize: '1.15rem',
    color: '#3B3B3B',
    lineHeight: 1.7,
    marginBottom: theme.spacing(5),
    maxWidth: '520px',
    fontFamily: "'Poppins', sans-serif",
    letterSpacing: '0.06em',
    [theme.breakpoints.down('md')]: {
      margin: '0 auto 40px auto',
    },
  },
  button: {
    background: 'linear-gradient(to right, #0F4F48, #129661)',
    color: '#ffffff',
    padding: '25px 290px',
    borderRadius: '10px',
    fontSize: '1rem',
    fontWeight: 500,
    letterSpacing: '0.06em',
    textTransform: 'none',
    boxShadow: '0 10px 25px rgba(15, 79, 72, 0.25)',
    transition: 'all 0.3s ease',
    [theme.breakpoints.down('lg')]: {
      padding: '20px 150px',
    },
    [theme.breakpoints.down('md')]: {
      padding: '16px 60px',
      width: '100%',
      maxWidth: '400px',
    },
    '&:hover': {
      background: 'linear-gradient(to right, #0d463f, #108556)',
      transform: 'translateY(-3px)',
      boxShadow: '0 15px 30px rgba(15, 79, 72, 0.35)',
    },
  },
  imageContainer: {
    flex: 1.4,
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    position: 'relative',
    height: '100%',
    marginTop: theme.spacing(-5),
    [theme.breakpoints.down('md')]: {
      width: '100%',
      justifyContent: 'center',
      marginTop: 0,
    },
  },
  illustration: {
    width: 'auto',
    maxWidth: '100%',
    height: '85vh',
    objectFit: 'contain',
    objectPosition: 'right center',
    [theme.breakpoints.down('md')]: {
      width: '100%',
      height: 'auto',
    },
  },
}));

const LandingPage = () => {
  const { classes } = useStyles();
  const navigate = useNavigate();

  return (
    <Box className={classes.root}>
      {/* Navbar */}
      <nav className={classes.navbar}>
        <Box className={classes.logoContainer}>
          <img src="/logo.png" alt="AUTOTRACK" style={{ height: '45px', width: 'auto' }} />
        </Box>
      </nav>

      {/* Main Content */}
      <main
        className={classes.content}
        style={{ animation: 'fadeIn 1s ease-out' }} // Using native style as fallback for global anim
      >
        <style>{`
                    @keyframes fadeIn {
                        0% { opacity: 0; transform: translateY(30px); }
                        100% { opacity: 1; transform: translateY(0); }
                    }
                `}</style>
        <Box className={classes.textContent}>
          <Box className={classes.badge}>
            <BoltIcon fontSize="small" />
            Smart Fleet Management
          </Box>
          <Typography className={classes.title}>
            <span className={classes.gradientText}>Smart Fleet</span> Management
            <br />
            Platform
          </Typography>
          <Typography className={classes.description}>
            Track Your Company Vehicles In Real Time, Improve Efficiency, And Stay In Control
            Wherever You Are.
          </Typography>
          <Button
            variant="contained"
            className={classes.button}
            onClick={() => navigate('/login')}
            endIcon={<ArrowForwardIcon />}
          >
            Get Started
          </Button>
        </Box>

        <Box className={classes.imageContainer}>
          <img
            src="/landingpage.png"
            alt="Smart Fleet Illustration"
            className={classes.illustration}
          />
        </Box>
      </main>
    </Box>
  );
};

export default LandingPage;
