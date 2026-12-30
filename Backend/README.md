# Mentor Virtuel — Backend API

Agent conversationnel d'orientation post-bac pour le Bénin  
Basé sur le Guide National d'Orientation (GNO) MESRS 2024-2025

## Stack technique

- **Runtime** : Node.js 20+ (ESM)
- **Framework** : Express 4
- **LLM** : Mistral AI (`mistral-large-latest` + `mistral-embed`)
- **Base vectorielle** : ChromaDB (local)
- **Base relationnelle** : Supabase PostgreSQL
- **Validation** : Zod

---

## Installation

```bash
# 1. Cloner et installer les dépendances
npm install

# 2. Configurer les variables d'environnement
cp .env.example .env
# → Remplir SUPABASE_URL, SUPABASE_SERVICE_KEY, MISTRAL_API_KEY
```

---

## Démarrage (développement local)

### Étape 1 — Lancer ChromaDB
```bash
npx chromadb run --path ./chroma_data
# ChromaDB démarre sur http://localhost:8000
```

### Étape 2 — Indexer les 219 filières du GNO
```bash
npm run index:chroma
# Charge Supabase → génère embeddings Mistral → indexe dans ChromaDB
# ⚠️  Nécessite une connexion internet (API Mistral)
# ⏱️  Durée estimée : ~3-5 minutes pour 219 filières
```

### Étape 3 — Lancer le serveur
```bash
npm run dev
# Serveur sur http://localhost:3000
```

---

## Endpoints API

### Santé
```
GET /health
```

### Filières (Supabase direct)
```
GET /api/filieres                         → liste avec filtres
GET /api/filieres?serie=D&mode=Classement → filtrée
GET /api/filieres?q=informatique          → recherche textuelle
GET /api/filieres/:id                     → filière par ID
GET /api/filieres/stats/resume            → statistiques globales
```

### Calcul de moyenne et orientation
```
POST /api/orientation/moyenne             → calcul rapide (sans LLM)
POST /api/orientation                     → calcul complet + suggestions IA
```

Exemple body `/api/orientation` :
```json
{
  "consentement_apdp": true,
  "serie": "D",
  "notes": { "SVT": 14, "Maths": 16, "PCT": 13 },
  "date_naissance": "2004-03-15",
  "annee_bac": 2024,
  "filieres_choisies": ["Médecine Générale", "Pharmacie"],
  "is_handicape": false,
  "is_beninois": true
}
```

### Chat RAG
```
POST /api/chat                            → message au Mentor Virtuel
GET  /api/chat/:session_id/history        → historique de session
DELETE /api/chat/:session_id              → effacer session (droit à l'oubli)
```

Exemple body `/api/chat` :
```json
{
  "message": "Je suis bachelier D avec 14 de moyenne, quelles filières me conseillez-vous ?",
  "session_id": "uuid-optionnel",
  "filtres": { "serie": "D" },
  "n_results": 5
}
```

---

## Architecture RAG

```
Étudiant → POST /api/chat
           ↓
     [retrieveFilières]
     Query → embedText (Mistral) → vecteur
     Vecteur → ChromaDB query → top-5 filières similaires
           ↓
     [formatContextForLLM]
     Filières → texte structuré
           ↓
     [generateResponse]
     Contexte + historique → Mistral large → réponse
           ↓
     Réponse + sources → Étudiant
```

---

## Règles de gestion implémentées

| Règle | Description | Fichier |
|-------|-------------|---------|
| RG-03/04 | Calcul moyenne M=(m1×x+m2×y+m3×z)/(x+y+z) | `services/moyenne.js` |
| RG-06 | Éligibilité bourse Licence (≤21 ans) | `services/eligibilite.js` |
| RG-07 | Éligibilité secours (≤26 ans) | `services/eligibilite.js` |
| RG-08 | Bonification handicap (+2 ans) | `services/eligibilite.js` |
| RG-09 | Nationalité béninoise obligatoire | `services/eligibilite.js` |
| RG-10 | Maximum 3 choix de filières | `routes/orientation.js` |
| RG-14 | Consentement APDP obligatoire | `middleware/consent.js` |
| RG-15 | Suggestion EFTP si non-admis | `services/llm.js` |
