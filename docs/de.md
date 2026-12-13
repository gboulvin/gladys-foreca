# Foreca

Foreca-Wettervorhersage in Gladys: aktuelle Lage und Tagesvorhersage für Ihren Ort, aus der Foreca-Cloud gelesen.

## Installation

Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen. Suchen Sie **Foreca** und klicken Sie auf **Installieren**.

## Konfiguration

1. Erstellen Sie ein kostenloses Konto auf [developer.foreca.com](https://developer.foreca.com/) und kopieren Sie den Schlüssel der Seite **My API** (der kostenlose Tarif ist nur für nicht kommerzielle Nutzung).
2. Geben Sie im Tab **Konfiguration** den **API-Schlüssel**, den **Breiten-** und **Längengrad** Ihres Zuhauses und die Temperatureinheit ein.
3. Klicken Sie auf **API-Schlüssel testen** und speichern Sie.

Die Daten werden standardmäßig alle 30 Minuten aktualisiert (mindestens 15 Minuten). Jede Aktualisierung kostet 2 Anfragen; der kostenlose Tarif erlaubt 2000 pro Tag.

## Verwendung

Die Integration legt pro Ort ein Gerät an mit Temperatur, gefühlter Temperatur, Luftfeuchtigkeit, Luftdruck, Windgeschwindigkeit und -richtung, Niederschlagsrate, UV-Index und Wetterlage. Fügen Sie sie Ihren Dashboards hinzu. Ändern Sie die Koordinaten, wird ein neues Gerät angelegt.

## Szenen und Dashboards

- **Auslöser „Regen beginnt“**: wird ausgelöst, wenn die Niederschlagsrate von null auf positiv steigt (Variablen: Rate, Wahrscheinlichkeit).
- **Auslöser „Wetterlage ändert sich“**: wird ausgelöst, wenn Foreca eine andere Lage meldet (Variablen: Lage, vorherige Lage, Temperatur).
- **Aktion „Vorhersage aktualisieren“**: liest Foreca jetzt und liefert Temperatur, Lage und Regenwahrscheinlichkeit.
- **Widget „Foreca-Vorhersage“**: Temperatur und Feuchte live, Wetterlage, Tagesspanne, Regenrisiko und eine Schaltfläche zum Aktualisieren.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-foreca/issues).
