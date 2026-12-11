import { useMemo } from 'react';
import { Box, Chip, IconButton, Paper, Tooltip, Typography } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CollectionActions from '../settings/components/CollectionActions';
import { useTranslation } from '../common/components/LocalizationProvider';
import {
  fillTemplate,
  isFinalStatus,
  nextStopIndex,
  parseTaskStops,
  statusLabelKey,
  stopDisplayLabel,
  taskProgress,
} from './taskModel';
import TaskLinkMenu from './TaskLinkMenu';
import { taskGradient, taskStatusColors } from './taskTheme';

const font = "'Poppins', sans-serif";

const actionSx = (bgcolor) => ({
  bgcolor,
  color: 'white',
  borderRadius: '10px',
  width: 34,
  height: 34,
  '&:hover': { bgcolor, opacity: 0.85 },
});

const StopRow = ({ stop, index, next, t }) => (
  <Box
    component="li"
    sx={{
      display: 'flex',
      gap: 1.5,
      alignItems: 'flex-start',
      py: 0.75,
      px: 1,
      borderRadius: 2,
      bgcolor: next ? 'rgba(18, 150, 97, 0.08)' : 'transparent',
    }}
  >
    <Box
      sx={{
        flexShrink: 0,
        width: 24,
        height: 24,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.75rem',
        fontWeight: 700,
        color: 'white',
        background: stop.reached || next ? taskGradient : '#9e9e9e',
      }}
    >
      {stop.reached ? <CheckIcon sx={{ fontSize: 14 }} /> : index + 1}
    </Box>
    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
      <Typography
        sx={{
          fontFamily: font,
          fontSize: '0.85rem',
          fontWeight: next ? 700 : 500,
          wordBreak: 'break-word',
        }}
      >
        {stopDisplayLabel(stop, index, t)}
      </Typography>
      {stop.note && (
        <Typography
          color="textSecondary"
          sx={{ fontFamily: font, fontSize: '0.75rem', whiteSpace: 'pre-wrap' }}
        >
          {stop.note}
        </Typography>
      )}
    </Box>
    <Typography
      sx={{
        flexShrink: 0,
        fontFamily: font,
        fontSize: '0.7rem',
        fontWeight: 600,
        color: stop.reached ? '#129661' : '#9e9e9e',
      }}
    >
      {t(stop.reached ? 'taskReached' : 'taskNotReached')}
    </Typography>
  </Box>
);

const TaskListItem = ({
  task,
  deviceName,
  selected,
  onSelect,
  onStart,
  onComplete,
  onCancel,
  onEdit,
  onRemoved,
  onTaskUpdated,
}) => {
  const t = useTranslation();

  const stops = useMemo(() => parseTaskStops(task), [task]);
  const progress = taskProgress(stops);
  const next = nextStopIndex(stops);
  const final = isFinalStatus(task.status);
  const colors = taskStatusColors[task.status] || taskStatusColors.PENDING;

  return (
    <Paper
      onClick={() => onSelect(task.id)}
      sx={{
        p: 2,
        borderRadius: 3,
        cursor: 'pointer',
        border: selected ? '2px solid #0F4F48' : '1px solid rgba(15, 79, 72, 0.12)',
        boxShadow: selected ? '0 6px 24px rgba(15, 79, 72, 0.18)' : 'none',
        transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
        '&:hover': { borderColor: 'rgba(15, 79, 72, 0.4)' },
      }}
    >
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography
            sx={{ fontFamily: font, fontWeight: 700, fontSize: '1rem', wordBreak: 'break-word' }}
          >
            {task.name}
          </Typography>
          <Typography color="textSecondary" sx={{ fontFamily: font, fontSize: '0.8rem' }}>
            {deviceName}
          </Typography>
        </Box>
        <Chip
          label={t(statusLabelKey(task.status))}
          size="small"
          sx={{
            flexShrink: 0,
            bgcolor: colors.bg,
            color: colors.color,
            border: `1px solid ${colors.border}`,
            fontWeight: 600,
            fontSize: '0.7rem',
            borderRadius: '6px',
            fontFamily: font,
          }}
        />
      </Box>

      <Typography
        sx={{ mt: 1, fontFamily: font, fontSize: '0.8rem', fontWeight: 600, color: '#0F4F48' }}
      >
        {fillTemplate(t('taskReachedCount'), { n: progress.reached, total: progress.total })}
      </Typography>
      {!final && next >= 0 && (
        <Typography color="textSecondary" sx={{ fontFamily: font, fontSize: '0.8rem' }}>
          {`${t('taskNextStop')}: ${stopDisplayLabel(stops[next], next, t)}`}
        </Typography>
      )}

      <Box
        onClick={(event) => event.stopPropagation()}
        sx={{ mt: 1.5, display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}
      >
        {task.status === 'PENDING' && (
          <Tooltip title={t('taskStart')}>
            <IconButton size="small" onClick={() => onStart(task.id)} sx={actionSx('#2196f3')}>
              <PlayArrowIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        {task.status === 'IN_PROGRESS' && (
          <Tooltip title={t('taskComplete')}>
            <IconButton size="small" onClick={() => onComplete(task.id)} sx={actionSx('#4caf50')}>
              <CheckCircleIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        {!final && (
          <Tooltip title={t('taskCancel')}>
            <IconButton size="small" onClick={() => onCancel(task.id)} sx={actionSx('#9e9e9e')}>
              <CancelIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        {!final && (
          <Tooltip title={t('sharedEdit')}>
            <IconButton
              size="small"
              onClick={() => onEdit(task.id)}
              sx={{
                bgcolor: 'rgba(15, 79, 72, 0.1)',
                color: '#0F4F48',
                borderRadius: '10px',
                width: 34,
                height: 34,
                '&:hover': { bgcolor: 'rgba(15, 79, 72, 0.2)' },
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        {!final && <TaskLinkMenu task={task} onTaskUpdated={onTaskUpdated} />}
        <Box sx={{ ml: 'auto' }}>
          <CollectionActions
            itemId={task.id}
            endpoint="tasks"
            onReload={() => onRemoved(task.id)}
          />
        </Box>
      </Box>

      {selected && stops.length > 0 && (
        <Box component="ol" sx={{ listStyle: 'none', m: 0, mt: 1.5, p: 0 }}>
          {stops.map((stop, index) => (
            <StopRow key={index} stop={stop} index={index} next={!final && index === next} t={t} />
          ))}
        </Box>
      )}
    </Paper>
  );
};

export default TaskListItem;
