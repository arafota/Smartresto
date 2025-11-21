# SmartResto - Application de Gestion de Restaurant

SmartResto est une application web conçue pour la gestion complète des restaurants, incluant la gestion des fournisseurs, des stocks, des commandes, et plus encore.

## Mode de démonstration

L'application inclut un mode de démonstration qui permet de la tester sans avoir besoin d'un backend fonctionnel. Ce mode utilise des données factices pour simuler l'interaction avec le serveur.

### Comptes de démonstration

Vous pouvez vous connecter avec les identifiants suivants :

| Email             | Mot de passe  | Rôle         |
|-------------------|---------------|--------------|
| mourad@gmail.com  | password123   | Manager      |
| admin@demo.com    | password123   | Administrateur |
| user@test.com     | password123   | Utilisateur  |

### Activation/Désactivation du mode démo

Le mode de démonstration est activé par défaut. Pour le désactiver, modifiez la variable `VUE_APP_MOCK_API` dans le fichier `.env` :

```
VUE_APP_MOCK_API=false
```

## Installation et démarrage

```bash
# Installation des dépendances
npm install

# Démarrage du serveur de développement
npm run serve

# Compilation pour la production
npm run build

# Exécution des tests
npm run test
```

## Structure du projet

```
frontend/smartresto-frontend/
├── public/                 # Fichiers publics (index.html, favicons)
├── src/                    # Code source de l'application
│   ├── assets/             # Images, fichiers statiques
│   ├── components/         # Composants Vue réutilisables
│   ├── pages/              # Pages principales de l'application
│   ├── plugins/            # Plugins (axios, fontawesome)
│   ├── router/             # Configuration des routes
│   ├── services/           # Services pour interagir avec l'API
│   ├── App.vue             # Composant racine
│   └── main.js             # Point d'entrée de l'application
├── .env                    # Variables d'environnement
└── package.json            # Dépendances et scripts
```

## Fonctionnalités principales

- Authentification et gestion des utilisateurs
- Tableau de bord avec statistiques
- Gestion des fournisseurs
- Inventaire et gestion des stocks
- Système de commandes
- Gestion des menus et des catégories
- Prédictions basées sur l'IA pour l'optimisation des stocks

## Technologies utilisées

- Vue.js 3
- Vue Router
- Axios pour les requêtes HTTP
- Font Awesome pour les icônes
- ESLint pour la qualité du code
