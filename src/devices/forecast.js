// -----------------------------------------------------------------------------
// Device type: FORECAST (one per location).
//
// Read-only sensors refreshed by polling from the Foreca cloud, plus two scene
// triggers fired on a TRANSITION (rain starts, the sky condition changes).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchForecast } from '../foreca.js';

const DEVICE_TYPE = 'forecast';
const logger = createLogger({ name: DEVICE_TYPE });

// Scene trigger keys, as declared in the manifest. Keys are forever.
export const RAIN_STARTED_TRIGGER = 'rain_started';
export const CONDITION_CHANGED_TRIGGER = 'condition_changed';

// Last data read, shared with the widget and the scene action.
let latest = null;
export const getLatest = () => latest;
export const resetLatest = () => {
  latest = null;
};

/**
 * Platform id of the device: the observed place, rounded to 2 decimals
 * (about 1 km), which is also the precision Foreca answers with.
 */
export function platformId({ latitude, longitude }) {
  return `location-${latitude.toFixed(2)}_${longitude.toFixed(2)}`;
}

// Feature keys: also the keys of the normalized forecast (see foreca.js).
const FEATURE = {
  TEMPERATURE: 'temperature',
  FEELS_LIKE: 'feels_like',
  HUMIDITY: 'humidity',
  PRESSURE: 'pressure',
  WIND_SPEED: 'wind_speed',
  WIND_DIRECTION: 'wind_direction',
  PRECIP_RATE: 'precip_rate',
  UV_INDEX: 'uv_index',
  CONDITION: 'condition',
};
export const FEATURE_KEYS = FEATURE;

const numeric = (name, key, category, type, unit, min, max) => ({
  key,
  feature: { name, category, type, unit, min, max },
});

function featureDefs(config) {
  const tempUnit =
    config.unit === 'fahrenheit' ? DEVICE_FEATURE_UNITS.FAHRENHEIT : DEVICE_FEATURE_UNITS.CELSIUS;
  const { DECIMAL, INTEGER } = DEVICE_FEATURE_TYPES.SENSOR;
  const C = DEVICE_FEATURE_CATEGORIES;
  return [
    numeric('Temperature', FEATURE.TEMPERATURE, C.TEMPERATURE_SENSOR, DECIMAL, tempUnit, -90, 150),
    numeric('Feels like', FEATURE.FEELS_LIKE, C.TEMPERATURE_SENSOR, DECIMAL, tempUnit, -90, 150),
    numeric(
      'Humidity',
      FEATURE.HUMIDITY,
      C.HUMIDITY_SENSOR,
      INTEGER,
      DEVICE_FEATURE_UNITS.PERCENT,
      0,
      100,
    ),
    numeric(
      'Pressure',
      FEATURE.PRESSURE,
      C.PRESSURE_SENSOR,
      DECIMAL,
      DEVICE_FEATURE_UNITS.HECTO_PASCAL,
      800,
      1200,
    ),
    numeric(
      'Wind speed',
      FEATURE.WIND_SPEED,
      C.SPEED_SENSOR,
      DECIMAL,
      DEVICE_FEATURE_UNITS.KILOMETER_PER_HOUR,
      0,
      500,
    ),
    numeric(
      'Wind direction',
      FEATURE.WIND_DIRECTION,
      C.ANGLE_SENSOR,
      INTEGER,
      DEVICE_FEATURE_UNITS.DEGREE,
      0,
      360,
    ),
    numeric(
      'Precipitation rate',
      FEATURE.PRECIP_RATE,
      C.PRECIPITATION_SENSOR,
      DECIMAL,
      DEVICE_FEATURE_UNITS.MILLIMETER_PER_HOUR,
      0,
      500,
    ),
    numeric(
      'UV index',
      FEATURE.UV_INDEX,
      C.UV_SENSOR,
      INTEGER,
      DEVICE_FEATURE_UNITS.UV_INDEX,
      0,
      15,
    ),
  ];
}

