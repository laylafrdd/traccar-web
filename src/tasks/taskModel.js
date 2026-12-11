export const MAX_STOPS = 50;
export const MAX_LABEL_LENGTH = 128;
export const MAX_NOTE_LENGTH = 500;
export const MAX_NAME_LENGTH = 128;
export const MAX_ROUTE_WAYPOINTS = 3;
export const TASK_EVENT_TYPES = [
  'taskStarted',
  'taskWaypointReached',
  'taskCompleted',
  'taskCancelled',
];

const STATUS_LABEL_KEYS = {
  PENDING: 'taskStatusPending',
  IN_PROGRESS: 'taskStatusInProgress',
  COMPLETED: 'taskStatusCompleted',
  CANCELLED: 'taskStatusCancelled',
};

const MAPS_DIR_URL = 'https://www.google.com/maps/dir/?api=1&';

export const isFinalStatus = (status) => status === 'COMPLETED' || status === 'CANCELLED';

export const statusLabelKey = (status) => STATUS_LABEL_KEYS[status];

export const fillTemplate = (template, values = {}) => {
  if (template == null) {
    return '';
  }
  return String(template).replace(/\{(\w+)\}/g, (token, key) =>
    Object.hasOwn(values, key) ? String(values[key]) : token,
  );
};

const parseJsonArray = (json) => {
  if (typeof json !== 'string') {
    return [];
  }
  try {
    const value = JSON.parse(json);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const toStop = (waypoint, reached) => ({
  latitude: waypoint.latitude,
  longitude: waypoint.longitude,
  label: waypoint.label ?? '',
  note: waypoint.note ?? '',
  reached,
});

export const parseTaskStops = (task) => {
  const statuses = parseJsonArray(task.waypointStatus);
  return parseJsonArray(task.waypoints).map((waypoint, index) =>
    toStop(waypoint, statuses[index]?.reached === true),
  );
};

export const linkViewStops = (view) =>
  (view.waypoints ?? []).map((waypoint) => toStop(waypoint, waypoint.reached === true));

export const reachedPrefixCount = (stops) => {
  const index = stops.findIndex((stop) => !stop.reached);
  return index < 0 ? stops.length : index;
};

export const nextStopIndex = (stops) => stops.findIndex((stop) => !stop.reached);

export const taskProgress = (stops) => {
  const next = nextStopIndex(stops);
  return {
    reached: stops.filter((stop) => stop.reached).length,
    total: stops.length,
    next: next < 0 ? null : next + 1,
  };
};

export const stopDisplayLabel = (stop, index, t) =>
  stop.label.trim() || fillTemplate(t('taskStopNumber'), { n: index + 1 });

let lastStopKey = 0;

// Client-only React key for a draft stop; draftToPayload never serializes it.
const withKey = (stop) => {
  lastStopKey += 1;
  return { ...stop, key: lastStopKey };
};

export const newDraft = (deviceId) => ({
  taskId: null,
  status: 'PENDING',
  name: '',
  deviceId,
  reachRadius: '100',
  stops: [],
});

export const draftFromTask = (task) => ({
  taskId: task.id,
  status: task.status,
  name: task.name,
  deviceId: task.deviceId,
  reachRadius: String(task.reachRadius),
  stops: parseTaskStops(task).map(withKey),
});

export const lockedStopCount = (draft) =>
  draft.status === 'IN_PROGRESS' ? reachedPrefixCount(draft.stops) : 0;

const isEditableIndex = (draft, index) =>
  Number.isInteger(index) && index >= lockedStopCount(draft) && index < draft.stops.length;

export const appendStop = (draft, latitude, longitude) => {
  if (draft.stops.length >= MAX_STOPS) {
    return draft;
  }
  return {
    ...draft,
    stops: [...draft.stops, withKey({ latitude, longitude, label: '', note: '', reached: false })],
  };
};

export const moveStop = (draft, from, to) => {
  if (!isEditableIndex(draft, from) || !isEditableIndex(draft, to)) {
    return draft;
  }
  const stops = [...draft.stops];
  const [stop] = stops.splice(from, 1);
  stops.splice(to, 0, stop);
  return { ...draft, stops };
};

export const removeStop = (draft, index) => {
  if (!isEditableIndex(draft, index)) {
    return draft;
  }
  return { ...draft, stops: draft.stops.filter((_, i) => i !== index) };
};

export const updateStop = (draft, index, { label, note }) => {
  if (!isEditableIndex(draft, index)) {
    return draft;
  }
  const stops = [...draft.stops];
  stops[index] = {
    ...stops[index],
    ...(label !== undefined ? { label } : {}),
    ...(note !== undefined ? { note } : {}),
  };
  return { ...draft, stops };
};

const error = (field, key, values = {}) => ({ field, key, values });

export const validateDraft = (draft) => {
  const name = draft.name.trim();
  if (!name) {
    return error('name', 'taskNameRequired');
  }
  if (name.length > MAX_NAME_LENGTH) {
    return error('name', 'taskNameTooLong');
  }
  if (draft.deviceId === '') {
    return error('deviceId', 'taskVehicleRequired');
  }
  const radiusText = String(draft.reachRadius).trim();
  const radius = Number(radiusText);
  if (!radiusText || !Number.isFinite(radius) || radius <= 0) {
    return error('reachRadius', 'taskReachRadiusInvalid');
  }
  const { stops } = draft;
  if (!stops.length) {
    return error('stops', 'taskStopsRequired');
  }
  if (stops.length > MAX_STOPS) {
    return error('stops', 'taskStopsLimit', { max: MAX_STOPS });
  }
  const locked = lockedStopCount(draft);
  if (draft.status === 'IN_PROGRESS' && locked === stops.length) {
    return error('stops', 'taskUnreachedStopRequired');
  }
  for (let index = locked; index < stops.length; index += 1) {
    const values = { n: index + 1 };
    const label = stops[index].label.trim();
    if (!label) {
      return error('stops', 'taskStopLabelRequired', values);
    }
    if (label.length > MAX_LABEL_LENGTH) {
      return error('stops', 'taskStopLabelTooLong', values);
    }
    if (stops[index].note.trim().length > MAX_NOTE_LENGTH) {
      return error('stops', 'taskStopNoteTooLong', values);
    }
  }
  return null;
};

export const visibleError = (error, touched, attempted) =>
  error && (attempted || touched[error.field]) ? error : null;

export const draftToPayload = (draft) => ({
  name: draft.name.trim(),
  deviceId: draft.deviceId,
  reachRadius: Number(draft.reachRadius),
  waypoints: JSON.stringify(
    draft.stops.map(({ latitude, longitude, label, note }) => ({
      latitude,
      longitude,
      ...(label.trim() ? { label: label.trim() } : {}),
      ...(note.trim() ? { note: note.trim() } : {}),
    })),
  ),
});

const coordinates = (stop) => `${stop.latitude.toFixed(6)},${stop.longitude.toFixed(6)}`;

export const navigateUrl = (stop) =>
  MAPS_DIR_URL +
  new URLSearchParams({
    destination: coordinates(stop),
    travelmode: 'driving',
    dir_action: 'navigate',
  });

export const routeUrl = (remainingStops) => {
  if (!remainingStops.length) {
    return null;
  }
  const covered = Math.min(remainingStops.length, MAX_ROUTE_WAYPOINTS + 1);
  const params = new URLSearchParams({ destination: coordinates(remainingStops[covered - 1]) });
  if (covered > 1) {
    params.set(
      'waypoints',
      remainingStops
        .slice(0, covered - 1)
        .map(coordinates)
        .join('|'),
    );
  }
  params.set('travelmode', 'driving');
  return { url: MAPS_DIR_URL + params, covered };
};

export const driverLinkUrl = (origin, token) => `${origin}/driver/${encodeURIComponent(token)}`;

export const whatsappUrl = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;

export const taskEventMessage = (event) =>
  TASK_EVENT_TYPES.includes(event.type) ? event.attributes?.message || null : null;
