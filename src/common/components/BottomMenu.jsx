import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Paper,
  BottomNavigation,
  BottomNavigationAction,
  Menu,
  MenuItem,
  Typography,
  Badge,
} from '@mui/material';

import { useTranslation } from './LocalizationProvider';
import { useRestriction } from '../util/permissions';

const BottomMenu = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const t = useTranslation();

  const readonly = useRestriction('readonly');
  const socket = useSelector((state) => state.session.socket);

  const selectedDeviceId = useSelector((state) => state.devices.selectedId);

  const [anchorData, setAnchorData] = useState(null);
  const [anchorReports, setAnchorReports] = useState(null);

  const currentSelection = () => {
    if (location.pathname === '/overview') return 'overview';
    if (location.pathname === '/') return 'map';
    if (location.pathname.startsWith('/settings')) return 'data';
    if (location.pathname.startsWith('/reports') || location.pathname === '/replay')
      return 'reports';
    return null;
  };

  const handleSelection = (event, value) => {
    switch (value) {
      case 'overview':
        navigate('/overview');
        break;
      case 'map':
        navigate('/');
        break;
      case 'data':
        setAnchorData(event.currentTarget);
        break;
      case 'reports':
        setAnchorReports(event.currentTarget);
        break;
      default:
        break;
    }
  };

  const dataSubItems = [
    { label: t('deviceTitle'), path: '/settings/devices' },
    { label: t('settingsGroups'), path: '/settings/groups' },
    { label: t('sharedDrivers'), path: '/settings/drivers' },
    { label: t('settingsUsers'), path: '/settings/users' },
    { label: t('deviceShare'), path: `/settings/device/${selectedDeviceId}/share` },
  ];

  const reportSubItems = [
    { label: t('reportTrips'), path: '/reports/trips' },
    { label: t('reportChart'), path: '/reports/chart' },
    { label: t('reportReplay'), path: '/replay' },
    { label: t('reportPositions'), path: '/reports/route' },
  ];

  const handleSubNavigate = (path) => {
    setAnchorData(null);
    setAnchorReports(null);
    navigate(path);
  };

  return (
    <Paper square elevation={3} sx={{ borderTop: '1px solid #e0e0e0' }}>
      <BottomNavigation value={currentSelection()} onChange={handleSelection} showLabels={false}>
        <BottomNavigationAction
          icon={
            <img
              src="/icon/overview.png"
              alt=""
              style={{
                width: 24,
                height: 24,
                filter:
                  currentSelection() === 'overview'
                    ? 'brightness(0) saturate(100%) invert(24%) sepia(21%) saturate(2255%) hue-rotate(130deg) brightness(91%) contrast(96%)'
                    : 'grayscale(1) opacity(0.4)',
                transition: 'all 0.3s ease',
              }}
            />
          }
          value="overview"
        />
        <BottomNavigationAction
          icon={
            <Badge color="error" variant="dot" overlap="circular" invisible={socket !== false}>
              <img
                src="/icon/live_maps.png"
                alt=""
                style={{
                  width: 24,
                  height: 24,
                  filter:
                    currentSelection() === 'map'
                      ? 'brightness(0) saturate(100%) invert(24%) sepia(21%) saturate(2255%) hue-rotate(130deg) brightness(91%) contrast(96%)'
                      : 'grayscale(1) opacity(0.4)',
                  transition: 'all 0.3s ease',
                }}
              />
            </Badge>
          }
          value="map"
        />
        {!readonly && (
          <BottomNavigationAction
            icon={
              <img
                src="/icon/data_management.png"
                alt=""
                style={{
                  width: 24,
                  height: 24,
                  filter:
                    currentSelection() === 'data'
                      ? 'brightness(0) saturate(100%) invert(24%) sepia(21%) saturate(2255%) hue-rotate(130deg) brightness(91%) contrast(96%)'
                      : 'grayscale(1) opacity(0.4)',
                  transition: 'all 0.3s ease',
                }}
              />
            }
            value="data"
          />
        )}
        {!readonly && (
          <BottomNavigationAction
            icon={
              <img
                src="/icon/reports.png"
                alt=""
                style={{
                  width: 24,
                  height: 24,
                  filter:
                    currentSelection() === 'reports'
                      ? 'brightness(0) saturate(100%) invert(24%) sepia(21%) saturate(2255%) hue-rotate(130deg) brightness(91%) contrast(96%)'
                      : 'grayscale(1) opacity(0.4)',
                  transition: 'all 0.3s ease',
                }}
              />
            }
            value="reports"
          />
        )}
      </BottomNavigation>

      {/* Data Management Sub Menu */}
      <Menu
        anchorEl={anchorData}
        open={Boolean(anchorData)}
        onClose={() => setAnchorData(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        PaperProps={{
          sx: { borderRadius: '12px', minWidth: 180, boxShadow: '0 -4px 20px rgba(0,0,0,0.1)' },
        }}
      >
        <Typography variant="overline" sx={{ px: 2, py: 1, color: '#999', fontWeight: 600 }}>
          {t('navigationDataManagement')}
        </Typography>
        {dataSubItems.map((item) => (
          <MenuItem
            key={item.label}
            onClick={() => handleSubNavigate(item.path)}
            disabled={item.path.includes('undefined')}
            sx={{ fontSize: '0.85rem', py: 1.2, fontFamily: 'Poppins' }}
          >
            {item.label}
          </MenuItem>
        ))}
      </Menu>

      {/* Reports Sub Menu */}
      <Menu
        anchorEl={anchorReports}
        open={Boolean(anchorReports)}
        onClose={() => setAnchorReports(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        PaperProps={{
          sx: { borderRadius: '12px', minWidth: 180, boxShadow: '0 -4px 20px rgba(0,0,0,0.1)' },
        }}
      >
        <Typography variant="overline" sx={{ px: 2, py: 1, color: '#999', fontWeight: 600 }}>
          {t('reportTitle')}
        </Typography>
        {reportSubItems.map((item) => (
          <MenuItem
            key={item.label}
            onClick={() => handleSubNavigate(item.path)}
            sx={{ fontSize: '0.85rem', py: 1.2, fontFamily: 'Poppins' }}
          >
            {item.label}
          </MenuItem>
        ))}
      </Menu>
    </Paper>
  );
};

export default BottomMenu;
