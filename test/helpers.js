// Shared test fixtures: a Foreca answer, and a fetch that serves it.
export const CURRENT = {
  time: '2026-12-13T19:00:00+01:00',
  symbolPhrase: 'Cloudy',
  temperature: 7.5,
  feelsLikeTemp: 4,
  relHumidity: 81,
  pressure: 1012.4,
  windSpeed: 14,
  windDir: 250,
  precipRate: 0,
  precipProb: 30,
  uvIndex: 0,
};
export const DAILY = [{ minTemp: 3, maxTemp: 9, symbolPhrase: 'Rain' }];

/** Replace globalThis.fetch; returns the list of calls. `current` can change between reads. */
export function mockFetch(state = {}) {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url: String(url), options });
    if (state.status && state.status !== 200) {
      return { ok: false, status: state.status };
    }
    const body = String(url).includes('/forecast/daily/')
      ? { forecast: state.daily ?? DAILY }
      : { current: state.current ?? CURRENT };
    return { ok: true, status: 200, json: async () => body };
  };
  return calls;
}
