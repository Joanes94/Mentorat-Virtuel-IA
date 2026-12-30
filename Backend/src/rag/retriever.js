import { getCollection } from './chromadb.js'
import { embedText } from './embeddings.js'

/**
 * Recherche les filières les plus pertinentes dans ChromaDB
 * selon une requête en langage naturel.
 *
 * @param {string}  query       - Question ou contexte de l'étudiant
 * @param {number}  nResults    - Nombre de résultats à retourner (défaut : 5)
 * @param {object}  filters     - Filtres optionnels (ex: { serie: 'D', universite: 'UAC' })
 * @returns {Promise<Array>}    - Tableau de documents pertinents avec métadonnées
 */
export async function retrieveFilières(query, nResults = 5, filters = {}) {
  const collection = await getCollection()

  // Générer l'embedding de la requête
  const queryEmbedding = await embedText(query)

  // Construire les filtres where pour ChromaDB
  const where = buildWhereClause(filters)

  const queryParams = {
    queryEmbeddings: [queryEmbedding],
    nResults,
    include: ['documents', 'metadatas', 'distances'],
  }
  if (Object.keys(where).length > 0) {
    queryParams.where = where
  }

  const results = await collection.query(queryParams)

  // Formater les résultats
  const documents = results.documents[0] || []
  const metadatas = results.metadatas[0] || []
  const distances = results.distances[0] || []

  return documents.map((doc, i) => ({
    texte: doc,
    metadata: metadatas[i],
    score: 1 - distances[i], // cosine similarity (1 = identique)
  }))
}

/**
 * Construit la clause where ChromaDB depuis les filtres fournis.
 */
function buildWhereClause(filters) {
  const clauses = []

  if (filters.serie) {
    clauses.push({ serie: { $eq: filters.serie } })
  }
  if (filters.universite) {
    clauses.push({ universite: { $eq: filters.universite } })
  }
  if (filters.mode_entree) {
    clauses.push({ mode_entree: { $eq: filters.mode_entree } })
  }

  if (clauses.length === 0) return {}
  if (clauses.length === 1) return clauses[0]
  return { $and: clauses }
}

/**
 * Formate les résultats RAG en contexte lisible pour le LLM.
 * @param {Array} results - Résultats de retrieveFilières()
 * @returns {string}
 */
export function formatContextForLLM(results) {
  if (!results.length) return 'Aucune filière correspondante trouvée dans le Guide National d\'Orientation.'

  return results
    .map((r, i) => {
      const m = r.metadata
      return `[Filière ${i + 1} — Score: ${(r.score * 100).toFixed(0)}%]
Université : ${m.universite}
Établissement : ${m.etablissement}
Filière : ${m.filiere}
Mode d'entrée : ${m.mode_entree}
Bourses : ${m.quota_bourse ?? 'N/A'} | Aide/FPP : ${m.quota_aide_fpp ?? 'N/A'}
Séries recommandées : ${m.series}
Matières fondamentales : ${m.matieres}
Débouchés : ${m.debouches}
---`
    })
    .join('\n')
}
