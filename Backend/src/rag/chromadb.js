import { ChromaClient } from 'chromadb'
import 'dotenv/config'

const client = new ChromaClient({ path: process.env.CHROMA_HOST || 'http://localhost:8000' })

const COLLECTION_NAME = process.env.CHROMA_COLLECTION || 'mentor_virtuel_gno'

/**
 * Retourne (ou crée) la collection ChromaDB du GNO.
 * On utilise une fonction d'embedding custom (Mistral) injectée au moment
 * de l'indexation — ChromaDB stocke les vecteurs, on lui passe nous-mêmes.
 */
export async function getCollection() {
  const collection = await client.getOrCreateCollection({
    name: COLLECTION_NAME,
    metadata: {
      description: 'Guide National d\'Orientation 2024-2025 — MESRS Bénin',
      'hnsw:space': 'cosine',
    },
  })
  return collection
}

/**
 * Supprime et recrée la collection (utile pour réindexer proprement).
 */
export async function resetCollection() {
  try {
    await client.deleteCollection({ name: COLLECTION_NAME })
    console.log(`Collection "${COLLECTION_NAME}" supprimée.`)
  } catch {
    // n'existe pas encore — pas grave
  }
  const collection = await client.createCollection({
    name: COLLECTION_NAME,
    metadata: { 'hnsw:space': 'cosine' },
  })
  console.log(`Collection "${COLLECTION_NAME}" créée.`)
  return collection
}

export default client
