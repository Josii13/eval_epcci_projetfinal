# Guide d'installation — Plateforme d'évaluation EPCCI

Ce guide permet à un administrateur technique d'installer et d'exécuter l'application.

## 1. Prérequis

| Outil | Version minimale | Vérification |
|-------|------------------|--------------|
| Node.js | 18+ (testé sur 24) | `node --version` |
| npm | 9+ | `npm --version` |
| Compte MongoDB Atlas | — | https://www.mongodb.com/atlas |
| Git | 2+ | `git --version` |

## 2. Configuration de MongoDB Atlas

1. Créer un compte gratuit sur **MongoDB Atlas**.
2. Créer un cluster gratuit (M0).
3. Dans **Database Access**, créer un utilisateur (login + mot de passe).
4. Dans **Network Access**, autoriser votre IP (ou `0.0.0.0/0` en développement).
5. Cliquer sur **Connect → Drivers** et copier la chaîne de connexion, du type :
   ```
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/epcci_evaluation?retryWrites=true&w=majority
   ```

## 3. Installation du backend

```bash
cd backend
npm install
cp .env.example .env
```

Éditer le fichier `.env` :

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=<votre chaîne de connexion Atlas>
JWT_ACCESS_SECRET=<chaîne aléatoire longue>
JWT_REFRESH_SECRET=<autre chaîne aléatoire longue>
ADMIN_EMAIL=admin@epcci.ci
ADMIN_PASSWORD=Admin@2026
```

### Variables d'environnement

| Variable | Description |
|----------|-------------|
| `PORT` | Port du serveur API (défaut 5000) |
| `CLIENT_URL` | URL du frontend, pour CORS |
| `MONGODB_URI` | Chaîne de connexion MongoDB Atlas |
| `JWT_ACCESS_SECRET` | Secret de signature des access tokens |
| `JWT_REFRESH_SECRET` | Secret de signature des refresh tokens |
| `SMTP_*` | (optionnel) Configuration email pour l'envoi des liens |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Compte admin créé par le seed |

### Initialisation des données de démonstration

```bash
npm run seed          # insère enseignants, matières, classes, critères, campagnes
npm run seed:destroy  # (optionnel) vide toutes les collections
```

### Démarrage

```bash
npm run dev    # mode développement (rechargement auto)
npm start      # mode production
```

Le serveur démarre sur `http://localhost:5000`. Test : `http://localhost:5000/health`.

## 4. Installation du frontend

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

L'interface est accessible sur `http://localhost:5173`.

## 5. Commandes de démarrage (résumé)

| Emplacement | Commande | Rôle |
|-------------|----------|------|
| backend | `npm run seed` | Charger les données de démo |
| backend | `npm run dev` | Lancer l'API |
| frontend | `npm run dev` | Lancer l'interface |
| frontend | `npm run build` | Build de production |

## 6. Connexion

Ouvrir `http://localhost:5173`, puis se connecter avec :
- **admin@epcci.ci** / **Admin@2026** (administrateur)
- **responsable@epcci.ci** / **Respo@2026** (responsable pédagogique)
