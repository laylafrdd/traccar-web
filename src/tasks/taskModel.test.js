import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  MAX_STOPS,
  appendStop,
  draftFromTask,
  draftToPayload,
  driverLinkUrl,
  fillTemplate,
  isFinalStatus,
  linkViewStops,
  lockedStopCount,
  moveStop,
  navigateUrl,
  newDraft,
  nextStopIndex,
  parseTaskStops,
  reachedPrefixCount,
  removeStop,
  routeUrl,
  statusLabelKey,
  stopDisplayLabel,
  taskEventMessage,
  taskProgress,
  updateStop,
  validateDraft,
  visibleError,
  whatsappUrl,
} from './taskModel.js';

const stop = (overrides = {}) => ({
  latitude: 1,
  longitude: 2,
  label: 'A',
  note: '',
  reached: false,
  ...overrides,
});

const draft = (overrides = {}) => ({
  taskId: 1,
  status: 'PENDING',
  name: 'Trip',
  deviceId: 5,
  reachRadius: '100',
  stops: [stop({ label: 'A' }), stop({ label: 'B' }), stop({ label: 'C' })],
  ...overrides,
});

const inProgress = () =>
  draft({
    status: 'IN_PROGRESS',
    stops: [stop({ label: 'A', reached: true }), stop({ label: 'B' }), stop({ label: 'C' })],
  });

describe('status helpers', () => {
  test('final statuses', () => {
    assert.equal(isFinalStatus('COMPLETED'), true);
    assert.equal(isFinalStatus('CANCELLED'), true);
    assert.equal(isFinalStatus('PENDING'), false);
    assert.equal(isFinalStatus('IN_PROGRESS'), false);
  });

  test('status label keys', () => {
    assert.equal(statusLabelKey('PENDING'), 'taskStatusPending');
    assert.equal(statusLabelKey('IN_PROGRESS'), 'taskStatusInProgress');
    assert.equal(statusLabelKey('COMPLETED'), 'taskStatusCompleted');
    assert.equal(statusLabelKey('CANCELLED'), 'taskStatusCancelled');
  });
});

describe('fillTemplate', () => {
  test('replaces every known token and keeps unknown ones', () => {
    assert.equal(fillTemplate('{n} of {total}, {n} {x}', { n: 2, total: 5 }), '2 of 5, 2 {x}');
  });

  test('null template yields empty string', () => {
    assert.equal(fillTemplate(null, { n: 1 }), '');
  });
});

describe('parseTaskStops', () => {
  test('legacy task without labels and null status', () => {
    const stops = parseTaskStops({
      waypoints: JSON.stringify([
        { latitude: 1, longitude: 2, reached: true },
        { latitude: 3, longitude: 4 },
      ]),
      waypointStatus: null,
    });
    assert.deepEqual(stops, [
      { latitude: 1, longitude: 2, label: '', note: '', reached: false },
      { latitude: 3, longitude: 4, label: '', note: '', reached: false },
    ]);
  });

  test('labels, notes and statuses are zipped', () => {
    const stops = parseTaskStops({
      waypoints: JSON.stringify([
        { latitude: 1, longitude: 2, label: 'A', note: 'gate' },
        { latitude: 3, longitude: 4, label: 'B' },
      ]),
      waypointStatus: JSON.stringify([{ reached: true, reachedAt: 5 }, { reached: false }]),
    });
    assert.deepEqual(stops, [
      { latitude: 1, longitude: 2, label: 'A', note: 'gate', reached: true },
      { latitude: 3, longitude: 4, label: 'B', note: '', reached: false },
    ]);
  });

  test('short status list is padded with unreached', () => {
    const stops = parseTaskStops({
      waypoints: JSON.stringify([
        { latitude: 1, longitude: 2 },
        { latitude: 3, longitude: 4 },
      ]),
      waypointStatus: JSON.stringify([{ reached: true }]),
    });
    assert.deepEqual(
      stops.map((s) => s.reached),
      [true, false],
    );
  });

  test('long status list is truncated', () => {
    const stops = parseTaskStops({
      waypoints: JSON.stringify([{ latitude: 1, longitude: 2 }]),
      waypointStatus: JSON.stringify([{ reached: true }, { reached: true }]),
    });
    assert.equal(stops.length, 1);
    assert.equal(stops[0].reached, true);
  });

  test('invalid JSON yields no stops and unreached statuses', () => {
    assert.deepEqual(parseTaskStops({ waypoints: 'not json', waypointStatus: '[]' }), []);
    assert.deepEqual(parseTaskStops({}), []);
    const stops = parseTaskStops({
      waypoints: JSON.stringify([{ latitude: 1, longitude: 2 }]),
      waypointStatus: '{broken',
    });
    assert.equal(stops[0].reached, false);
  });
});

