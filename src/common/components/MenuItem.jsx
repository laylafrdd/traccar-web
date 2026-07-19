import { makeStyles } from 'tss-react/mui';
import { ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { Link } from 'react-router-dom';

const useStyles = makeStyles()(() => ({
  menuItemText: {
    whiteSpace: 'nowrap',
    fontFamily: "'Poppins', sans-serif",
    fontSize: '0.9rem',
    color: '#333',
  },
  listItem: {
    padding: '12px 24px',
    transition: 'all 0.2s',
    '&.Mui-selected': {
      backgroundColor: '#e8f5e9 !important', // light green background
      borderRight: '4px solid #104437', // thick green right border as per mockup
      '& .MuiListItemIcon-root': {
        color: '#104437',
      },
      '& .MuiTypography-root': {
        color: '#104437',
        fontWeight: 600,
      },
    },
    '&:hover': {
      backgroundColor: 'rgba(0,0,0,0.04)',
    },
  },
  listIcon: {
    minWidth: '40px',
    color: '#666',
  },
}));

const MenuItem = ({ title, link, icon, selected, layout = 'settings' }) => {
  const { classes } = useStyles();
  return (
    <ListItemButton
      key={link}
      component={Link}
      to={link}
      state={{ layout }}
      selected={selected}
      className={classes.listItem}
      onClick={() => window.sessionStorage.setItem('currentLayout', layout)}
    >
      <ListItemIcon className={classes.listIcon}>{icon}</ListItemIcon>
      <ListItemText primary={title} classes={{ primary: classes.menuItemText }} />
    </ListItemButton>
  );
};

export default MenuItem;
