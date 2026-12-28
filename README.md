# ChronicCare - Suivi à distance des maladies chroniques

Application web MERN (MongoDB, Express, React, Node.js) pour le suivi à distance de patients atteints de maladies chroniques et le partage de leurs mesures avec un médecin. Projet du cours MERN Stack - École Polytechnique de Sousse - 2026/2027.

## Liens

- Front-End (Vercel) : https://chroniccare-frontend.vercel.app
- API (Render) : https://chroniccare-api-zfz1.onrender.com

## Fonctionnalités

- Inscription et connexion (mot de passe haché avec bcrypt, authentification JWT)
- Deux rôles : patient (`user`) et médecin (`admin`, avec code d'invitation requis)
- Profil patient (pathologie suivie, date de naissance, seuils personnalisés)
- Mesures de glucose et de pression systolique : ajout, modification, suppression, filtres et courbes
- Détection automatique des mesures hors seuil et calcul du niveau de risque sur les 7 derniers jours
- Programmes de suivi : création / modification / suppression par les médecins, adhésion et désinscription des patients
- Espace médecin : liste des patients de ses programmes, niveaux de risque, détail patient, notes médicales et seuils personnalisables
- Assistant Gemini côté serveur : brouillon de description de programme (ton académique, patient-friendly ou concis) et résumé structuré en 3 points (routes protégées par JWT et limitées à 10 req/min)

## Les 5 modèles

| Modèle | Rôle | Relation |
|---|---|---|
| User | Identité, email, mot de passe haché et rôle (`user` / `admin`) | - |
| PatientProfile | Pathologie suivie, date de naissance et seuils personnalisés | 1:1 avec User |
| CareProgram | Programme de suivi avec médecins et patients participants | N:N avec User |
| Measurement | Type, valeur, date, statut anormal et patient propriétaire | 1:N depuis User |
| DoctorNote | Note médicale associée à une mesure | 1:N depuis Measurement |

## Structure

```text
chronic-care/
├── backend/
│   ├── config/
│   │   ├── constants.js
│   │   └── db.js
│   ├── controllers/
│   ├── middlewares/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── notFound.js
│   ├── models/
│   ├── routes/
│   ├── services/
│   │   └── geminiService.js
│   ├── utils/
│   ├── app.js
│   └── server.js
└── frontend/
    └── src/
        ├── components/
        ├── context/
        ├── hooks/
        ├── layouts/
        ├── pages/
        ├── routes/
        ├── services/api.js
        └── utils/
```

## Lancer le projet en local

Back-end :

```bash
cd backend
npm install
npm run dev
```

Fichier `backend/.env` :

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://...
JWT_SECRET=...
JWT_EXPIRES_IN=7d
CORS_ORIGINS=http://localhost:5173
DOCTOR_INVITE_CODE=...
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.5-flash-lite
```

Front-end :

```bash
cd frontend
npm install
npm run dev
```

Fichier `frontend/.env` :

```env
VITE_API_URL=http://localhost:5000/api
```

## Routes de l'API

| Méthode | Route | Accès |
|---|---|---|
| GET | `/` | Public |
| GET | `/api/health` | Public |
| GET | `/api/meta` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Connecté |
| GET / PUT | `/api/profile/me` | Patient |
| POST | `/api/measurements` | Patient |
| GET | `/api/measurements/me` | Patient |
| PUT / DELETE | `/api/measurements/:id` | Patient propriétaire |
| GET | `/api/measurements/:id/notes` | Patient propriétaire ou médecin autorisé |
| GET | `/api/patients` | Médecin |
| GET | `/api/patients/:id` | Médecin du programme |
| GET | `/api/patients/:id/measurements` | Médecin du programme |
| PUT | `/api/patients/:id/thresholds` | Médecin du programme |
| GET | `/api/programs` | Connecté |
| GET | `/api/programs/:id` | Connecté |
| POST | `/api/programs` | Médecin |
| PUT / DELETE | `/api/programs/:id` | Médecin du programme |
| POST | `/api/programs/:id/join` | Connecté |
| POST | `/api/programs/:id/leave` | Connecté |
| POST | `/api/notes` | Médecin autorisé |
| PUT / DELETE | `/api/notes/:id` | Auteur de la note |
| POST | `/api/ai/draft` | Connecté (10 req/min) |
| POST | `/api/ai/summarize` | Connecté (10 req/min) |
