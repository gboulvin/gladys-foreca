// -----------------------------------------------------------------------------
// Dashboard widgets. Each entry is keyed by the manifest widget `key`:
//   - get(gladys, { settings, language, units, config }): declarative content;
//   - action(gladys, { actionKey, params, settings, config }): a tapped button.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { FEATURE_KEYS, forecast, getLatest } from './devices/forecast.js';

const logger = createLogger({ name: 'widgets' });

export const FORECAST_WIDGET = 'forecast';
const ACTIONS = { REFRESH: 'refresh' };

const unitOf = (config) => (config.unit === 'fahrenheit' ? '°F' : '°C');
const round = (value) => Math.round(value * 10) / 10;

function statusItems(config, data) {
  const items = [];
  if (data?.condition) {
    items.push({
      label: { en: 'Now', fr: 'Maintenant', de: 'Jetzt', es: 'Ahora' },
      icon: 'cloud',
      value: data.condition,
      color: WIDGET_COLORS.PRIMARY,
    });
  }
  if (data?.todayMin !== null && data?.todayMax !== null && data) {
    items.push({
      label: { en: 'Today', fr: "Aujourd'hui", de: 'Heute', es: 'Hoy' },
      icon: 'thermometer',
      value: `${round(data.todayMin)} / ${round(data.todayMax)} ${unitOf(config)}`,
      color: WIDGET_COLORS.NEUTRAL,
    });
  }
  if (data?.precipProbability !== null && data) {
    items.push({
      label: { en: 'Rain chance', fr: 'Risque de pluie', de: 'Regenrisiko', es: 'Prob. de lluvia' },
      icon: 'umbrella',
      value: `${data.precipProbability} %`,
      color: data.precipProbability >= 50 ? WIDGET_COLORS.WARNING : WIDGET_COLORS.NEUTRAL,
    });
  }
  return items;
}

export const WIDGETS = {
  [FORECAST_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${FORECAST_WIDGET}`);
      const data = getLatest();
      const components = [
        // Live tiles: they follow the published states, no TTL involved.
        {
          type: 'value',
          label: { en: 'Temperature', fr: 'Température', de: 'Temperatur', es: 'Temperatura' },
          icon: 'thermometer',
          device_feature: forecast.featureExternalId(gladys, config, FEATURE_KEYS.TEMPERATURE),
        },
        {
          type: 'value',
          label: { en: 'Humidity', fr: 'Humidité', de: 'Feuchte', es: 'Humedad' },
          icon: 'droplet',
          device_feature: forecast.featureExternalId(gladys, config, FEATURE_KEYS.HUMIDITY),
        },
      ];
      const items = statusItems(config, data);
      if (items.length > 0) {
        components.push({ type: 'status', items });
      } else {
        components.push({
          type: 'text',
          variant: 'caption',
          text: {
            en: 'No data yet: check the API key.',
            fr: "Pas encore de données : vérifiez la clé d'API.",
            de: 'Noch keine Daten: API-Schlüssel prüfen.',
            es: 'Aún sin datos: revise la clave de API.',
          },
        });
      }
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH },
      });
      // The computed rows change at each poll: a short TTL, plus the nudge
      // sent by index.js after every refresh.
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${FORECAST_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await forecast.onPoll(gladys, config);
        return {
          en: 'Forecast refreshed.',
          fr: 'Prévisions rafraîchies.',
          de: 'Vorhersage aktualisiert.',
          es: 'Previsión actualizada.',
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