describe('linkViewStops', () => {
  test('maps the public DTO', () => {
    assert.deepEqual(
      linkViewStops({
        waypoints: [
          { latitude: 1, longitude: 2, label: 'A', reached: true },
          { latitude: 3, longitude: 4, note: 'n', reached: false },
        ],
      }),
      [
        { latitude: 1, longitude: 2, label: 'A', note: '', reached: true },
        { latitude: 3, longitude: 4, label: '', note: 'n', reached: false },
      ],
    );
  });

  test('missing waypoints yields empty list', () => {
    assert.deepEqual(linkViewStops({ name: 'x', status: 'COMPLETED' }), []);
  });
});

describe('progress', () => {
  const stops = [
    stop({ reached: true }),
    stop({ reached: true }),
    stop({ reached: false }),
    stop({ reached: true }),
  ];

  test('reached prefix and next stop', () => {
    assert.equal(reachedPrefixCount(stops), 2);
    assert.equal(nextStopIndex(stops), 2);
    assert.deepEqual(taskProgress(stops), { reached: 3, total: 4, next: 3 });
  });

  test('all reached has no next stop', () => {
    const done = [stop({ reached: true })];
    assert.equal(nextStopIndex(done), -1);
    assert.deepEqual(taskProgress(done), { reached: 1, total: 1, next: null });
  });

  test('stopDisplayLabel falls back to the numbered template', () => {
    const t = (key) => ({ taskStopNumber: 'Stop {n}' })[key];
    assert.equal(stopDisplayLabel(stop({ label: '  Depot ' }), 0, t), 'Depot');
    assert.equal(stopDisplayLabel(stop({ label: '  ' }), 2, t), 'Stop 3');
  });
});

describe('drafts', () => {
  test('newDraft defaults', () => {
    assert.deepEqual(newDraft(7), {
      taskId: null,
      status: 'PENDING',
      name: '',
      deviceId: 7,
      reachRadius: '100',
      stops: [],
    });
  });

  test('draftFromTask', () => {
    const d = draftFromTask({
      id: 3,
      status: 'IN_PROGRESS',
      name: 'Trip',
      deviceId: 9,
      reachRadius: 50,
      waypoints: JSON.stringify([{ latitude: 1, longitude: 2, label: 'A' }]),
      waypointStatus: JSON.stringify([{ reached: true }]),
    });
    const { stops, ...rest } = d;
    assert.deepEqual(rest, {
      taskId: 3,
      status: 'IN_PROGRESS',
      name: 'Trip',
      deviceId: 9,
      reachRadius: '50',
    });
    const [{ key, ...first }] = stops;
    assert.notEqual(key, undefined);
    assert.deepEqual(first, { latitude: 1, longitude: 2, label: 'A', note: '', reached: true });
  });

  test('draft stops get distinct client keys', () => {
    const d = draftFromTask({
      id: 3,
      status: 'PENDING',
      name: 'Trip',
      deviceId: 9,
      reachRadius: 50,
      waypoints: JSON.stringify([
        { latitude: 1, longitude: 2 },
        { latitude: 1, longitude: 2 },
      ]),
    });
    const appended = appendStop(appendStop(d, 1, 2), 1, 2);
    const keys = appended.stops.map((s) => s.key);
    assert.equal(new Set(keys).size, 4);
    assert.ok(keys.every((key) => key !== undefined));
  });

  test('lockedStopCount only applies while in progress', () => {
    assert.equal(lockedStopCount(inProgress()), 1);
    assert.equal(lockedStopCount({ ...inProgress(), status: 'PENDING' }), 0);
  });
});

