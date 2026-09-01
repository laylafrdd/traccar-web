import assert from 'node:assert/strict';
import test from 'node:test';
import { taskDeviceValue } from './taskDeviceValue.js';

test('preserves a loaded device ID and clears an unavailable one', () => {
  const devices = [{ id: 0 }, { id: 6 }];
  assert.equal(taskDeviceValue(0, devices), 0);
  assert.equal(taskDeviceValue(6, devices), 6);
  assert.equal(taskDeviceValue(null, devices), '');
  assert.equal(taskDeviceValue(99, devices), '');
});
