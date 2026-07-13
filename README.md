# Plateforme d'évaluation des enseignants — EPCCI

Application web permettant d'automatiser l'évaluation des enseignants de l'EPCCI :
gestion des référentiels, campagnes d'évaluation, collecte anonyme des réponses
étudiantes et tableaux de bord décisionnels.

> Projet réalisé dans le cadre du module **Node.js, Express.js & React.js** (MRGL2, 2025-2026).

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Frontend | React 18 + Vite + Ant Design + Recharts |
| Backend | Node.js + Express.js |
| Base de données | MongoDB (Atlas) + Mongoose |
| Authentification | JWT (access + refresh tokens) |

## Architecture

```
PROJET_FINAL/
├── backend/          API REST (Express + MongoDB)
│   └── src/
│       ├── config/       connexion DB, variables d'env
│       ├── models/       9 schémas Mongoose
│       ├── controllers/  logique des routes
│       ├── services/     logique métier (stats, audit)
│       ├── routes/       endpoints REST
│       ├── middlewares/  auth JWT, rôles, validation, erreurs
│       ├── validators/   schémas Zod
│       ├── utils/        helpers (tokens, mailer, réponses)
│       └── seed/         données de démonstration
├── frontend/         Interface React
│   └── src/
│       ├── api/          couche axios + intercepteurs JWT
│       ├── components/   composants réutilisables
│       ├── context/      AuthContext
│       ├── layouts/      AdminLayout
│       ├── pages/        écrans (auth, dashboard, CRUD, campagnes, public)
│       └── routes/       routes protégées par rôle
└── docs/             documentation (API, manuel, installation)
```

## Démarrage rapide

Voir le [guide d'installation détaillé](docs/guide-installation/README.md).

```bash
# 1. Backend
cd backend
cp .env.example .env          # renseigner MONGODB_URI (Atlas)
npm install
npm run seed                  # données de démonstration
npm run dev                   # http://localhost:5000

# 2. Frontend (nouveau terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173
```

## Comptes de démonstration (après `npm run seed`)

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Administrateur | admin@epcci.ci | Admin@2026 |
| Responsable pédagogique | responsable@epcci.ci | Respo@2026 |

## Fonctionnalités

- **Authentification JWT** multi-rôles (Admin / Responsable) + accès public étudiant par lien
- **Gestion** des enseignants, matières, classes, critères, années académiques (CRUD complet)
- **Campagnes d'évaluation** avec cycle de vie (brouillon → active → clôturée) et génération de lien + QR code
- **Formulaire étudiant** anonyme avec anti-double-vote
- **Tableau de bord** : statistiques générales, moyennes par enseignant/matière/classe, Top 5 / Flop 5
- **Résultats détaillés** par campagne (graphiques, répartition des appréciations, commentaires)
- Sécurité : bcrypt, helmet, CORS, rate-limiting, validation Zod, journal d'audit
