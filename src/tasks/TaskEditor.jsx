import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import { useCatch } from '../reactHelper';
import fetchOrThrow from '../common/util/fetchOrThrow';
import { useTranslation } from '../common/components/LocalizationProvider';
import {
  MAX_LABEL_LENGTH,
  MAX_NAME_LENGTH,
  MAX_NOTE_LENGTH,
  draftToPayload,
  fillTemplate,
  lockedStopCount,
  moveStop,
  removeStop,
  updateStop,
  validateDraft,
  visibleError,
} from './taskModel';
import { taskDeviceValue } from './taskDeviceValue';
import { taskGradient } from './taskTheme';

const font = "'Poppins', sans-serif";

const StopEditorRow = ({ stop, index, count, locked, draft, onChange, onTouched, t }) => (
  <Paper
    component="li"
    variant="outlined"
    sx={{
      p: 1.5,
      borderRadius: 3,
      display: 'flex',
      gap: 1.5,
      bgcolor: locked ? 'rgba(18, 150, 97, 0.05)' : 'background.paper',
    }}
  >
    <Box
      sx={{
        flexShrink: 0,
        width: 28,
        height: 28,
        mt: 0.5,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontWeight: 700,
        fontSize: '0.8rem',
        background: taskGradient,
      }}
    >
      {stop.reached ? <CheckIcon sx={{ fontSize: 16 }} /> : index + 1}
    </Box>
    <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
      <TextField
        size="small"
        label={t('taskStopLabel')}
        value={stop.label}
        required={!locked}
        disabled={locked}
        onChange={(event) => onChange(updateStop(draft, index, { label: event.target.value }))}
        onBlur={onTouched}
        slotProps={{ htmlInput: { maxLength: MAX_LABEL_LENGTH } }}
      />
      <TextField
        size="small"
        label={t('taskStopNote')}
        value={stop.note}
        multiline
        minRows={1}
        maxRows={4}
        disabled={locked}
        onChange={(event) => onChange(updateStop(draft, index, { note: event.target.value }))}
        onBlur={onTouched}
        slotProps={{ htmlInput: { maxLength: MAX_NOTE_LENGTH } }}
      />
      <Typography color="textSecondary" sx={{ fontFamily: font, fontSize: '0.7rem' }}>
        {`${stop.latitude.toFixed(6)}, ${stop.longitude.toFixed(6)}`}
        {locked && ` · ${t('taskReached')}`}
      </Typography>
    </Box>
    <Box sx={{ flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
      <Tooltip title={t('taskMoveUp')}>
        <span>
          <IconButton
            size="small"
            disabled={locked || index <= lockedStopCount(draft)}
            onClick={() => onChange(moveStop(draft, index, index - 1))}
          >
            <ArrowUpwardIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title={t('taskMoveDown')}>
        <span>
          <IconButton
            size="small"
            disabled={locked || index >= count - 1}
            onClick={() => onChange(moveStop(draft, index, index + 1))}
          >
            <ArrowDownwardIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title={t('taskRemoveStop')}>
        <span>
          <IconButton
            size="small"
            disabled={locked}
            onClick={() => onChange(removeStop(draft, index))}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  </Paper>
);

const TaskEditor = ({ draft, onChange, devices, onCancel, onSaved }) => {
  const t = useTranslation();
  const [saving, setSaving] = useState(false);
  const [touched, setTouched] = useState({});
  const [attempted, setAttempted] = useState(false);

  const deviceList = useMemo(() => Object.values(devices), [devices]);
  const error = validateDraft(draft);
  const shownError = visibleError(error, touched, attempted);
  const locked = lockedStopCount(draft);

  const touch = (field) => () => setTouched((current) => ({ ...current, [field]: true }));

  const errorText = (field) =>
    shownError?.field === field ? fillTemplate(t(shownError.key), shownError.values) : undefined;

  const save = useCatch(async () => {
    setSaving(true);
    try {
      const payload = draftToPayload(draft);
      const response = await fetchOrThrow(
        draft.taskId ? `/api/tasks/${draft.taskId}` : '/api/tasks',
        {
          method: draft.taskId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(draft.taskId ? { id: draft.taskId, ...payload } : payload),
        },
      );
      onSaved(await response.json());
    } finally {
      setSaving(false);
    }
  });

  const handleSave = () => {
    setAttempted(true);
    if (!error) {
      save();
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2, flexGrow: 1 }}>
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
          {t(draft.taskId ? 'taskEdit' : 'taskCreate')}
        </Typography>

        <TextField
          size="small"
          label={t('taskName')}
          value={draft.name}
          required
          onChange={(event) => onChange({ ...draft, name: event.target.value })}
          onBlur={touch('name')}
          error={!!errorText('name')}
          helperText={errorText('name')}
          slotProps={{ htmlInput: { maxLength: MAX_NAME_LENGTH } }}
        />

        <FormControl size="small" required error={!!errorText('deviceId')}>
          <InputLabel>{t('taskVehicle')}</InputLabel>
          <Select
            label={t('taskVehicle')}
            value={taskDeviceValue(draft.deviceId, deviceList)}
            disabled={!!draft.taskId}
            onChange={(event) => onChange({ ...draft, deviceId: event.target.value })}
            onBlur={touch('deviceId')}
          >
            {deviceList.map((device) => (
              <MenuItem key={device.id} value={device.id}>
                {device.name}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>{errorText('deviceId') || t('taskSelectVehicle')}</FormHelperText>
        </FormControl>

        <TextField
          size="small"
          type="number"
          label={t('taskReachRadius')}
          value={draft.reachRadius}
          required
          onChange={(event) => onChange({ ...draft, reachRadius: event.target.value })}
          onBlur={touch('reachRadius')}
          error={!!errorText('reachRadius')}
          helperText={errorText('reachRadius')}
          slotProps={{ htmlInput: { min: 1 } }}
        />

        <Box>
          <Typography sx={{ fontFamily: font, fontWeight: 700, fontSize: '0.95rem' }}>
            {`${t('taskStops')} (${draft.stops.length})`}
          </Typography>
          <Typography color="textSecondary" sx={{ fontFamily: font, fontSize: '0.8rem' }}>
            {t('taskAddStopHint')}
          </Typography>
        </Box>

        {draft.stops.length > 0 && (
          <Box
            component="ol"
            sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1 }}
          >
            {draft.stops.map((stop, index) => (
              <StopEditorRow
                key={stop.key}
                stop={stop}
                index={index}
                count={draft.stops.length}
                locked={index < locked}
                draft={draft}
                onChange={onChange}
                onTouched={touch('stops')}
                t={t}
              />
            ))}
          </Box>
        )}

        {errorText('stops') && <FormHelperText error>{errorText('stops')}</FormHelperText>}
      </Box>

      <Box
        sx={{
          position: 'sticky',
          bottom: 0,
          p: 2,
          display: 'flex',
          gap: 1,
          justifyContent: 'flex-end',
          bgcolor: 'background.paper',
          borderTop: '1px solid rgba(15, 79, 72, 0.12)',
        }}
      >
        <Button onClick={onCancel} sx={{ textTransform: 'none', fontFamily: font }}>
          {t('sharedCancel')}
        </Button>
        <Button
          variant="contained"
          disabled={(attempted && !!error) || saving}
          onClick={handleSave}
          sx={{
            textTransform: 'none',
            fontFamily: font,
            borderRadius: '10px',
            background: (attempted && error) || saving ? undefined : taskGradient,
          }}
        >
          {t('sharedSave')}
        </Button>
      </Box>
    </Box>
  );
};

export default TaskEditor;
