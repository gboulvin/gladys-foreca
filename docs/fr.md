# Foreca

Prévisions météo Foreca dans Gladys : conditions actuelles et prévisions du jour pour votre lieu, lues sur le cloud Foreca.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes. Cherchez **Foreca** et cliquez sur **Installer**.

## Configuration

1. Créez un compte gratuit sur [developer.foreca.com](https://developer.foreca.com/) et copiez la clé de la page **My API** (l'offre gratuite est réservée à un usage non commercial).
2. Dans l'onglet **Configuration**, saisissez la **clé d'API**, la **latitude** et la **longitude** de votre domicile, et l'unité de température.
3. Cliquez sur **Tester la clé d'API**, puis enregistrez.

Les données sont rafraîchies toutes les 30 minutes par défaut (15 minutes minimum). Chaque rafraîchissement coûte 2 requêtes ; l'offre gratuite en autorise 2000 par jour.

## Utilisation

L'intégration crée un appareil par lieu avec la température, la température ressentie, l'humidité, la pression, la vitesse et la direction du vent, l'intensité des précipitations, l'indice UV et la condition météo. Ajoutez-les à vos tableaux de bord. Si vous changez les coordonnées, un nouvel appareil est créé.

## Scènes et tableaux de bord

- **Déclencheur « La pluie commence »** : émis quand l'intensité des précipitations passe de zéro à positive (variables : intensité, probabilité).
- **Déclencheur « Le temps change »** : émis quand Foreca signale une autre condition (variables : condition, condition précédente, température).
- **Action « Rafraîchir les prévisions »** : lit Foreca maintenant et renvoie température, condition et probabilité de pluie.
- **Widget « Prévisions Foreca »** : température et humidité en direct, condition, min/max du jour, risque de pluie et bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-foreca/issues).
