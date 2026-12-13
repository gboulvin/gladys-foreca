import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig coerces numeric strings and trims the key', () => {
  const config = normalizeConfig({
    latitude: '48.8',
    longitude: '2.3',
    poll_frequency: '3600',
    api_key: ' abc ',
  });
  assert.equal(config.latitude, 48.8);
  assert.equal(config.longitude, 2.3);
  assert.equal(config.poll_frequency, 3600);
  assert.equal(config.api_key, 'abc');
});

test('normalizeConfig only accepts the two known units', () => {
  assert.equal(normalizeConfig({ unit: 'fahrenheit' }).unit, 'fahrenheit');
  assert.equal(normalizeConfig({ unit: 'kelvin' }).unit, 'celsius');
});