describe('draft ops', () => {
  test('appendStop adds an unreached unlabeled stop', () => {
    const d = draft({ stops: [] });
    const next = appendStop(d, 1.5, 2.5);
    assert.notEqual(next, d);
    const [{ key, ...added }] = next.stops;
    assert.notEqual(key, undefined);
    assert.deepEqual(added, { latitude: 1.5, longitude: 2.5, label: '', note: '', reached: false });
    assert.deepEqual(d.stops, []);
  });

  test('appendStop is illegal when full', () => {
    const d = draft({ stops: Array.from({ length: MAX_STOPS }, () => stop()) });
    assert.equal(appendStop(d, 1, 2), d);
  });

  test('moveStop reorders, keys travel with their stops', () => {
    const d = draft({
      stops: [
        stop({ label: 'A', key: 1 }),
        stop({ label: 'B', key: 2 }),
        stop({ label: 'C', key: 3 }),
      ],
    });
    assert.deepEqual(
      moveStop(d, 0, 2).stops.map((s) => [s.label, s.key]),
      [
        ['B', 2],
        ['C', 3],
        ['A', 1],
      ],
    );
  });

  test('moveStop is illegal across the locked prefix or out of range', () => {
    const d = inProgress();
    assert.equal(moveStop(d, 0, 1), d);
    assert.equal(moveStop(d, 1, 0), d);
    assert.equal(moveStop(d, 1, 3), d);
    assert.equal(moveStop(d, -1, 1), d);
    assert.deepEqual(
      moveStop(d, 2, 1).stops.map((s) => s.label),
      ['A', 'C', 'B'],
    );
  });

  test('removeStop', () => {
    const d = inProgress();
    assert.equal(removeStop(d, 0), d);
    assert.deepEqual(
      removeStop(d, 1).stops.map((s) => s.label),
      ['A', 'C'],
    );
  });

  test('updateStop', () => {
    const d = inProgress();
    assert.equal(updateStop(d, 0, { label: 'X' }), d);
    const next = updateStop(d, 2, { note: 'ring bell' });
    assert.deepEqual(next.stops[2], stop({ label: 'C', note: 'ring bell' }));
    assert.equal(updateStop(next, 2, { label: 'Z' }).stops[2].note, 'ring bell');
  });
});

describe('validateDraft', () => {
  const error = (d) => {
    const result = validateDraft(d);
    return result && [result.field, result.key, result.values];
  };

  test('valid draft', () => {
    assert.equal(validateDraft(draft()), null);
    assert.equal(validateDraft(inProgress()), null);
  });

  test('name', () => {
    assert.deepEqual(error(draft({ name: '   ' })), ['name', 'taskNameRequired', {}]);
    assert.equal(validateDraft(draft({ name: 'x'.repeat(129) })).key, 'taskNameTooLong');
    assert.equal(validateDraft(draft({ name: 'x'.repeat(128) })), null);
  });

  test('vehicle', () => {
    assert.deepEqual(error(draft({ deviceId: '' })), ['deviceId', 'taskVehicleRequired', {}]);
  });

  test('reach radius', () => {
    for (const reachRadius of ['', '  ', 'abc', '0', '-5', 'Infinity']) {
      assert.deepEqual(
        error(draft({ reachRadius })),
        ['reachRadius', 'taskReachRadiusInvalid', {}],
        reachRadius,
      );
    }
    assert.equal(validateDraft(draft({ reachRadius: '0.5' })), null);
  });

  test('stops count', () => {
    assert.deepEqual(error(draft({ stops: [] })), ['stops', 'taskStopsRequired', {}]);
    const tooMany = Array.from({ length: MAX_STOPS + 1 }, () => stop());
    assert.deepEqual(error(draft({ stops: tooMany })), ['stops', 'taskStopsLimit', { max: 50 }]);
  });

  test('in progress needs an unreached stop', () => {
    const d = draft({ status: 'IN_PROGRESS', stops: [stop({ reached: true })] });
    assert.equal(validateDraft(d).key, 'taskUnreachedStopRequired');
  });

  test('stop labels and notes, skipping the locked prefix', () => {
    assert.deepEqual(error(draft({ stops: [stop(), stop({ label: ' ' })] })).slice(1), [
      'taskStopLabelRequired',
      { n: 2 },
    ]);
    assert.deepEqual(error(draft({ stops: [stop({ label: 'x'.repeat(129) })] })).slice(1), [
      'taskStopLabelTooLong',
      { n: 1 },
    ]);
    assert.deepEqual(
      error(draft({ stops: [stop(), stop(), stop({ note: 'x'.repeat(501) })] })).slice(1),
      ['taskStopNoteTooLong', { n: 3 }],
    );
    const legacy = draft({
      status: 'IN_PROGRESS',
      stops: [stop({ label: '', reached: true }), stop({ label: 'B' })],
    });
    assert.equal(validateDraft(legacy), null);
  });
});