// Normalized forecast field behind each numeric feature.
const SOURCE = {
  [FEATURE.TEMPERATURE]: 'temperature',
  [FEATURE.FEELS_LIKE]: 'feelsLike',
  [FEATURE.HUMIDITY]: 'humidity',
  [FEATURE.PRESSURE]: 'pressure',
  [FEATURE.WIND_SPEED]: 'windSpeed',
  [FEATURE.WIND_DIRECTION]: 'windDirection',
  [FEATURE.PRECIP_RATE]: 'precipRate',
  [FEATURE.UV_INDEX]: 'uvIndex',
};

/**
 * Fire the scene events for the change between two reads. One event per
 * transition, never one per poll; nothing on the very first read (there is
 * nothing to compare with).
 */
async function fireTransitions(gladys, deviceId, previous, next) {
  if (!previous) {
    return;
  }
  if (previous.precipRate === 0 && next.precipRate > 0) {
    await gladys.publishSceneEvent(RAIN_STARTED_TRIGGER, {
      device: deviceId,
      rate: next.precipRate,
      probability: next.precipProbability,
    });
  }
  if (previous.condition && next.condition && previous.condition !== next.condition) {
    await gladys.publishSceneEvent(CONDITION_CHANGED_TRIGGER, {
      device: deviceId,
      condition: next.condition,
      previous_condition: previous.condition,
      temperature: next.temperature,
    });
  }
}

export const forecast = {
  key: DEVICE_TYPE,
  sceneTriggers: [RAIN_STARTED_TRIGGER, CONDITION_CHANGED_TRIGGER],

  deviceExternalId(gladys, config) {
    return gladys.externalIds(DEVICE_TYPE, platformId(config)).device;
  },

  featureExternalId(gladys, config, key) {
    return gladys.externalIds(DEVICE_TYPE, platformId(config)).feature(key);
  },

  buildDevice(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, platformId(config));
    return {
      name: `Foreca ${config.latitude.toFixed(2)}, ${config.longitude.toFixed(2)}`,
      external_id: ids.device,
      // The poll frequency is read once, at creation: the user's own interval
      // is applied by the poll dispatcher (createPoller in ./index.js).
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        ...featureDefs(config).map(({ key, feature }) => ({
          ...feature,
          external_id: ids.feature(key),
          read_only: true,
          has_feedback: false,
          keep_history: true,
        })),
        {
          name: 'Condition',
          external_id: ids.feature(FEATURE.CONDITION),
          category: DEVICE_FEATURE_CATEGORIES.TEXT,
          type: DEVICE_FEATURE_TYPES.TEXT.TEXT,
          min: 0,
          max: 0,
          read_only: true,
          has_feedback: false,
          keep_history: false,
        },
      ],
    };
  },

  actions: {
    // The "Test the API key" button of the Configuration screen.
    async test_api(gladys, { config }) {
      logger.info('Action test_api -> live request to Foreca');
      const data = await fetchForecast(config);
      return {
        en: `Foreca OK: ${data.temperature}° and ${data.condition ?? 'no condition'} right now.`,
        fr: `Foreca OK : ${data.temperature}° et ${data.condition ?? 'pas de condition'} actuellement.`,
        de: `Foreca OK: ${data.temperature}° und ${data.condition ?? 'keine Angabe'} im Moment.`,
        es: `Foreca OK: ${data.temperature}° y ${data.condition ?? 'sin condición'} ahora mismo.`,
      };
    },
  },

  /**
   * Read Foreca, publish the states, fire the transitions. Resolves with the
   * normalized data. A failed request throws and keeps the previous data.
   */
  async onPoll(gladys, config) {
    logger.info('Refreshing the Foreca data...');
    const data = await fetchForecast(config);
    const ids = gladys.externalIds(DEVICE_TYPE, platformId(config));

    const states = [];
    for (const [key, field] of Object.entries(SOURCE)) {
      if (data[field] !== null) {
        states.push({ device_feature_external_id: ids.feature(key), state: data[field] });
      }
    }
    if (data.condition) {
      states.push({
        device_feature_external_id: ids.feature(FEATURE.CONDITION),
        text: data.condition,
      });
    }
    if (states.length > 0) {
      await gladys.publishStates(states);
    }

    const previous = latest;
    latest = data;
    await fireTransitions(gladys, ids.device, previous, data);
    return data;
  },
};
