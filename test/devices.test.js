import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { forecast, resetLatest } from '../src/devices/forecast.js';
import { normalizeConfig } from '../src/config.js';
import { CURRENT, mockFetch } from './helpers.js';

const realFetch = globalThis.fetch;
const config = normalizeConfig({ api_key: 'k' });
let gladys;

beforeEach(() => {
  gladys = createFakeGladys();
  resetLatest();
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

test('every feature carries name, min, max, read_only and has_feedback', () => {
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.ok(device.external_id);
  assert.ok(device.features.length > 0);
  for (const feature of device.features) {
    for (const field of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[field], undefined, `${feature.external_id}: ${field}`);
    }
  }
});

test('the device id follows the location, and the unit follows the config', () => {
  const paris = forecast.deviceExternalId(gladys, config);
  const lyon = forecast.deviceExternalId(gladys, { ...config, latitude: 45.76, longitude: 4.83 });
  assert.notEqual(paris, lyon);
  const [device] = buildDiscoveredDevices(gladys, normalizeConfig({ unit: 'fahrenheit' }));
  assert.equal(device.features[0].unit, 'fahrenheit');
});

test('onPoll publishes the states', async () => {
  mockFetch();
  await forecast.onPoll(gladys, config);
  const byId = Object.fromEntries(
    gladys.fake.states.map((s) => [s.device_feature_external_id, s.state ?? s.text]),
  );
  assert.equal(byId[forecast.featureExternalId(gladys, config, 'temperature')], 7.5);
  assert.equal(byId[forecast.featureExternalId(gladys, config, 'condition')], 'Cloudy');
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the first read fires nothing');
});

test('rain_started fires once, on the transition only', async () => {
  mockFetch();
  await forecast.onPoll(gladys, config);
  mockFetch({ current: { ...CURRENT, precipRate: 1.2 } });
  await forecast.onPoll(gladys, config);
  await forecast.onPoll(gladys, config);
  const rain = gladys.fake.sceneEvents.filter((e) => e.key === 'rain_started');
  assert.equal(rain.length, 1);
  assert.equal(rain[0].data.rate, 1.2);
  assert.equal(rain[0].data.device, forecast.deviceExternalId(gladys, config));
});

test('condition_changed fires when the condition differs', async () => {
  mockFetch();
  await forecast.onPoll(gladys, config);
  mockFetch({ current: { ...CURRENT, symbolPhrase: 'Snow' } });
  await forecast.onPoll(gladys, config);
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, 'condition_changed');
  assert.equal(event.data.condition, 'Snow');
  assert.equal(event.data.previous_condition, 'Cloudy');
});

test('a failed read throws and keeps the previous data', async () => {
  mockFetch();
  await forecast.onPoll(gladys, config);
  mockFetch({ status: 500 });
  await assert.rejects(() => forecast.onPoll(gladys, config));
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('the poller applies the user interval and ignores a stale device', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const calls = mockFetch();
  const poll = createPoller();
  const device = { external_id: forecast.deviceExternalId(gladys, config) };
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(await poll(gladys, device, config), false, 'not due yet');
  t.mock.timers.tick(1800 * 1000);
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(calls.length, 4);
  assert.equal(await poll(gladys, { external_id: 'other' }, config), false);
});

test('the test_api action answers in four languages', async () => {
  mockFetch();
  const message = await forecast.actions.test_api(gladys, { config });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /7\.5/);
  }
});
