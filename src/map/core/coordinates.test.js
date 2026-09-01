import assert from 'node:assert/strict';
import test from 'node:test';
import { hasValidCoordinates, isUsableMapPosition } from './coordinates.js';

test('accepts finite coordinates within geographic bounds, including zero', () => {
  assert.equal(hasValidCoordinates({ latitude: 0, longitude: 0 }), true);
  assert.equal(hasValidCoordinates({ latitude: -90, longitude: -180 }), true);
  assert.equal(hasValidCoordinates({ latitude: 90, longitude: 180 }), true);
});

test('rejects null, non-finite, and out-of-range coordinates', () => {
  assert.equal(hasValidCoordinates({ latitude: null, longitude: 106 }), false);
  assert.equal(hasValidCoordinates({ latitude: -6, longitude: undefined }), false);
  assert.equal(hasValidCoordinates({ latitude: Number.NaN, longitude: 106 }), false);
  assert.equal(hasValidCoordinates({ latitude: 91, longitude: 106 }), false);
  assert.equal(hasValidCoordinates({ latitude: -6, longitude: 181 }), false);
});

test('retains the automatic-camera sentinel only in usable map positions', () => {
  assert.equal(isUsableMapPosition({ latitude: 0, longitude: 0 }), false);
  assert.equal(isUsableMapPosition({ latitude: 0, longitude: 106 }), true);
});

test('does not treat a single zero coordinate as missing', () => {
  assert.equal(hasValidCoordinates({ latitude: -6.2, longitude: 0 }), true);
  assert.equal(isUsableMapPosition({ latitude: -6.2, longitude: 0 }), true);
});
