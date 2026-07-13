# Documentation API REST — Plateforme d'évaluation EPCCI

**URL de base :** `http://localhost:5000/api/v1`

## Conventions

Toutes les réponses suivent le format :

```json
{ "success": true, "message": "OK", "data": { ... }, "meta": { ... } }
```

En cas d'erreur :

```json
{ "success": false, "message": "Description de l'erreur", "errors": [ ... ] }
```

### Authentification

Les routes protégées attendent un en-tête :

```
Authorization: Bearer <accessToken>
```

L'`accessToken` expire au bout de 15 min ; utiliser `/auth/refresh` avec le `refreshToken` (valable 7 jours) pour en obtenir un nouveau.

### Rôles

| Rôle | Droits |
|------|--------|
| `ADMIN` | Accès total (CRUD + campagnes + stats) |
| `RESPONSABLE` | Lecture seule (consultation, stats) |
| Étudiant (public) | Accès à un formulaire via token, sans authentification |

### Pagination et filtres (routes de liste)

| Paramètre | Description |
|-----------|-------------|
| `page` | Numéro de page (défaut 1) |
| `limit` | Éléments par page (défaut 10, max 100) |
| `search` | Recherche texte |
| `actif` | Filtre `true`/`false` |

---

## 1. Authentification — `/auth`

### POST `/auth/login`
Connexion (Admin ou Responsable). *Public.*

**Body**
```json
{ "email": "admin@epcci.ci", "password": "Admin@2026" }
```
**Réponse 200**
```json
{
  "success": true,
  "message": "Connexion reussie",
  "data": {
    "user": { "_id": "...", "nom": "...", "role": "ADMIN" },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

### POST `/auth/refresh`
Renouvelle l'access token. *Public.*
**Body :** `{ "refreshToken": "eyJ..." }`

### POST `/auth/logout`
Révoque le refresh token. *Authentifié.*

### GET `/auth/me`
Profil de l'utilisateur connecté. *Authentifié.*

### POST `/auth/change-password`
*Authentifié.*
**Body :** `{ "ancienMotDePasse": "...", "nouveauMotDePasse": "..." }`

---

## 2. Enseignants — `/enseignants`

| Méthode | Endpoint | Rôle | Description |
|---------|----------|------|-------------|
| GET | `/enseignants` | Admin, Responsable | Liste paginée (`?search=&specialite=`) |
| GET | `/enseignants/:id` | Admin, Responsable | Détail |
| POST | `/enseignants` | Admin | Création |
| PUT | `/enseignants/:id` | Admin | Modification |
| DELETE | `/enseignants/:id` | Admin | Suppression (soft) |

**Body (POST/PUT)**
```json
{
  "nom": "Kouassi",
  "prenoms": "Jean-Marc",
  "email": "jm.kouassi@epcci.ci",
  "telephone": "0707010101",
  "specialite": "Developpement Web"
}
```

---

## 3. Matières — `/matieres`

Mêmes méthodes/rôles que les enseignants.

**Body**
```json
{ "code": "DEV101", "libelle": "Developpement Web", "volumeHoraire": 60 }
```

---

## 4. Classes — `/classes`

**Body**
```json
{ "filiere": "Genie Logiciel", "niveau": "Master 2", "effectif": 25 }
```

---

## 5. Critères — `/criteres`

**Body**
```json
{
  "libelle": "L'enseignant maitrise son sujet",
  "categorie": "Pedagogie",
  "poids": 1,
  "ordre": 2
}
```
`categorie` ∈ `Pedagogie | Communication | Comportement | Organisation`.

---

## 6. Années académiques — `/annees`

**Body**
```json
{ "libelle": "2025-2026", "dateDebut": "2025-10-01", "dateFin": "2026-07-31", "active": true }
```

---

## 7. Campagnes — `/campagnes`

| Méthode | Endpoint | Rôle | Description |
|---------|----------|------|-------------|
| GET | `/campagnes` | Admin, Responsable | Liste (`?statut=&enseignant=`) |
| GET | `/campagnes/:id` | Admin, Responsable | Détail |
| POST | `/campagnes` | Admin | Création (statut BROUILLON) |
| PUT | `/campagnes/:id` | Admin | Modification (BROUILLON uniquement) |
| PATCH | `/campagnes/:id/activer` | Admin | Active + génère le lien/token |
| PATCH | `/campagnes/:id/cloturer` | Admin | Clôture |
| DELETE | `/campagnes/:id` | Admin | Suppression (BROUILLON uniquement) |

**Body (POST)**
```json
{
  "titre": "Evaluation DEV101 - Master 2",
  "enseignant": "<id>",
  "matiere": "<id>",
  "classe": "<id>",
  "criteres": ["<id1>", "<id2>"],
  "dateEvaluation": "2026-06-15"
}
```

**Body (PATCH /activer)** — optionnel
```json
{ "emailDestinataire": "responsable.classe@epcci.ci" }
```
**Réponse :** renvoie la campagne + `lien` public.

---

## 8. Espace public étudiant — `/public`

### GET `/public/evaluation/:token`
Récupère le formulaire d'évaluation. *Public.* Erreur 403 si la campagne n'est pas ACTIVE.

**Réponse 200**
```json
{
  "data": {
    "campagneId": "...",
    "enseignant": { "nom": "...", "prenoms": "..." },
    "matiere": { "code": "DEV101", "libelle": "..." },
    "classe": { "filiere": "...", "niveau": "..." },
    "criteres": [ { "_id": "...", "libelle": "...", "categorie": "..." } ]
  }
}
```

### POST `/public/evaluation/:token`
Soumet une évaluation. *Public.* Anti-double-vote par empreinte (IP + navigateur).

**Body**
```json
{
  "notes": [
    { "critere": "<id1>", "valeur": 4 },
    { "critere": "<id2>", "valeur": 3 }
  ],
  "commentaire": "Très bon enseignant."
}
```
`valeur` ∈ `1` (Insuffisant) … `4` (Excellent). Tous les critères doivent être notés.
**Erreur 409 :** évaluation déjà soumise.

---

## 9. Statistiques — `/stats`

*Authentifié (Admin + Responsable).*

| Endpoint | Description |
|----------|-------------|
| GET `/stats/dashboard` | Chiffres globaux (nb évaluations, enseignants, matières, réponses, moyenne) |
| GET `/stats/enseignants` | Moyenne + nb réponses par enseignant |
| GET `/stats/enseignants/:id` | Détail d'un enseignant (moyenne globale + par critère) |
| GET `/stats/classement?limit=5` | Top N meilleurs / moins bien notés |
| GET `/stats/par-matiere` | Moyenne par matière |
| GET `/stats/par-classe` | Nb d'évaluations par classe |
| GET `/stats/campagne/:id` | Résultats détaillés d'une campagne |

---

## Codes HTTP

| Code | Signification |
|------|---------------|
| 200 | Succès |
| 201 | Ressource créée |
| 400 | Requête invalide (validation) |
| 401 | Non authentifié / token invalide |
| 403 | Accès refusé (rôle insuffisant) |
| 404 | Ressource introuvable |
| 409 | Conflit (doublon, déjà voté) |
| 429 | Trop de requêtes (rate limiting) |
| 500 | Erreur serveur |
