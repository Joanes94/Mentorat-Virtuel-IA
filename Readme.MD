# 🎓 Mentor Virtuel IA — Orientation Post-Bac Bénin (Projet réalisé début 2026)

Assistant intelligent d'orientation universitaire pour les nouveaux bacheliers du Bénin, basé sur le **Guide National d'Orientation (GNO) MESRS 2024-2025**.

---

## 📌 Présentation du projet

**Mentor Virtuel IA** aide les bacheliers à trouver les filières universitaires qui correspondent à leur profil :
- 💬 **Chat IA (RAG)** : posez vos questions en langage naturel et recevez des réponses sourcées sur les filières.
- 🧭 **Parcours d'orientation guidé (4 étapes)** : saisie de la série, des notes, choix de filières (max 3), calcul automatique de la moyenne pondérée et vérification de l'éligibilité aux bourses et secours.
- 📚 **Catalogue des filières** : exploration et recherche parmi les 219 filières du GNO.
- 🌍 **Bilingue & Accessible** : interface disponible en **Français / Anglais** avec lecture vocale (TTS).

---

## 🗂️ Structure du dépôt

```text
Mentorat Virtuel IA/
├── Backend/    # API REST Node.js + Express + RAG (Mistral AI, ChromaDB, Supabase)
├── Frontend/   # Application Web React + Vite + TailwindCSS
└── Mobile/     # Application Mobile Flutter (Android / iOS)
```

---

## 🛠️ Technologies utilisées

| Composant | Technologies principales |
| :--- | :--- |
| **Backend** | Node.js 20+, Express, Mistral AI (`mistral-large-latest`, `mistral-embed`), ChromaDB, Supabase (PostgreSQL), Zod |
| **Frontend Web** | React 18, Vite, TailwindCSS, Zustand, React Query, i18next, Framer Motion |
| **Mobile** | Flutter 3, Dart, Riverpod, GoRouter, Dio, Flutter TTS, SharedPreferences |

---

## 🚀 Installation et démarrage en local

### Prérequis
- **Node.js** (v20 ou plus) et **npm**
- **Flutter** (v3.x) pour la partie mobile
- Un compte **Mistral AI** (`MISTRAL_API_KEY`) et un projet **Supabase** (`SUPABASE_URL`, `SUPABASE_SERVICE_KEY`)

---

### 1️⃣ Lancer le Backend

```bash
cd Backend
npm install
```

1. Créez un fichier `.env` dans `Backend/` avec vos clés :
   ```env
   SUPABASE_URL=votre_url_supabase
   SUPABASE_SERVICE_KEY=votre_cle_service_supabase
   MISTRAL_API_KEY=votre_cle_api_mistral
   ```
2. Démarrez **ChromaDB** dans un premier terminal :
   ```bash
   npx chromadb run --path ./chroma_data
   ```
3. Indexez les filières du GNO dans ChromaDB *(à faire une seule fois, nécessite internet)* :
   ```bash
   npm run index:chroma
   ```
4. Lancez le serveur API :
   ```bash
   npm run dev
   ```
   👉 L'API est accessible sur `http://localhost:3000` (test rapide : `GET /health`).

---

### 2️⃣ Lancer le Frontend Web

Dans un nouveau terminal :

```bash
cd Frontend
npm install
npm run dev
```
👉 L'interface web est accessible sur `http://localhost:5173` (les appels `/api` sont automatiquement redirigés vers `http://localhost:3000`).

---

### 3️⃣ Lancer l'Application Mobile (Flutter)

```bash
cd Mobile
flutter pub get
```

Avant de lancer l'application, vérifiez l'URL du backend dans `Mobile/lib/core/api/api_client.dart` selon votre appareil :
- **Émulateur Android** : `http://10.0.2.2:3000/api`
- **Simulateur iOS** : `http://localhost:3000/api`
- **Téléphone physique** : `http://<VOTRE_IP_LOCALE>:3000/api`

Puis lancez l'application :
```bash
flutter run
```

---

## 📖 Documentation complémentaire

- Documentation technique de l'API : [`Backend/README.md`](./Backend/README.md)
- Documentation de l'app mobile : [`Mobile/README.md`](./Mobile/README.md)
- Collection de tests API : [`mentor-virtuel-postman.json`](./mentor-virtuel-postman.json)
