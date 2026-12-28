# ChronicCare — Suivi à distance des maladies chroniques

Application web MERN (MongoDB, Express, React et Node.js) pour le suivi des mesures de patients atteints de maladies chroniques et leur partage avec un médecin. L'assistant Gemini génère des brouillons génériques pour les programmes de suivi et des résumés structurés, sans remplacer un professionnel de santé. Projet MERN Stack — École Polytechnique de Sousse, 2026–2027.

## Liens

- Front-end (Vercel) : pas encore déployé.
- API (Render) : [https://chroniccare-api-zfz1.onrender.com](https://chroniccare-api-zfz1.onrender.com) — service créé, configuration de la connexion MongoDB à terminer.
- Dépôt GitHub : [RihemBenTekaya/ChronicCare](https://github.com/RihemBenTekaya/ChronicCare)

## Fonctionnalités

- Inscription et connexion avec mots de passe hachés par bcrypt et authentification JWT.
- Deux rôles : patient (`user`) et médecin (`admin`), avec code d'invitation requis pour les médecins.
- Profil patient : pathologie suivie, date de naissance et seuils de mesure appliqués.
- Enregistrement du glucose et de la pression systolique, avec date et heure facultatives.
- Détection automatique des mesures hors seuil et niveau de risque calculé sur les sept derniers jours.
- Tableau de bord patient avec courbes, historique filtrable, modification et suppression des mesures.
- Programmes de suivi : création et gestion par les médecins, adhésion et désinscription des patients.
- Tableau de bord médecin : patients de ses programmes, niveaux de risque, recherche et filtres.
- Détail patient avec historique, courbes, notes du médecin et seuils personnalisables.
- Assistant Gemini côté serveur : génération d'une description de programme avec choix du ton (académique, patient-friendly ou concis), et résumé en trois points avec temps de lecture.
- Routes Gemini protégées par JWT et limitées à 10 requêtes par minute et par adresse IP.

## Les 5 modèles

| Modèle | Rôle | Relation |
|---|---|---|
| `User` | Identité, email, mot de passe haché et rôle | Compte patient ou médecin |
| `PatientProfile` | Pathologie, date de naissance et seuils personnalisés | 1:1 avec `User` |
| `CareProgram` | Programme avec médecins et patients participants | N:N avec `User` |
| `Measurement` | Type, valeur, date, patient et statut anormal | 1:N depuis `User` |
| `DoctorNote` | Note d'un médecin associée à une mesure | 1:N depuis `Measurement` |

## Structure

```text
chronic-care/
├── backend/
│   ├── config/          # Connexion MongoDB et constantes
│   ├── controllers/     # Logique métier de l'API
│   ├── middlewares/     # Authentification et gestion des erreurs
│   ├── models/          # Schémas Mongoose
│   ├── routes/          # Routes REST et routes Gemini
│   ├── services/        # Intégration Gemini
│   ├── utils/
│   ├── app.js
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/     # Authentification globale
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       └── services/    # Appels API avec Axios
└── docs/
    ├── DEFENSE_GUIDE.md
    └── DEPLOYMENT.md
```

## Lancer le projet en local

Prérequis : Node.js 22 ou plus et un serveur MongoDB local en cours d'exécution. MongoDB Compass est un client graphique ; il ne remplace pas le serveur MongoDB.

### Back-end

Dans un terminal PowerShell, depuis la racine du dépôt :

```powershell
Set-Location .\backend
npm ci
npm run dev
```

Créer `backend/.env` (ne jamais le committer) avec la configuration locale :

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/chronic_care
JWT_SECRET=<secret-aleatoire-long>
JWT_EXPIRES_IN=7d
CORS_ORIGINS=http://localhost:5173
DOCTOR_INVITE_CODE=<code-medecin-prive>
GEMINI_API_KEY=<cle-gemini-privee>
GEMINI_MODEL=gemini-3.5-flash-lite
```

La clé Gemini est requise pour utiliser les fonctions IA. Elle reste uniquement côté serveur et ne doit jamais être ajoutée à une variable `VITE_*`. Les appels Gemini reçoivent uniquement le nom et la description générique d'un programme ; ne mettez jamais de données identifiantes ou de mesures personnelles de patients dans ces champs.

### Front-end

Dans un deuxième terminal, depuis la racine du dépôt :

```powershell
Set-Location .\frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Le front-end utilise `VITE_API_URL=http://localhost:5000/api` par défaut. Ouvrir [http://localhost:5173](http://localhost:5173).

Aucun compte ni aucune mesure de démonstration n'est préchargé. Créer les comptes depuis la page d'inscription ; le médecin a besoin du `DOCTOR_INVITE_CODE`.

## Routes de l'API

Les routes protégées nécessitent un jeton `Bearer <token>`.

| Méthode | Route | Accès |
|---|---|---|
| `GET` | `/` | Public — état de l'API |
| `GET` | `/api/health` | Public — état de l'API et de MongoDB |
| `GET` | `/api/meta` | Public — types, unités, seuils par défaut |
| `POST` | `/api/auth/register` | Public |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/auth/me` | Connecté |
| `GET`, `PUT` | `/api/profile/me` | Patient |
| `POST` | `/api/measurements` | Patient |
| `GET` | `/api/measurements/me` | Patient — filtres optionnels `type`, `from`, `to` |
| `PUT`, `DELETE` | `/api/measurements/:id` | Patient propriétaire |
| `GET` | `/api/measurements/:id/notes` | Patient propriétaire ou médecin autorisé |
| `GET` | `/api/patients` | Médecin — filtre de risque optionnel |
| `GET` | `/api/patients/:id` | Médecin du programme |
| `GET` | `/api/patients/:id/measurements` | Médecin du programme |
| `PUT` | `/api/patients/:id/thresholds` | Médecin du programme |
| `GET` | `/api/programs`, `/api/programs/:id` | Connecté |
| `POST` | `/api/programs` | Médecin |
| `PUT`, `DELETE` | `/api/programs/:id` | Médecin du programme |
| `POST` | `/api/programs/:id/join`, `/api/programs/:id/leave` | Connecté |
| `POST` | `/api/notes` | Médecin autorisé |
| `PUT`, `DELETE` | `/api/notes/:id` | Auteur de la note |
| `POST` | `/api/ai/draft` | Connecté — `{ "titre": "...", "ton": "patient-friendly" }` |
| `POST` | `/api/ai/summarize` | Connecté — `{ "titre": "...", "contenu": "..." }`, réponse JSON avec trois points |

Les deux routes IA partagent une limite de 10 requêtes par minute et par adresse IP. Le brouillon et le résumé sont informatifs : ils ne constituent ni un diagnostic ni une recommandation de traitement.

## Déploiement

Architecture prévue : MongoDB Atlas pour la base de données, Render pour l'API et Vercel pour le front-end.

- Sur Render, configurer `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `DOCTOR_INVITE_CODE`, `GEMINI_API_KEY`, `GEMINI_MODEL` et `CORS_ORIGINS`.
- Pour Render, utiliser le dossier racine `backend`, la commande de build `npm ci` et la commande de démarrage `npm start`.
- Sur Vercel, utiliser le dossier racine `frontend` et définir `VITE_API_URL` avec l'URL Render suivie de `/api`.
- Après le déploiement Vercel, ajouter son URL exacte dans `CORS_ORIGINS` sur Render (séparée par une virgule des autres origines autorisées).
- Garder tous les mots de passe, URI MongoDB et clés API dans les variables d'environnement des services, jamais dans Git.

## Notes importantes

- Les seuils par défaut (glucose et pression systolique) sont des valeurs de démonstration, pas un avis médical.
- Le niveau de risque est calculé d'après les mesures anormales des sept derniers jours : 0 = normal, 1–2 = avertissement, 3 ou plus = élevé.
- L'assistant Gemini n'interprète pas les mesures et ne donne pas de conseils médicaux personnalisés ; toute information générée doit être vérifiée par un professionnel de santé.
