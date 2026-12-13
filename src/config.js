// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults MUST stay consistent with the manifest defaults.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  api_key: '',
  latitude: 48.8566, // Paris
  longitude: 2.3522,
  unit: 'celsius', // 'celsius' | 'fahrenheit'
  // Seconds between two refreshes. Each refresh costs 2 requests, the free
  // Foreca plan allows 2000 a day.
  poll_frequency: 1800,
};

/**
 * Merge the user config with the defaults and force the types (a form can
 * send numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    api_key: String(raw.api_key ?? DEFAULT_CONFIG.api_key).trim(),
    latitude: Number(raw.latitude ?? DEFAULT_CONFIG.latitude),
    longitude: Number(raw.longitude ?? DEFAULT_CONFIG.longitude),
    unit: raw.unit === 'fahrenheit' ? 'fahrenheit' : 'celsius',
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
  };
}
