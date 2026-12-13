# Foreca

Foreca weather forecasts in Gladys: current conditions and today's forecast for your location, read from the Foreca cloud.

## Installation

In Gladys, open **Integrations**, then the external integrations store. Search for **Foreca** and click **Install**.

## Configuration

1. Create a free account on [developer.foreca.com](https://developer.foreca.com/) and copy the key of the **My API** page (the free plan is for non-commercial use).
2. In the **Configuration** tab, enter the **API key**, the **latitude** and **longitude** of your home, and the temperature unit.
3. Click **Test the API key**, then save.

The data is refreshed every 30 minutes by default (15 minutes minimum). Each refresh costs 2 requests; the free plan allows 2000 requests per day.

## Usage

The integration creates one device per location with temperature, feels-like temperature, humidity, pressure, wind speed and direction, precipitation rate, UV index and the weather condition. Add them to your dashboards. If you change the coordinates, a new device is created.

## Scenes and dashboards

- **Trigger "Rain starts"**: fired when the precipitation rate goes from zero to positive (variables: rate, probability).
- **Trigger "Sky condition changes"**: fired when Foreca reports another condition (variables: condition, previous condition, temperature).
- **Action "Refresh the forecast"**: reads Foreca now and returns temperature, condition and rain probability.
- **Widget "Foreca forecast"**: live temperature and humidity, condition, today's min/max, rain chance and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-foreca/issues).
