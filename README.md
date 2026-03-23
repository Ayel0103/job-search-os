# Job Search OS

Application de bureau pour piloter une recherche d'emploi de bout en bout.
Centralisez vos offres, suivez vos candidatures et générez vos documents avec l'IA — le tout en local.

## ✨ Fonctionnalités

- **Gestion des offres** — ajout, qualification et archivage d'offres (Nouvelle → À valider → Acceptée / Rejetée)
- **Suivi kanban des candidatures** — pipeline en 8 étapes de Brouillon à Clôturée, avec dates de relance
- **Sources de veille** — gestion de sources (job boards, agrégateurs, sites directs) avec scan automatique
- **Profil candidat** — informations personnelles, compétences, préférences contractuelles, mots-clés positifs/négatifs
- **Import de CV** — extraction automatique du profil à partir d'un fichier PDF ou DOCX
- **Génération IA de documents** — lettre de motivation et adaptation du CV via un modèle IA local ou distant
- **Journal d'activité** — historique horodaté de toutes les actions (candidature, entretien, mise à jour, document)
- **Persistance locale** — données stockées en SQLite embarqué via sql.js, aucune donnée envoyée en ligne

## 🛠 Stack technique

| Couche | Technologie |
|---|---|
| Shell applicatif | Electron 41 |
| UI | React 19, TypeScript, Tailwind CSS v4 |
| Build | Vite 8 |
| Icônes | Lucide React |
| Drag & drop | @hello-pangea/dnd |
| Animations | Motion |
| Base de données | sql.js (SQLite WASM) |
| Parsing documents | mammoth (DOCX), pdf-parse (PDF) |

## 🚀 Démarrage rapide

```bash
# Installer les dépendances
npm install

# Lancer en développement
npm run dev

# Build production
npm run build
```

## 📁 Structure du projet

```
src/
├── components/   — Composants React
├── pages/        — Pages principales
├── store.tsx     — State global (Context API)
├── types.ts      — Types TypeScript
├── labels.ts     — Libellés traduits
└── utils/        — Utilitaires partagés
electron/         — Processus principal Electron
```

## 🔧 Scripts disponibles

| Commande | Description |
|---|---|
| `npm run dev` | Lance le renderer Vite + Electron en mode watch |
| `npm run build` | Typecheck + build renderer + build Electron |
| `npm run typecheck` | Vérifie les types (renderer et Electron) |
| `npm run lint` | ESLint sans avertissements tolérés |
| `npm run format` | Formate le code avec Prettier |
| `npm start` | Démarre l'app Electron depuis le build existant |

## 📄 Licence

ISC
