import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { resetLatest } from '../src/devices/forecast.js';
import { normalizeConfig } from '../src/config.js';
import { mockFetch } from './helpers.js';

const realFetch = globalThis.fetch;
beforeEach(resetLatest);
afterEach(() => {
  globalThis.fetch = realFetch;
});

test('refresh_forecast reads Foreca and returns the declared outputs', async () => {
  mockFetch();
  const gladys = createFakeGladys();
  const out = await SCENE_ACTIONS.refresh_forecast(gladys, {
    config: normalizeConfig({ api_key: 'k' }),
  });
  assert.deepEqual(out, { temperature: 7.5, condition: 'Cloudy', rain_probability: 30 });
  assert.ok(gladys.fake.states.length > 0);
});

test('refresh_forecast fails when Foreca does', async () => {
  mockFetch({ status: 500 });
  await assert.rejects(() =>
    SCENE_ACTIONS.refresh_forecast(createFakeGladys(), {
      config: normalizeConfig({ api_key: 'k' }),
    }),
  );
});
