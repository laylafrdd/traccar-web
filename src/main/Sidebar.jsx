import React, { useState } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Collapse,
  Typography,
} from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { useTranslation } from '../common/components/LocalizationProvider';
import { useRestriction, useManager } from '../common/util/permissions';
import useFeatures from '../common/util/useFeatures';

const useStyles = makeStyles()((theme) => ({
  drawer: {
    width: 240,
    flexShrink: 0,
    '& .MuiDrawer-paper': {
      width: 240,
      boxSizing: 'border-box',
      borderRight: `1px solid ${theme.palette.divider}`,
      backgroundColor: theme.palette.background.paper,
      marginTop: '70px',
      height: 'calc(100% - 70px)',
      display: 'flex',
      flexDirection: 'column',
    },
  },
  list: {
    flex: 1,
    paddingTop: '16px',
  },
  sectionHeader: {
    padding: '24px 20px 8px 20px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#999',
    textTransform: 'uppercase',
    fontFamily: "'Geist', sans-serif",
    letterSpacing: '0.05em',
  },
  themeSection: {
    padding: '20px',
    borderTop: `1px solid ${theme.palette.divider}`,
    marginTop: 'auto',
  },
  listItem: {
    padding: '4px 16px',
  },
  listButton: {
    borderRadius: '4px',
    margin: '-2px -6px',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    '&.Mui-selected': {
      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(18, 150, 97, 0.15)' : '#DCF3D8',
      color: '#104437',
      '& .MuiListItemIcon-root': {
        color: '#104437',
      },
      '&::after': {
        content: '""',
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: '3px',
        backgroundColor: '#104437',
        borderRadius: '4px 10px 10px 4px',
        animation: 'sideBarActive 0.3s ease-out',
      },
    },
    '&:hover': {
      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(19, 14, 14, 0.05)' : '#f5f5f5',
    },
    '&.Mui-selected:hover': {
      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(18, 150, 97, 0.15)' : '#DCF3D8',
    },
  },
  '@keyframes sideBarActive': {
    from: { transform: 'scaleY(0)', opacity: 0 },
    to: { transform: 'scaleY(1)', opacity: 1 },
  },
  subListButton: {
    borderRadius: '4px',
    fontWeight: 400,
    fontFamily: 'Poppins',
    margin: '-8px -5px',
    transition: 'all 0.3s ease',
    '&.Mui-selected': {
      backgroundColor: 'transparent',
      color: '#5eb44b',
    },
    '&:hover': {
      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#f5f5f5',
    },
    '&.Mui-selected:hover': {
      backgroundColor: 'transparent',
    },
  },
}));

