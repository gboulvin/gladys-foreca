// -----------------------------------------------------------------------------
// Entry point of the Foreca integration: SDK wiring only. Handlers are
// registered BEFORE connect(); the logic lives in src/.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { DEVICE_BLUEPRINTS, buildDiscoveredDevices, createPoller } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

const NO_KEY_MESSAGE = {
  en: 'Enter your Foreca API key in the configuration.',
  fr: "Saisissez votre clé d'API Foreca dans la configuration.",
  de: 'Geben Sie Ihren Foreca-API-Schlüssel in der Konfiguration ein.',
  es: 'Introduzca su clave de API de Foreca en la configuración.',
};
const FAILED_MESSAGE = {
  en: 'Foreca could not be read, check the API key and the logs.',
  fr: "Foreca n'a pas pu être lu, vérifiez la clé d'API et les logs.",
  de: 'Foreca konnte nicht gelesen werden, prüfen Sie Schlüssel und Logs.',
  es: 'No se pudo leer Foreca, revise la clave de API y los logs.',
};

gladys.onScanRequest(async () => {
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
});

// Polling: Gladys asks once a minute, the poller applies the user's interval.
const pollDevice = createPoller();
async function poll(device) {
  try {
    if (await pollDevice(gladys, device, config)) {
      await gladys.setConnectionStatus(true);
      refreshWidgets(gladys);
    }
  } catch (err) {
    logger.error('Poll failed', err.message);
    await gladys
      .setConnectionStatus(false, config.api_key ? FAILED_MESSAGE : NO_KEY_MESSAGE)
      .catch(() => {});
    throw err;
  }
}
gladys.onPoll(poll);

// Manifest actions (buttons of the Configuration screen).
for (const blueprint of DEVICE_BLUEPRINTS) {
  for (const [actionKey, handler] of Object.entries(blueprint.actions ?? {})) {
    gladys.onAction(actionKey, (fields) => handler(gladys, { fields, config }));
  }
}

// Scene actions (manifest `scene_actions`). Triggers are fired by the device.
for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

// Dashboard widgets (manifest `widgets`).
for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
  if (typeof widget.action === 'function') {
    gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
      widget.action(gladys, { actionKey, params, settings, config }),
    );
  }
}

// The location, the unit or the key changed: re-publish the device (idempotent
// upsert by external_id) and refresh the widget.
gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
    refreshWidgets(gladys);
    await gladys.setConnectionStatus(
      Boolean(config.api_key),
      config.api_key ? undefined : NO_KEY_MESSAGE,
    );
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Initialization failed, check the integration logs.',
        fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
        de: 'Initialisierung fehlgeschlagen, siehe Logs der Integration.',
        es: 'La inicialización falló, revise los logs de la integración.',
      })
      .catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Foreca integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
