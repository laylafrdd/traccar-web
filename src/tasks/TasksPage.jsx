import { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  InputAdornment,
  Chip,
  IconButton,
  Tooltip,
  Skeleton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { useAsyncTask } from '../reactHelper';
import PageLayout from '../common/components/PageLayout';
import CollectionActions from '../settings/components/CollectionActions';
import fetchOrThrow from '../common/util/fetchOrThrow';
import TaskDialog from './TaskDialog';
import MapViewComponent, { map } from '../map/core/MapView';
import MapOverlay from '../map/overlay/MapOverlay';
import MapGeofence from '../map/MapGeofence';
import MapTaskWaypoints from '../map/task/MapTaskWaypoints';
import MapTaskRoutePath from '../map/task/MapTaskRoutePath';
import { tasksActions } from '../store';
import { useDispatch, useSelector } from 'react-redux';

const statusConfig = {
  PENDING: { bg: 'rgba(255, 152, 0, 0.15)', color: '#ff9800', border: '#ff9800', icon: '⏳' },
  IN_PROGRESS: { bg: 'rgba(33, 150, 243, 0.15)', color: '#2196f3', border: '#2196f3', icon: '🚀' },
  COMPLETED: { bg: 'rgba(76, 175, 80, 0.15)', color: '#4caf50', border: '#4caf50', icon: '✓' },
  CANCELLED: { bg: 'rgba(158, 158, 158, 0.15)', color: '#9e9e9e', border: '#9e9e9e', icon: '✗' },
};

const TasksPage = () => {
  const dispatch = useDispatch();

  const [timestamp, setTimestamp] = useState(() => Date.now());
  const [items, setItems] = useState([]);
  const [devices, setDevices] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTaskId, setEditTaskId] = useState(null);
  const [pendingItem, setPendingItem] = useState(null);

  const editingWaypoints = useSelector((state) => state.tasks.editingWaypoints);
  const editMode = useSelector((state) => state.tasks.editMode);
  const taskItems = useSelector((state) => state.tasks.items);
  const synchronizedItems = useMemo(() => Object.values(taskItems), [taskItems]);

  useEffect(() => {
    setItems(synchronizedItems);
  }, [synchronizedItems]);

  const handleOpenAdd = () => {
    setEditTaskId(null);
    setPendingItem(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (id) => {
    setEditTaskId(id);
    setPendingItem(null);
    setDialogOpen(true);
  };

  const handleDialogSaved = () => {
    setTimestamp(Date.now());
    setDialogOpen(false);
    setEditTaskId(null);
    setPendingItem(null);
    dispatch(tasksActions.clearEditingWaypoints());
    dispatch(tasksActions.setEditMode(false));
  };

  const handleAddWaypointFromDialog = (itemData) => {
    setPendingItem(itemData);
    setDialogOpen(false);
    dispatch(tasksActions.setEditMode(true));
    dispatch(tasksActions.clearEditingWaypoints());
  };

  const handleDoneAddingWaypoints = () => {
    dispatch(tasksActions.setEditMode(false));
    if (pendingItem) {
      const finalWaypoints = [...(pendingItem.waypoints || []), ...editingWaypoints];
      setPendingItem({
        ...pendingItem,
        waypoints: finalWaypoints,
      });
      setDialogOpen(true);
    }
    dispatch(tasksActions.clearEditingWaypoints());
  };

  useEffect(() => {
    if (!editMode) return;

    const handleMapClick = (e) => {
      const newWaypoint = {
        latitude: e.lngLat.lat,
        longitude: e.lngLat.lng,
        reached: false,
      };
      dispatch(tasksActions.addEditingWaypoint(newWaypoint));
    };

    map.on('click', handleMapClick);
    map.getCanvas().style.cursor = 'crosshair';

    return () => {
      map.off('click', handleMapClick);
      map.getCanvas().style.cursor = '';
    };
  }, [editMode, dispatch]);

  useEffect(() => {
    if (!editMode && dialogOpen === false) {
      dispatch(tasksActions.setEditMode(false));
      dispatch(tasksActions.clearEditingWaypoints());
    }
  }, [editMode, dialogOpen, dispatch]);

  useAsyncTask(async () => {
    setLoading(true);
    try {
      const [tasksResponse, devicesResponse] = await Promise.all([
        fetchOrThrow('/api/tasks'),
        fetchOrThrow('/api/devices'),
      ]);
      const tasksData = await tasksResponse.json();
      const devicesData = await devicesResponse.json();
      dispatch(tasksActions.refresh(tasksData));
      setItems(tasksData);
      setDevices(devicesData);
    } finally {
      setLoading(false);
    }
    // timestamp is a deliberate force-refresh trigger
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [timestamp]);

  const getDeviceName = (deviceId) => {
    const device = devices.find((d) => d.id === deviceId);
    return device ? device.name : `Device ${deviceId}`;
  };

  const getWaypointCount = (task) => {
    try {
      const waypoints = task.waypoints ? JSON.parse(task.waypoints) : [];
      return waypoints.length;
    } catch {
      return 0;
    }
  };

  const getWaypointProgress = (task) => {
    const total = getWaypointCount(task);
    try {
      const statuses = task.waypointStatus ? JSON.parse(task.waypointStatus) : [];
      return `${statuses.filter((status) => status?.reached === true).length} / ${total} waypoint tercapai`;
    } catch {
      return `0 / ${total} waypoint tercapai`;
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter(
      (item) =>
        item.name?.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        getDeviceName(item.deviceId)?.toLowerCase().includes(searchKeyword.toLowerCase()),
    );
    // getDeviceName is recreated each render; devices (its only dependency) is already listed
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [items, searchKeyword, devices]);

  return (
    <PageLayout breadcrumbs={['settingsTitle', 'sharedTasks']}>
      {/* Edit Mode Banner */}
      {editMode && (
        <Box
          sx={{
            m: 3,
            p: 2,
            borderRadius: 3,
            background: 'linear-gradient(135deg, rgba(16, 79, 72, 0.95), rgba(18, 150, 97, 0.9))',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(18, 150, 97, 0.5)',
            boxShadow: '0 8px 32px rgba(16, 79, 72, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            animation: 'slideIn 0.3s ease-out',
            '@keyframes slideIn': {
              from: { opacity: 0, transform: 'translateY(-10px)' },
              to: { opacity: 1, transform: 'translateY(0)' },
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LocationOnIcon sx={{ color: 'white', fontSize: 24 }} />
            </Box>
            <Box>
              <Typography
                sx={{ color: 'white', fontWeight: 700, fontSize: '1rem', fontFamily: 'Poppins' }}
              >
                Waypoint Selection Mode
              </Typography>
              <Typography
                sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem', fontFamily: 'Poppins' }}
              >
                Click anywhere on the map to add waypoints • {editingWaypoints.length} waypoint(s)
                added
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {editingWaypoints.length > 0 && (
              <Chip
                label={`${editingWaypoints.length} Waypoints`}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  fontWeight: 600,
                  fontFamily: 'Poppins',
                }}
              />
            )}
            <Button
              variant="contained"
              size="small"
              onClick={handleDoneAddingWaypoints}
              sx={{
                bgcolor: 'rgba(255,255,255,0.2)',
                color: 'white',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                textTransform: 'none',
                fontFamily: 'Poppins',
              }}
            >
              Done
            </Button>
          </Box>
        </Box>
      )}

      {/* Main Content */}
      <Box sx={{ p: 3, pt: editMode ? 0 : 3 }}>
        {/* Header Section */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
            mb: 4,
          }}
        >
          <Box>
            <Typography
              sx={{
                fontSize: '1.5rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontFamily: 'Poppins',
              }}
            >
              Task Management
            </Typography>
            <Typography sx={{ color: '#666', fontSize: '0.85rem', fontFamily: 'Poppins' }}>
              Create and manage multi-destination tasks for your fleet
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenAdd}
            sx={{
              background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
              borderRadius: '12px',
              textTransform: 'none',
              padding: '12px 24px',
              fontWeight: 600,
              fontFamily: 'Poppins',
              boxShadow: '0 4px 20px rgba(16, 79, 72, 0.4)',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 30px rgba(16, 79, 72, 0.5)',
              },
            }}
          >
            Create New Task
          </Button>
        </Box>

        {/* Search Bar */}
        <Paper
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 3,
            background: 'linear-gradient(135deg, rgba(15, 79, 72, 0.05), rgba(18, 150, 97, 0.05))',
            border: '1px solid rgba(15, 79, 72, 0.1)',
          }}
        >
          <TextField
            placeholder="Search tasks by name or vehicle..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            size="small"
            fullWidth
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                '& fieldset': { border: 'none' },
              },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#0F4F48' }} />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Paper>

        {/* Map for Waypoint Selection */}
        {editMode && (
          <Box
            sx={{
              mb: 3,
              borderRadius: 3,
              overflow: 'hidden',
              height: 400,
              border: '2px solid #0F4F48',
            }}
          >
            <MapViewComponent>
              <MapOverlay />
              <MapGeofence />
              <MapTaskRoutePath waypoints={editingWaypoints} color="#0F4F48" />
              <MapTaskWaypoints waypoints={editingWaypoints} />
            </MapViewComponent>
          </Box>
        )}

        {/* Task Cards Grid */}
        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[1, 2, 3].map((i) => (
              <Paper key={i} sx={{ p: 3, borderRadius: 3 }}>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
                  <Skeleton
                    variant="rounded"
                    width={48}
                    height={48}
                    sx={{ borderRadius: '12px' }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton variant="text" width="40%" height={24} />
                    <Skeleton variant="text" width="25%" height={18} />
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 3 }}>
                  <Skeleton variant="text" width={80} height={20} />
                  <Skeleton variant="rounded" width={70} height={24} sx={{ borderRadius: '6px' }} />
                  <Skeleton variant="text" width={80} height={20} />
                </Box>
              </Paper>
            ))}
          </Box>
        ) : filteredItems.length === 0 ? (
          <Paper
            sx={{
              p: 6,
              borderRadius: 3,
              textAlign: 'center',
              background: 'linear-gradient(135deg, #f8faf9, #f0f7f4)',
            }}
          >
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
              }}
            >
              <LocationOnIcon sx={{ color: 'white', fontSize: 40 }} />
            </Box>
            <Typography sx={{ fontWeight: 600, fontSize: '1.1rem', color: '#333', mb: 1 }}>
              No Tasks Yet
            </Typography>
            <Typography sx={{ color: '#666', mb: 3 }}>
              Create your first task to start managing multi-destination assignments
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenAdd}
              sx={{
                background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
                borderRadius: '12px',
                textTransform: 'none',
                fontFamily: 'Poppins',
              }}
            >
              Create First Task
            </Button>
          </Paper>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {filteredItems.map((item) => {
              const status = statusConfig[item.status] || statusConfig.PENDING;
              return (
                <Paper
                  key={item.id}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: '1px solid rgba(15, 79, 72, 0.1)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      borderColor: 'rgba(15, 79, 72, 0.3)',
                      boxShadow: '0 8px 30px rgba(15, 79, 72, 0.15)',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: { xs: 'flex-start', md: 'center' },
                      flexDirection: { xs: 'column', md: 'row' },
                      gap: 2,
                    }}
                  >
                    {/* Left Section - Task Info */}
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            borderRadius: '12px',
                            background: status.bg,
                            border: `2px solid ${status.border}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.2rem',
                          }}
                        >
                          {status.icon}
                        </Box>
                        <Box>
                          <Typography
                            sx={{
                              fontWeight: 700,
                              fontSize: '1.1rem',
                              color: '#1a1a1a',
                              fontFamily: 'Poppins',
                            }}
                          >
                            {item.name}
                          </Typography>
                          <Typography
                            sx={{ color: '#666', fontSize: '0.85rem', fontFamily: 'Poppins' }}
                          >
                            {getDeviceName(item.deviceId)}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Stats Row */}
                      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <LocationOnIcon sx={{ fontSize: 16, color: '#0F4F48' }} />
                          <Typography sx={{ fontSize: '0.85rem', color: '#666' }}>
                            {getWaypointCount(item)} waypoints
                          </Typography>
                        </Box>
                        <Chip
                          label={item.status}
                          size="small"
                          sx={{
                            bgcolor: status.bg,
                            color: status.color,
                            fontWeight: 600,
                            fontSize: '0.7rem',
                            borderRadius: '6px',
                            border: `1px solid ${status.border}`,
                          }}
                        />
                        <Typography sx={{ fontSize: '0.85rem', color: '#666' }}>
                          Radius: {item.reachRadius || 100}m
                        </Typography>
                        <Typography sx={{ fontSize: '0.85rem', color: '#0F4F48', fontWeight: 600 }}>
                          {getWaypointProgress(item)}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Right Section - Actions */}
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {item.status === 'PENDING' && (
                        <Tooltip title="Start Task">
                          <IconButton
                            onClick={() => {
                              fetchOrThrow(`/api/tasks/${item.id}/start`, { method: 'POST' })
                                .then(() => setTimestamp(Date.now()))
                                .catch(console.error);
                            }}
                            sx={{
                              bgcolor: '#2196f3',
                              color: 'white',
                              '&:hover': { bgcolor: '#1976d2' },
                              borderRadius: '10px',
                              width: 40,
                              height: 40,
                            }}
                          >
                            <PlayArrowIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {item.status === 'IN_PROGRESS' && (
                        <Tooltip title="Complete Task">
                          <IconButton
                            onClick={() => {
                              fetchOrThrow(`/api/tasks/${item.id}/complete`, { method: 'POST' })
                                .then(() => setTimestamp(Date.now()))
                                .catch(console.error);
                            }}
                            sx={{
                              bgcolor: '#4caf50',
                              color: 'white',
                              '&:hover': { bgcolor: '#388e3c' },
                              borderRadius: '10px',
                              width: 40,
                              height: 40,
                            }}
                          >
                            <CheckCircleIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {(item.status === 'PENDING' || item.status === 'IN_PROGRESS') && (
                        <Tooltip title="Cancel Task">
                          <IconButton
                            onClick={() => {
                              fetchOrThrow(`/api/tasks/${item.id}/cancel`, { method: 'POST' })
                                .then(() => setTimestamp(Date.now()))
                                .catch(console.error);
                            }}
                            sx={{
                              bgcolor: '#9e9e9e',
                              color: 'white',
                              '&:hover': { bgcolor: '#757575' },
                              borderRadius: '10px',
                              width: 40,
                              height: 40,
                            }}
                          >
                            <CancelIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      <Tooltip title="Edit">
                        <IconButton
                          onClick={() => handleOpenEdit(item.id)}
                          sx={{
                            bgcolor: 'rgba(15, 79, 72, 0.1)',
                            color: '#0F4F48',
                            '&:hover': { bgcolor: 'rgba(15, 79, 72, 0.2)' },
                            borderRadius: '10px',
                            width: 40,
                            height: 40,
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <CollectionActions
                        itemId={item.id}
                        editPath="/tasks"
                        endpoint="tasks"
                        onReload={() => setTimestamp(Date.now())}
                        onEdit={handleOpenEdit}
                      />
                    </Box>
                  </Box>
                </Paper>
              );
            })}
          </Box>
        )}
      </Box>

      <TaskDialog
        open={dialogOpen}
        taskId={editTaskId}
        pendingItem={pendingItem}
        onAddWaypoint={handleAddWaypointFromDialog}
        onClose={() => {
          setDialogOpen(false);
          setEditTaskId(null);
          setPendingItem(null);
        }}
        onSaved={handleDialogSaved}
      />
    </PageLayout>
  );
};

export default TasksPage;
