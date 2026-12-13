// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js with `gladys.onSceneAction(key, ...)`. Scene TRIGGERS are fired by
// the device (see src/devices/forecast.js).
//
// Never fire a scene event as a consequence of a received action: a scene bound
// to that event would loop through the integration. `refresh_forecast` reads
// with `forecast.onPoll`, which only fires on a real change of the weather.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { forecast } from './devices/forecast.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read Foreca right now and hand the values to the next actions of the scene.
  async refresh_forecast(gladys, { config }) {
    logger.info('Scene action refresh_forecast');
    const data = await forecast.onPoll(gladys, config);
    return {
      temperature: data.temperature,
      condition: data.condition ?? '',
      rain_probability: data.precipProbability,
    };
  },
};
