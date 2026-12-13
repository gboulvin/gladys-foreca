import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { fetchForecast, locationOf } from '../src/foreca.js';
import { normalizeConfig } from '../src/config.js';
import { mockFetch } from './helpers.js';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const config = normalizeConfig({ api_key: 'secret-key', latitude: 48.85, longitude: 2.35 });

test('locationOf puts the longitude first', () => {
  assert.equal(locationOf(config), '2.35,48.85');
});

test('fetchForecast normalizes the current weather and today', async () => {
  mockFetch();
  const data = await fetchForecast(config);
  assert.equal(data.temperature, 7.5);
  assert.equal(data.feelsLike, 4);
  assert.equal(data.humidity, 81);
  assert.equal(data.condition, 'Cloudy');
  assert.equal(data.todayMin, 3);
  assert.equal(data.todayMax, 9);
});

test('the key travels in the header, never in the URL', async () => {
  const calls = mockFetch();
  await fetchForecast(config);
  assert.equal(calls.length, 2);
  for (const call of calls) {
    assert.equal(call.options.headers.Authorization, 'Bearer secret-key');
    assert.ok(!call.url.includes('secret-key'));
    assert.match(call.url, /2\.35,48\.85/);
  }
});

test('the Fahrenheit unit is requested when configured', async () => {
  const calls = mockFetch();
  await fetchForecast({ ...config, unit: 'fahrenheit' });
  assert.match(calls[0].url, /tempunit=F/);
});

test('missing fields come back as null', async () => {
  mockFetch({ current: { temperature: 1 }, daily: [] });
  const data = await fetchForecast(config);
  assert.equal(data.humidity, null);
  assert.equal(data.todayMax, null);
});

test('no key, refused key and server errors throw', async () => {
  mockFetch();
  await assert.rejects(() => fetchForecast({ ...config, api_key: '' }), /key missing/);
  mockFetch({ status: 401 });
  await assert.rejects(() => fetchForecast(config), /refused the API key/);
  mockFetch({ status: 503 });
  await assert.rejects(() => fetchForecast(config), /HTTP 503/);
});
