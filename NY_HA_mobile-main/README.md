# NY HAVANA Mobile 

Application mobile de gestion d'assurances pour les clients de **NY HAVANA**. Cette solution permet aux assurés de consulter leurs contrats, suivre leurs échéances et localiser les agences de proximité.

##  Fonctionnalités

- **Authentification Sécurisée** : Connexion via numéro de téléphone et nom (vérification dans la base de données centrale).
- **Tableau de Bord** : Vue d'ensemble des contrats d'assurance actifs.
- **Gestion des Contrats** : Détails complets de chaque police d'assurance.
- **Suivi des Échéances** : Calendrier des paiements et rappels des échéances à venir.
- **Localisation d'Agences** : Carte interactive intégrant toutes les agences NY HAVANA avec leurs coordonnées.
- **Profil Utilisateur** : Consultation et mise à jour des informations personnelles de l'assuré.
- **Historique** : Journal des activités et des interactions.

##  Stack Technique

### Backend
- **Runtime** : Node.js
- **Framework** : Express.js
- **Base de données** : PostgreSQL
- **Authentification** : JSON Web Token (JWT)
- **Sécurité** : Bcryptjs (pour le hachage), CORS, Middleware de vérification de token.

### Frontend
- **Framework** : React Native avec Expo (SDK 54)
- **Navigation** : Expo Router & React Navigation
- **Cartographie** : React Native Maps
- **Stockage Local** : AsyncStorage
- **UI/UX** : Composants personnalisés avec `react-native-vector-icons`.

##  Structure du Projet

```text
NY_HA/
├── backend/           # API REST Node.js
│   ├── config/        # Configuration (Base de données, etc.)
│   ├── routes/        # Endpoints de l'API (auth, assurances, agences...)
│   ├── index.js       # Point d'entrée du serveur
│   └── .env           # Variables d'environnement (non inclut dans git)
├── frontend/          # Application Mobile Expo
│   ├── app/           # Structure Expo Router (Screens & Layouts)
│   ├── assets/        # Images, icônes et polices
│   ├── components/    # Composants React réutilisables
│   ├── services/      # Appels API et logique d'authentification
│   └── app.json       # Configuration Expo
└── README.md          # Documentation du projet
```

##  Installation et Configuration

### 1. Prérequis
- Node.js (v18+)
- PostgreSQL installé et configuré
- Expo Go (sur votre mobile) ou un émulateur

### 2. Configuration du Backend
```bash
cd backend
npm install
```
Créez un fichier `.env` à la racine du dossier `backend` :
```env
DB_USER=votre_utilisateur
DB_HOST=votre_hote
DB_NAME=votre_db
DB_PASSWORD=votre_mot_de_passe
DB_PORT=5432
PORT=5000
JWT_SECRET=votre_secret_tres_long_et_aleatoire
```
Démarrez le serveur :
```bash
npm run dev
```

### 3. Configuration du Frontend
```bash
cd frontend
npm install
```
Configurez l'URL de l'API dans `frontend/services/api.js` (remplacez par votre IP locale pour tester sur mobile) :
```javascript
const API_URL = 'http://VOTRE_IP_LOCALE:5000/api';
```
Lancez l'application :
```bash
npx expo start
```

##  Sécurité
L'application utilise des JSON Web Tokens (JWT) pour sécuriser tous les échanges entre le mobile et le serveur. Les données sensibles sont stockées dans PostgreSQL et les mots de passe (si applicables) sont hachés.

##  Licence
Ce projet est développé pour **NY HAVANA**.
