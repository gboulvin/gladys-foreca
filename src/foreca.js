// -----------------------------------------------------------------------------
// Foreca cloud client (https://developer.foreca.com).
//
// Two calls per refresh: the current observation and the daily forecast. The
// API key goes in the Authorization header, never in the URL, so it cannot end
// up in a log line. Node provides `fetch` natively: no dependency needed.
// -----------------------------------------------------------------------------

const BASE_URL = 'https://weatherapi.foreca.net/api/v1';
const TIMEOUT_MS = 10_000;

const num = (value) => (value === undefined || value === null ? null : Number(value));
const finite = (value) => (Number.isFinite(value) ? value : null);

async function request(path, apiKey, params) {
  if (!apiKey) {
    throw new Error('Foreca API key missing');
  }
  const url = `${BASE_URL}/${path}?${new URLSearchParams(params)}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 401 || response.status === 403) {
    throw new Error(`Foreca refused the API key (HTTP ${response.status})`);
  }
  if (!response.ok) {
    throw new Error(`Foreca HTTP ${response.status}`);
  }
  return response.json();
}

/** Foreca addresses a place as `longitude,latitude` (longitude first). */
export function locationOf({ latitude, longitude }) {
  return `${longitude},${latitude}`;
}

function unitParams(config) {
  return { tempunit: config.unit === 'fahrenheit' ? 'F' : 'C', windunit: 'KMH' };
}

/**
 * Fetch and normalize the current weather and today's forecast.
 * Missing fields come back as `null`: the caller skips them.
 */
export async function fetchForecast(config) {
  const location = locationOf(config);
  const params = unitParams(config);
  const [currentBody, dailyBody] = await Promise.all([
    request(`current/${location}`, config.api_key, params),
    request(`forecast/daily/${location}`, config.api_key, { ...params, periods: 2 }),
  ]);
  const c = currentBody.current ?? {};
  const days = dailyBody.forecast ?? [];
  const today = days[0] ?? {};
  return {
    time: c.time ?? null,
    condition: c.symbolPhrase ?? null,
    temperature: finite(num(c.temperature)),
    feelsLike: finite(num(c.feelsLikeTemp)),
    humidity: finite(num(c.relHumidity)),
    pressure: finite(num(c.pressure)),
    windSpeed: finite(num(c.windSpeed)),
    windDirection: finite(num(c.windDir)),
    precipRate: finite(num(c.precipRate)),
    precipProbability: finite(num(c.precipProb)),
    uvIndex: finite(num(c.uvIndex)),
    todayMin: finite(num(today.minTemp)),
    todayMax: finite(num(today.maxTemp)),
    todayCondition: today.symbolPhrase ?? null,
  };
}
