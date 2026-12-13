// -----------------------------------------------------------------------------
// Device registry: the integration publishes ONE device per configured
// location (the forecast sensor, see ./forecast.js).
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { forecast } from './forecast.js';

export const DEVICE_BLUEPRINTS = [forecast];

// Every scene trigger key the devices fire: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher. Gladys polls once a minute; the refresh
 * interval the user chose (`poll_frequency`, seconds) is applied by skipping
 * the polls in between. A device that is not the one of the current location
 * (the user moved the location) is ignored. Resolves `true` when the data was
 * refreshed; a failed refresh is retried at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const blueprint = DEVICE_BLUEPRINTS.find(
      (bp) => bp.deviceExternalId(gladys, config) === device.external_id,
    );
    if (!blueprint) {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await blueprint.onPoll(gladys, config);
    lastReads.set(device.external_id, now);
    return true;
  };
}
