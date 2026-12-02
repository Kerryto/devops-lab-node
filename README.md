# DevOps Lab – Student Project (Node.js + Jira/GitHub + CI/CD)

This repository is a **teaching template** for a 4-student DevOps mini-project.
It demonstrates a realistic workflow: **PLAN (Jira) → CODE (Git/VS Code) → BUILD/TEST (GitHub Actions) → REVIEW (PRs) → DEPLOY (optional)**.

> **What you get here**
> - Minimal **Express** API with auto-mounted routes
> - **Vitest + Supertest** for integration & unit tests
> - Coverage thresholds enforced in CI
> - **GitHub Actions** workflow for lint + tests + coverage artifact
> - Clear file layout for a team of 4

---

## Quickstart

Application MERN : **backend/** (Express + MongoDB Atlas) et **frontend/** (React + Vite).
Il faut deux terminaux.

**Terminal 1 – backend** (http://localhost:3000)

```bash
cd backend
npm ci
cp .env.example .env # puis mettre l'URI MongoDB Atlas dans MONGO_URI
npm run seed         # (optionnel) données d'exemple dans Atlas
npm run dev
npm test -- --coverage
```

**Terminal 2 – frontend** (http://localhost:5173)

```bash
cd frontend
npm ci
npm run dev
```

Vite redirige les appels `fetch('/api/...')` vers le backend (proxy dans `frontend/vite.config.js`).

Au démarrage, le terminal doit afficher :

```
Connected to MongoDB : tutormatch
API running at http://localhost:3000
```

Open `coverage/index.html` for a visual coverage report (locally).

---

## Routes

- `GET /` – basic JSON greeting
- `GET /health` – health check (200 OK)
- `GET /api` – message d'accueil de l'API (affiché par le frontend)
- `GET /version` – returns `{ version }` from `package.json`
- `GET /info` – returns `{ name, version, node, uptime }`
- `GET /boom` – triggers an error to test the global error handler

### API TutorMatch (MongoDB, Lab 7)

CRUD complet (`GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`) sur :

| Ressource | Filtres |
|---|---|
| `/api/users` | `?role=` |
| `/api/tutors` | `?city=` `?subject=` `?maxPrice=` |
| `/api/subjects` | `?level=` |
| `/api/slots` | `?tutorId=` `?available=true` |
| `/api/appointments` | `?studentId=` `?tutorId=` `?status=` |
| `/api/reviews` | `?tutorId=` `?minRating=` |

Codes : 200, 201, 204 ; 400 (champ manquant/invalide, id mal formé), 404, 409 (doublon, créneau déjà réservé).

Routes are **auto-mounted** from `src/routes/auto/*.route.js` so each student can add a file without touching `src/app.js` (fewer merge conflicts).

---

## Tests

- **Integration tests** (Supertest + Mongoose) in `test/integration/*.test.js` : route → contrôleur → modèle → MongoDB.
  La base est une **MongoDB en mémoire** (`mongodb-memory-server`, démarrée dans `test/helpers/globalSetup.js`) :
  les tests et la CI n'ont pas besoin d'Atlas ni du mot de passe.
- **Unit tests** in `test/unit/*.test.js` : fonctions de validation, schémas (`validate()`), query helpers (`getFilter()`), sans base.

Coverage thresholds (Lines/Functions/Statements ≥ 80%, Branches ≥ 70%) are set in `vitest.config.js`.  
If coverage drops below thresholds, CI fails and blocks the merge (quality gate).

---

## Branch & Commit Convention (Jira-friendly)

- Branch: `feature/<ISSUE-KEY>-<short-desc>` → e.g., `feature/SHMS-12-info-endpoint`
- Commit: `feat(<ISSUE-KEY>): <what>` → e.g., `feat(SHMS-12): implement /info endpoint`
- PR title: `<ISSUE-KEY> | <title>` → e.g., `SHMS-12 | Add /info endpoint`

If you install **GitHub for Jira**, issues will link automatically when the key appears in branch/commit/PR.

---

## CI (GitHub Actions)

A workflow is included at `.github/workflows/ci.yml` that runs on pushes and PRs to `main`:

- **build-and-test** (dossier `backend/`) : `npm ci`, `npm run lint`, `npm test -- --coverage`, upload de `coverage/`
- **frontend** (dossier `frontend/`) : `npm ci`, `npm run lint`, `npm run build`

> Badge (enable after first run):
>
> ```md
> ![CI](https://github.com/<org>/<repo>/actions/workflows/ci.yml/badge.svg)
> ```

---

## Project layout

```
backend/
  src/
    app.js          # Express app (routes /api/* + auto-mount + global error handler)
    index.js        # connexion MongoDB puis démarrage du serveur
    db/             # mongo.js (connexion), seed.js (données d'exemple)
    models/         # schémas Mongoose + middleware + query helpers
    controllers/    # logique métier et validation
    routes/         # *.routes.js : URL → fonction du contrôleur (aucune logique)
    routes/auto/    # /info, /version, /boom (auto-montées)
    utils/          # validation.js, errorHandler.js, ...
  test/
    integration/    # tests HTTP + MongoDB en mémoire
    unit/           # tests unitaires purs
    helpers/        # démarrage de la base de test
frontend/
  vite.config.js  # proxy /api → http://localhost:3000
  src/
    App.jsx       # React Router : /, /tutors, /slots, /appointments, /reviews, /users
    api.js        # fetch vers l'API (gestion des erreurs { error, message })
    hooks/        # useCollection : charger / créer / modifier / supprimer
    components/   # Header, TutorRow, UserRow (PropTypes), formulaires contrôlés…
    pages/        # une page par ressource
```

---

## Useful scripts

- `npm run dev` – start dev server with nodemon
- `npm test` – run all tests (Vitest)
- `npm test -- --coverage` – with coverage
- `npm run lint` – ESLint check
- `npm run seed` – remplit la base Atlas avec des données d'exemple (vide les collections avant)

Enjoy the lab!
