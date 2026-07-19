import { List } from '@mui/material';
import TimelineIcon from '@mui/icons-material/Timeline';
import PlayCircleFilledIcon from '@mui/icons-material/PlayCircleFilled';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import RouteIcon from '@mui/icons-material/Route';
import { useLocation } from 'react-router-dom';
import { useTranslation } from '../../common/components/LocalizationProvider';
import MenuItem from '../../common/components/MenuItem';

const ReportsMenu = () => {
  const t = useTranslation();
  const location = useLocation();

  const buildLink = (path) => {
    const sourceParams = new URLSearchParams(location.search);
    const deviceIds = sourceParams.getAll('deviceId');
    const groupIds = sourceParams.getAll('groupId');
    if (!deviceIds.length && !groupIds.length) {
      return path;
    }
    const params = new URLSearchParams();
    if (path === '/reports/chart' || path === '/reports/route' || path === '/replay') {
      const [firstDeviceId] = deviceIds;
      if (firstDeviceId != null) {
        params.append('deviceId', firstDeviceId);
      }
    } else {
      deviceIds.forEach((deviceId) => params.append('deviceId', deviceId));
      groupIds.forEach((groupId) => params.append('groupId', groupId));
    }
    const search = params.toString();
    return search ? `${path}?${search}` : path;
  };

  return (
    <List>
      <MenuItem
        title={t('reportTrips')}
        link={buildLink('/reports/trips')}
        icon={<PlayCircleFilledIcon />}
        selected={location.pathname === '/reports/trips'}
        layout="main"
      />
      <MenuItem
        title={t('reportChart')}
        link={buildLink('/reports/chart')}
        icon={<TrendingUpIcon />}
        selected={location.pathname === '/reports/chart'}
        layout="main"
      />
      <MenuItem
        title={t('reportReplay')}
        link={buildLink('/replay')}
        icon={<RouteIcon />}
        layout="main"
      />
      <MenuItem
        title={t('reportPositions')}
        link={buildLink('/reports/route')}
        icon={<TimelineIcon />}
        selected={location.pathname === '/reports/route'}
        layout="main"
      />
    </List>
  );
};

export default ReportsMenu;