const Sidebar = () => {
  const { classes } = useStyles();
  const location = useLocation();
  const navigate = useNavigate();

  const [reportsOpen, setReportsOpen] = useState(false);
  const [dataManagementOpen, setDataManagementOpen] = useState(false);

  const t = useTranslation();
  const manager = useManager();
  const readonly = useRestriction('readonly');
  const features = useFeatures();
  const user = useSelector((state) => state.session.user);
  const selectedDeviceId = useSelector((state) => state.devices.selectedId);

  React.useEffect(() => {
    if (location.pathname.startsWith('/reports') || location.pathname === '/replay') {
      setReportsOpen(true);
    }
    if (location.pathname.startsWith('/settings')) {
      setDataManagementOpen(true);
    }
  }, [location.pathname]);

  const menuItems = [
    {
      text: t('navigationOverview'),
      icon: '/icon/overview.png',
      path: '/overview',
      id: 'overview',
    },
    ...(!readonly
      ? [
          {
            text: t('navigationDataManagement'),
            icon: '/icon/data_management.png',
            id: 'settings',
            subItems: [
              { text: t('deviceTitle'), path: '/settings/devices' },
              ...(!features.disableGroups
                ? [{ text: t('settingsGroups'), path: '/settings/groups' }]
                : []),
              ...(!features.disableDrivers
                ? [{ text: t('sharedDrivers'), path: '/settings/drivers' }]
                : []),
              ...(manager ? [{ text: t('settingsUsers'), path: '/settings/users' }] : []),
              ...(!readonly
                ? [{ text: t('deviceShare'), path: `/settings/device/${selectedDeviceId}/share` }]
                : []),
            ],
          },
        ]
      : []),
    { text: t('navigationLiveMap'), icon: '/icon/live_maps.png', path: '/', id: 'map' },
    ...(!readonly && user?.email === 'laylafrida59@gmail.com'
      ? [{ text: t('sharedTasks'), icon: '/icon/command.png', path: '/tasks', id: 'tasks' }]
      : []),
    ...(!readonly
      ? [
          {
            text: t('reportTitle'),
            icon: '/icon/reports.png',
            id: 'reports',
            subItems: [
              // { text: t('reportCombined'), path: '/reports/combined' },
              // { text: t('reportEvents'), path: '/reports/events' },
              // { text: t('sharedGeofences'), path: '/reports/geofences' },
              { text: t('reportTrips'), path: '/reports/trips' },
              // { text: t('reportStops'), path: '/reports/stops' },
              // { text: t('reportSummary'), path: '/reports/summary' },
              { text: t('reportChart'), path: '/reports/chart' },
              { text: t('reportReplay'), path: '/replay' },
              { text: t('reportPositions'), path: '/reports/route' },
              // { text: t('sharedLogs'), path: '/reports/logs' },
              // ...(!readonly ? [{ text: t('reportScheduled'), path: '/reports/scheduled' }] : []),
              // ...(admin ? [{ text: t('statisticsTitle'), path: '/reports/statistics' }] : []),
              // ...(admin ? [{ text: t('reportAudit'), path: '/reports/audit' }] : []),
            ],
          },
        ]
      : []),
  ];

  return (
    <Drawer variant="permanent" className={classes.drawer}>
      <Typography className={classes.sectionHeader}>{t('navigationGeneral')}</Typography>
      <List className={classes.list}>
        {menuItems.map((item) => (
          <React.Fragment key={item.text}>
            <ListItem disablePadding className={classes.listItem}>
              <ListItemButton
                className={classes.listButton}
                selected={
                  location.pathname === item.path ||
                  (location.pathname === '/' && item.id === 'map') ||
                  (item.subItems &&
                    location.pathname.startsWith('/reports') &&
                    item.id === 'reports') ||
                  (item.subItems &&
                    location.pathname.startsWith('/settings') &&
                    item.id === 'settings') ||
                  (item.id === 'tasks' && location.pathname.startsWith('/tasks'))
                }
                onClick={() => {
                  if (item.subItems) {
                    if (item.id === 'reports') {
                      setReportsOpen(!reportsOpen);
                    } else if (item.id === 'settings') {
                      setDataManagementOpen(!dataManagementOpen);
                    }
                  } else {
                    if (item.path && item.path.startsWith('/settings')) {
                      window.sessionStorage.setItem('currentLayout', 'main');
                      navigate(item.path, { state: { layout: 'main' } });
                    } else {
                      navigate(item.path);
                    }
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  <img
                    src={item.icon}
                    style={{
                      width: 16,
                      height: 16,
                      filter:
                        location.pathname === item.path ||
                        (location.pathname === '/' && item.id === 'map') ||
                        (item.subItems &&
                          location.pathname.startsWith('/reports') &&
                          item.id === 'reports') ||
                        (item.subItems &&
                          location.pathname.startsWith('/settings') &&
                          item.id === 'settings') ||
                        (item.id === 'tasks' && location.pathname.startsWith('/tasks'))
                          ? 'brightness(0) saturate(100%) invert(24%) sepia(21%) saturate(2255%) hue-rotate(130deg) brightness(91%) contrast(96%)'
                          : 'grayscale(1) brightness(1.2) opacity(0.4)',
                      transition: 'all 0.3s ease',
                    }}
                    alt=""
                  />
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  slotProps={{
                    primary: {
                      fontSize: '0.7rem',
                      fontWeight:
                        location.pathname === item.path ||
                        (location.pathname === '/' && item.id === 'map') ||
                        (item.subItems &&
                          location.pathname.startsWith('/reports') &&
                          item.id === 'reports') ||
                        (item.subItems &&
                          location.pathname.startsWith('/settings') &&
                          item.id === 'settings') ||
                        (item.id === 'tasks' && location.pathname.startsWith('/tasks'))
                          ? 600
                          : 400,
                    },
                  }}
                />
                {item.subItems &&
                  ((item.id === 'reports' ? reportsOpen : dataManagementOpen) ? (
                    <ExpandLess sx={{ fontSize: '1rem', color: '#999' }} />
                  ) : (
                    <ExpandMore sx={{ fontSize: '1rem', color: '#999' }} />
                  ))}
              </ListItemButton>
            </ListItem>

            {item.subItems && (
              <Collapse
                in={item.id === 'reports' ? reportsOpen : dataManagementOpen}
                timeout="auto"
                unmountOnExit
              >
                <List component="div" disablePadding>
                  {item.subItems.map((subItem) => (
                    <ListItem key={subItem.text} disablePadding className={classes.listItem}>
                      <ListItemButton
                        className={classes.subListButton}
                        selected={location.pathname === subItem.path}
                        onClick={() => {
                          if (subItem.path && subItem.path.startsWith('/settings')) {
                            window.sessionStorage.setItem('currentLayout', 'main');
                            navigate(subItem.path, { state: { layout: 'main' } });
                          } else {
                            navigate(subItem.path);
                          }
                        }}
                        sx={{ pl: 5 }}
                      >
                        <ListItemIcon
                          sx={{ minWidth: 24, display: 'flex', justifyContent: 'center' }}
                        >
                          <Box
                            sx={{
                              width: 5,
                              height: 5,
                              borderRadius: '50%',
                              backgroundColor:
                                location.pathname === subItem.path ? '#5eb44b' : '#999',
                            }}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={subItem.text}
                          slotProps={{
                            primary: {
                              fontSize: '0.65rem',
                              fontWeight: location.pathname === subItem.path ? 600 : 400,
                            },
                          }}
                        />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              </Collapse>
            )}
          </React.Fragment>
        ))}
      </List>
    </Drawer>
  );
};

export default Sidebar;
