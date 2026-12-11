import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Button, InputAdornment, Paper, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { useAsyncTask, useCatch } from '../reactHelper';
import PageLayout from '../common/components/PageLayout';
import fetchOrThrow from '../common/util/fetchOrThrow';
import { useTranslation } from '../common/components/LocalizationProvider';
import MapViewComponent from '../map/core/MapView';
import MapOverlay from '../map/overlay/MapOverlay';
import MapGeofence from '../map/MapGeofence';
import MapCamera from '../map/MapCamera';
import MapPositions from '../map/MapPositions';
import MapTaskWaypoints from '../map/task/MapTaskWaypoints';
import MapTaskRoutePath from '../map/task/MapTaskRoutePath';
import MapTaskStopPicker from '../map/task/MapTaskStopPicker';
import { tasksActions } from '../store';
import TaskListItem from './TaskListItem';
import TaskEditor from './TaskEditor';
import { appendStop, draftFromTask, newDraft, parseTaskStops } from './taskModel';
import { cameraCoordinates, filterTasks } from './taskView';
import { taskGradient } from './taskTheme';

const font = "'Poppins', sans-serif";
const noStops = [];

const TasksPage = () => {
  const dispatch = useDispatch();
  const t = useTranslation();

  const items = useSelector((state) => state.tasks.items);
  const devices = useSelector((state) => state.devices.items);
  const positions = useSelector((state) => state.session.positions);

  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [draftCamera, setDraftCamera] = useState(null);
  const [search, setSearch] = useState('');
  const [snapshot, setSnapshot] = useState(null);

  useAsyncTask(
    async ({ signal }) => {
      const response = await fetchOrThrow('/api/tasks', { signal });
      dispatch(tasksActions.refresh(await response.json()));
    },
    [dispatch],
  );

  const selectedTask = (selectedId != null && items[selectedId]) || null;
  const selectedDeviceId = selectedTask?.deviceId;
  const selectedStops = useMemo(
    () => (selectedTask ? parseTaskStops(selectedTask) : noStops),
    [selectedTask],
  );

  const hasLivePosition = selectedDeviceId != null && !!positions[selectedDeviceId];

  useAsyncTask(
    async ({ signal }) => {
      if (selectedDeviceId == null || hasLivePosition) {
        return;
      }
      const response = await fetchOrThrow(`/api/positions?deviceId=${selectedDeviceId}`, {
        signal,
      });
      const [position] = await response.json();
      if (position) {
        setSnapshot(position);
      }
    },
    [selectedDeviceId, hasLivePosition],
  );

  const vehiclePosition =
    selectedDeviceId == null
      ? null
      : positions[selectedDeviceId] || (snapshot?.deviceId === selectedDeviceId ? snapshot : null);
  const vehiclePositions = useMemo(
    () => (vehiclePosition && devices[vehiclePosition.deviceId] ? [vehiclePosition] : null),
    [vehiclePosition, devices],
  );

  const hasVehicle = !!vehiclePosition;
  const viewCamera = useMemo(
    () => cameraCoordinates(selectedStops, vehiclePosition),
    // refit only when the selection, its stop count or the vehicle's presence changes,
    // never on every position update
    // eslint-disable-next-line @eslint-react/exhaustive-deps
    [selectedId, selectedStops.length, hasVehicle],
  );

  const filteredItems = useMemo(
    () => filterTasks(items, devices, search),
    [items, devices, search],
  );

  const runAction = useCatch(async (id, action) => {
    const response = await fetchOrThrow(`/api/tasks/${id}/${action}`, { method: 'POST' });
    dispatch(tasksActions.update([await response.json()]));
  });

  const handleCreate = () => {
    setDraftCamera(null);
    setDraft(newDraft(Object.values(devices)[0]?.id ?? ''));
  };

  const handleEdit = (id) => {
    const nextDraft = draftFromTask(items[id]);
    setSelectedId(id);
    setDraftCamera(cameraCoordinates(nextDraft.stops, null));
    setDraft(nextDraft);
  };

  const handleSaved = (task) => {
    dispatch(tasksActions.update([task]));
    setDraft(null);
    setSelectedId(task.id);
  };

  const handleAddStop = (latitude, longitude) =>
    setDraft((current) => appendStop(current, latitude, longitude));

  const deviceName = (deviceId) => devices[deviceId]?.name ?? '';

  const renderList = () => (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography
          sx={{
            fontFamily: font,
            fontWeight: 700,
            fontSize: '1.25rem',
            background: taskGradient,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {t('taskManagement')}
        </Typography>
        <Typography color="textSecondary" sx={{ fontFamily: font, fontSize: '0.8rem' }}>
          {t('taskManagementHint')}
        </Typography>
      </Box>
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={handleCreate}
        sx={{
          background: taskGradient,
          borderRadius: '12px',
          textTransform: 'none',
          fontWeight: 600,
          fontFamily: font,
          boxShadow: '0 4px 20px rgba(16, 79, 72, 0.3)',
        }}
      >
        {t('taskCreate')}
      </Button>
      <TextField
        size="small"
        placeholder={t('taskSearch')}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        slotProps={{
          input: {
            sx: { borderRadius: '12px' },
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: '#0F4F48' }} />
              </InputAdornment>
            ),
          },
        }}
      />
      {filteredItems.length === 0 ? (
        <Paper
          sx={{
            p: 4,
            borderRadius: 3,
            textAlign: 'center',
            background: 'linear-gradient(135deg, #f8faf9, #f0f7f4)',
            boxShadow: 'none',
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: taskGradient,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
            }}
          >
            <LocationOnIcon sx={{ color: 'white', fontSize: 28 }} />
          </Box>
          <Typography sx={{ fontFamily: font, fontWeight: 600 }}>{t('taskEmpty')}</Typography>
          <Typography color="textSecondary" sx={{ fontFamily: font, fontSize: '0.85rem' }}>
            {t('taskEmptyHint')}
          </Typography>
        </Paper>
      ) : (
        filteredItems.map((task) => (
          <TaskListItem
            key={task.id}
            task={task}
            deviceName={deviceName(task.deviceId)}
            selected={task.id === selectedTask?.id}
            onSelect={setSelectedId}
            onStart={(id) => runAction(id, 'start')}
            onComplete={(id) => runAction(id, 'complete')}
            onCancel={(id) => runAction(id, 'cancel')}
            onEdit={handleEdit}
            onRemoved={(id) => dispatch(tasksActions.remove(id))}
            onTaskUpdated={(updated) => dispatch(tasksActions.update([updated]))}
          />
        ))
      )}
    </Box>
  );

  const mapStops = draft ? draft.stops : selectedStops;

  return (
    <PageLayout breadcrumbs={['settingsTitle', 'sharedTasks']}>
      <Box
        sx={{
          height: { md: '100%' },
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '420px minmax(0, 1fr)' },
          gridTemplateRows: { xs: '320px auto', md: 'minmax(0, 1fr)' },
        }}
      >
        <Box
          sx={{
            order: { xs: 2, md: 1 },
            overflowY: { md: 'auto' },
            borderRight: { md: '1px solid #e0e0e0' },
          }}
        >
          {draft ? (
            <TaskEditor
              draft={draft}
              onChange={setDraft}
              devices={devices}
              onCancel={() => setDraft(null)}
              onSaved={handleSaved}
            />
          ) : (
            renderList()
          )}
        </Box>
        <Box sx={{ order: { xs: 1, md: 2 }, position: 'relative', minHeight: 0 }}>
          <MapViewComponent>
            <MapOverlay />
            <MapGeofence />
            <MapTaskRoutePath waypoints={mapStops} />
            <MapTaskWaypoints waypoints={mapStops} />
            {draft ? (
              <>
                <MapTaskStopPicker enabled onAdd={handleAddStop} />
                <MapCamera coordinates={draftCamera} />
              </>
            ) : (
              selectedTask && (
                <>
                  {vehiclePositions && (
                    <MapPositions
                      id="task-vehicle"
                      positions={vehiclePositions}
                      selectedDeviceId={null}
                    />
                  )}
                  <MapCamera coordinates={viewCamera} />
                </>
              )
            )}
          </MapViewComponent>
          {!draft && selectedTask && !vehiclePosition && (
            <Paper
              sx={{
                position: 'absolute',
                left: 12,
                bottom: 12,
                px: 1.5,
                py: 0.75,
                borderRadius: 3,
                pointerEvents: 'none',
              }}
            >
              <Typography sx={{ fontFamily: font, fontSize: '0.8rem' }}>
                {t('taskNoPosition')}
              </Typography>
            </Paper>
          )}
        </Box>
      </Box>
    </PageLayout>
  );
};

export default TasksPage;
