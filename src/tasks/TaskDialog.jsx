import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  TextField,
  Box,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import AddLocationIcon from '@mui/icons-material/AddLocation';
import { useCatch, useAsyncTask } from '../reactHelper';
import fetchOrThrow from '../common/util/fetchOrThrow';
import { tasksActions } from '../store';
import { taskDeviceValue } from './taskDeviceValue';

const TaskDialog = ({ open, taskId, onClose, onSaved, pendingItem, onAddWaypoint }) => {
  const dispatch = useDispatch();

  const devicesById = useSelector((state) => state.devices.items);
  const devices = useMemo(
    () => Object.values(devicesById).sort((a, b) => a.name.localeCompare(b.name)),
    [devicesById],
  );

  const editingWaypoints = useSelector((state) => state.tasks.editingWaypoints);

  const [item, setItem] = useState({
    name: '',
    deviceId: '',
    waypoints: [],
    reachRadius: 100,
    status: 'PENDING',
  });
  const selectedDeviceValue = taskDeviceValue(item.deviceId, devices);
  const [editMode, setEditMode] = useState(false);

  useAsyncTask(async () => {
    if (open) {
      if (taskId) {
        const response = await fetchOrThrow(`/api/tasks/${taskId}`);
        const data = await response.json();
        setItem({
          ...data,
          waypoints: data.waypoints ? JSON.parse(data.waypoints) : [],
        });
      } else if (pendingItem) {
        setItem({
          name: pendingItem.name || '',
          deviceId: pendingItem.deviceId || (devices.length > 0 ? devices[0].id : ''),
          waypoints: pendingItem.waypoints || [],
          reachRadius: pendingItem.reachRadius || 100,
          status: 'PENDING',
        });
      } else {
        setItem({
          name: '',
          deviceId: devices.length > 0 ? devices[0].id : '',
          waypoints: [],
          reachRadius: 100,
          status: 'PENDING',
        });
      }
      setEditMode(false);
    }
    // Devices are only read to pick a default device ID when the dialog opens.
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [open, taskId, pendingItem]);

  useEffect(() => {
    if (!open) {
      dispatch(tasksActions.clearEditingWaypoints());
      setEditMode(false);
    }
  }, [open, dispatch]);

  const handleAddWaypoint = useCallback(() => {
    if (onAddWaypoint) {
      onAddWaypoint(item);
    } else {
      setEditMode(true);
      dispatch(tasksActions.setEditMode(true));
      dispatch(tasksActions.clearEditingWaypoints());
      onClose();
    }
  }, [dispatch, onClose, onAddWaypoint, item]);

  const validate = () => {
    if (
      !item?.name?.trim() ||
      !item.deviceId ||
      !Number.isFinite(item.reachRadius) ||
      item.reachRadius <= 0
    ) {
      return false;
    }
    const waypoints = editMode ? [...item.waypoints, ...editingWaypoints] : item.waypoints;
    return (
      waypoints.length > 0 &&
      waypoints.every(
        (waypoint) =>
          Number.isFinite(waypoint.latitude) &&
          Number.isFinite(waypoint.longitude) &&
          waypoint.latitude >= -90 &&
          waypoint.latitude <= 90 &&
          waypoint.longitude >= -180 &&
          waypoint.longitude <= 180,
      )
    );
  };

  const handleSave = useCatch(async () => {
    let url = '/api/tasks';
    const method = taskId ? 'PUT' : 'POST';

    if (taskId) {
      url += `/${taskId}`;
    }

    const waypointsToSave = editMode ? [...item.waypoints, ...editingWaypoints] : item.waypoints;

    const payload = {
      name: item.name.trim(),
      deviceId: item.deviceId,
      reachRadius: item.reachRadius,
      waypoints: JSON.stringify(waypointsToSave),
    };

    const response = await fetchOrThrow(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (onSaved) {
      onSaved(await response.json());
    }
    dispatch(tasksActions.clearEditingWaypoints());
    dispatch(tasksActions.setEditMode(false));
    onClose();
  });

  const handleStartTask = useCatch(async () => {
    if (!taskId) return;
    await fetchOrThrow(`/api/tasks/${taskId}/start`, { method: 'POST' });
    if (onSaved) onSaved();
    onClose();
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: '16px',
          backgroundImage: 'none',
          overflow: 'hidden',
          boxShadow: (theme) =>
            theme.palette.mode === 'dark'
              ? '0 20px 50px rgba(0,0,0,0.6)'
              : '0 20px 50px rgba(16, 68, 55, 0.12)',
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark' ? 'rgba(30, 30, 30, 0.98)' : 'rgba(255, 255, 255, 0.98)',
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 3,
          py: 2,
          borderBottom: '1px solid rgba(0,0,0,0.08)',
          background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
          color: '#fff',
        }}
      >
        <Typography sx={{ fontWeight: 600, fontFamily: 'Poppins', fontSize: '1rem' }}>
          {taskId ? 'Edit Task' : 'New Task'}
        </Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: '#fff' }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Task Name"
            value={item.name || ''}
            onChange={(e) => setItem({ ...item, name: e.target.value })}
            fullWidth
            size="small"
            sx={{ '& .MuiInputBase-input': { fontFamily: 'Poppins' } }}
          />

          <FormControl fullWidth size="small">
            <InputLabel>Vehicle</InputLabel>
            <Select
              value={selectedDeviceValue}
              onChange={(e) => setItem({ ...item, deviceId: e.target.value })}
              label="Vehicle"
              disabled={!!taskId}
            >
              <MenuItem value="">Select vehicle</MenuItem>
              {devices.map((device) => (
                <MenuItem key={device.id} value={device.id} sx={{ fontFamily: 'Poppins' }}>
                  {device.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Reach Radius (meters)"
            type="number"
            value={item.reachRadius || 100}
            onChange={(e) => setItem({ ...item, reachRadius: Number(e.target.value) })}
            fullWidth
            size="small"
            sx={{ '& .MuiInputBase-input': { fontFamily: 'Poppins' } }}
          />

          <Box>
            <Box
              sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}
            >
              <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: '#104437' }}>
                Waypoints ({item.waypoints?.length || 0})
              </Typography>
              <Button
                size="small"
                startIcon={<AddLocationIcon />}
                onClick={handleAddWaypoint}
                sx={{
                  fontFamily: 'Poppins',
                  fontSize: '0.75rem',
                  textTransform: 'none',
                  color: '#129661',
                }}
              >
                Add on Map
              </Button>
            </Box>

            {editMode && (
              <Typography sx={{ fontSize: '0.75rem', color: '#666', mb: 1 }}>
                Click on the map to add waypoints
              </Typography>
            )}

            <List sx={{ maxHeight: 150, overflow: 'auto', bgcolor: '#f5f5f5', borderRadius: 2 }}>
              {[...item.waypoints, ...(editMode ? editingWaypoints : [])].map((wp, index) => (
                <ListItem key={index} sx={{ py: 0.5 }}>
                  <ListItemText
                    primary={`Waypoint ${index + 1}${index >= item.waypoints.length ? ' (new)' : ''}`}
                    secondary={`${wp.latitude?.toFixed(6)}, ${wp.longitude?.toFixed(6)}`}
                    slotProps={{
                      primary: { sx: { fontSize: '0.8rem', fontWeight: 600 } },
                      secondary: { sx: { fontSize: '0.7rem' } },
                    }}
                  />
                  {index >= item.waypoints.length && (
                    <ListItemSecondaryAction>
                      <IconButton
                        size="small"
                        onClick={() => {
                          const newEditing = [...editingWaypoints];
                          newEditing.splice(index - item.waypoints.length, 1);
                          dispatch(tasksActions.setEditingWaypoints(newEditing));
                        }}
                      >
                        <DeleteIcon fontSize="small" sx={{ color: '#d32f2f' }} />
                      </IconButton>
                    </ListItemSecondaryAction>
                  )}
                </ListItem>
              ))}
              {item.waypoints.length === 0 && (!editMode || editingWaypoints.length === 0) && (
                <ListItem>
                  <ListItemText
                    primary="No waypoints yet"
                    secondary="Click 'Add on Map' then click on the map"
                    slotProps={{
                      primary: { sx: { fontSize: '0.8rem', color: '#999' } },
                      secondary: { sx: { fontSize: '0.7rem' } },
                    }}
                  />
                </ListItem>
              )}
            </List>
          </Box>

          {taskId && item.status === 'PENDING' && (
            <Button
              variant="contained"
              onClick={handleStartTask}
              sx={{
                bgcolor: '#129661',
                fontFamily: 'Poppins',
                textTransform: 'none',
                '&:hover': { bgcolor: '#0F4F48' },
              }}
            >
              Start Task
            </Button>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button
          onClick={onClose}
          sx={{
            fontFamily: 'Poppins',
            textTransform: 'none',
            color: '#666',
          }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={!validate()}
          sx={{
            fontFamily: 'Poppins',
            textTransform: 'none',
            background: 'linear-gradient(135deg, #0F4F48 0%, #129661 100%)',
          }}
        >
          {taskId ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TaskDialog;
