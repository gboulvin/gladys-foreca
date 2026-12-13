import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { forecast, resetLatest } from '../src/devices/forecast.js';
import { FORECAST_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { mockFetch } from './helpers.js';

const realFetch = globalThis.fetch;
const config = normalizeConfig({ api_key: 'k' });
const widget = WIDGETS[FORECAST_WIDGET];
const gladys = createFakeGladys();
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

beforeEach(resetLatest);
afterEach(() => {
  globalThis.fetch = realFetch;
});

test('the content without data is valid and tells to check the key', async () => {
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.ok(content.components.some((c) => c.type === 'text'));
});

test('the content with data shows the status rows and is valid', async () => {
  mockFetch();
  await forecast.onPoll(gladys, config);
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items.length, 3);
});

test('the live tiles reference published features', async () => {
  const ids = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) {
    assert.ok(ids.has(tile.device_feature));
  }
});

test('the refresh button reads Foreca; an unknown action throws', async () => {
  mockFetch();
  const message = await widget.action(gladys, {
    actionKey: 'refresh',
    params: {},
    settings: {},
    config,
  });
  assert.ok(message.en);
  await assert.rejects(
    () => widget.action(gladys, { actionKey: 'nope', config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const g = createFakeGladys();
  refreshWidgets(g);
  assert.deepEqual(g.fake.widgetRefreshes, [FORECAST_WIDGET]);
});
