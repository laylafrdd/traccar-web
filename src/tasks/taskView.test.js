import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { cameraCoordinates, filterTasks } from './taskView.js';

const tasks = {
  1: { id: 1, name: 'Morning delivery', deviceId: 10 },
  2: { id: 2, name: 'Pickup', deviceId: 20 },
  3: { id: 3, name: 'Orphan', deviceId: 99 },
};
const devices = { 10: { id: 10, name: 'Truck A' }, 20: { id: 20, name: 'Van B' } };

describe('filterTasks', () => {
  test('blank search keeps every task', () => {
    assert.deepEqual(
      filterTasks(tasks, devices, '  ').map((task) => task.id),
      [1, 2, 3],
    );
  });

  test('matches task name case-insensitively', () => {
    assert.deepEqual(
      filterTasks(tasks, devices, 'DELIV').map((task) => task.id),
      [1],
    );
  });

  test('matches device name', () => {
    assert.deepEqual(
      filterTasks(tasks, devices, 'van').map((task) => task.id),
      [2],
    );
  });

  test('task with an unknown device matches only by its name', () => {
    assert.deepEqual(
      filterTasks(tasks, devices, 'truck').map((task) => task.id),
      [1],
    );
  });
});

describe('cameraCoordinates', () => {
  const stops = [
    { latitude: 1, longitude: 2 },
    { latitude: 3, longitude: 4 },
  ];

  test('returns stops as [lng, lat]', () => {
    assert.deepEqual(cameraCoordinates(stops, null), [
      [2, 1],
      [4, 3],
    ]);
  });

  test('appends the vehicle position', () => {
    assert.deepEqual(cameraCoordinates(stops, { latitude: 5, longitude: 6 }), [
      [2, 1],
      [4, 3],
      [6, 5],
    ]);
  });

  test('returns null when there is nothing to fit', () => {
    assert.equal(cameraCoordinates([], null), null);
  });
});