describe('visibleError', () => {
  const nameError = { field: 'name', key: 'taskNameRequired', values: {} };

  test('hidden until the field is touched', () => {
    assert.equal(visibleError(nameError, {}, false), null);
    assert.equal(visibleError(nameError, { reachRadius: true }, false), null);
    assert.equal(visibleError(nameError, { name: true }, false), nameError);
  });

  test('shown for any field after a save attempt', () => {
    assert.equal(visibleError(nameError, {}, true), nameError);
  });

  test('no error stays null', () => {
    assert.equal(visibleError(null, { name: true }, true), null);
  });
});

describe('draftToPayload', () => {
  test('trims and omits blank label/note', () => {
    const payload = draftToPayload(
      draft({
        name: '  Trip ',
        reachRadius: '75',
        stops: [
          stop({ label: ' A ', note: ' n ', reached: true, key: 11 }),
          stop({ latitude: 3, longitude: 4, label: '  ', note: '', key: 12 }),
        ],
      }),
    );
    assert.deepEqual(payload, {
      name: 'Trip',
      deviceId: 5,
      reachRadius: 75,
      waypoints: JSON.stringify([
        { latitude: 1, longitude: 2, label: 'A', note: 'n' },
        { latitude: 3, longitude: 4 },
      ]),
    });
  });
});

describe('urls', () => {
  test('navigateUrl', () => {
    assert.equal(
      navigateUrl({ latitude: -6.2, longitude: 106.816 }),
      'https://www.google.com/maps/dir/?api=1&destination=-6.200000%2C106.816000&travelmode=driving&dir_action=navigate',
    );
  });

  const points = (count) =>
    Array.from({ length: count }, (_, i) => stop({ latitude: i + 1, longitude: 100 + i }));

  test('routeUrl empty', () => {
    assert.equal(routeUrl([]), null);
  });

  test('routeUrl single stop has no waypoints', () => {
    const { url, covered } = routeUrl(points(1));
    assert.equal(covered, 1);
    assert.equal(
      url,
      'https://www.google.com/maps/dir/?api=1&destination=1.000000%2C100.000000&travelmode=driving',
    );
  });

  test('routeUrl four stops', () => {
    const { url, covered } = routeUrl(points(4));
    assert.equal(covered, 4);
    const params = new URL(url).searchParams;
    assert.equal(params.get('destination'), '4.000000,103.000000');
    assert.equal(
      params.get('waypoints'),
      '1.000000,100.000000|2.000000,101.000000|3.000000,102.000000',
    );
    assert.match(url, /waypoints=1\.000000%2C100\.000000%7C2\.000000/);
  });

  test('routeUrl six stops covers only four', () => {
    const { url, covered } = routeUrl(points(6));
    assert.equal(covered, 4);
    const params = new URL(url).searchParams;
    assert.equal(params.get('destination'), '4.000000,103.000000');
    assert.equal(params.get('waypoints').split('|').length, 3);
  });

  test('driver link and whatsapp', () => {
    assert.equal(driverLinkUrl('https://x.test', 'a b/c'), 'https://x.test/driver/a%20b%2Fc');
    assert.equal(whatsappUrl('Hi "x": y'), 'https://wa.me/?text=Hi%20%22x%22%3A%20y');
  });
});

describe('taskEventMessage', () => {
  test('task event shows its message', () => {
    assert.equal(
      taskEventMessage({ type: 'taskWaypointReached', attributes: { message: 'Stop 2' } }),
      'Stop 2',
    );
    assert.equal(taskEventMessage({ type: 'taskStarted', attributes: {} }), null);
  });

  test('other events show nothing', () => {
    assert.equal(
      taskEventMessage({ type: 'geofenceEnter', attributes: { message: 'zone' } }),
      null,
    );
  });
});
