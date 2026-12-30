import mistral, { EMBED_MODEL } from '../config/mistral.js'

/**
 * Génère un embedding pour un texte donné.
 * @param {string} text
 * @returns {Promise<number[]>}
 */
export async function embedText(text) {
  const response = await mistral.embeddings.create({
    model: EMBED_MODEL,
    inputs: [text],
  })
  return response.data[0].embedding
}

/**
 * Génère des embeddings pour un tableau de textes (batch).
 * Mistral accepte jusqu'à 512 textes par requête.
 * @param {string[]} texts
 * @returns {Promise<number[][]>}
 */
export async function embedBatch(texts) {
  const BATCH_SIZE = 50 // prudent pour rester dans les limites de l'API
  const allEmbeddings = []

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE)
    const response = await mistral.embeddings.create({
      model: EMBED_MODEL,
      inputs: batch,
    })
    const embeddings = response.data.map(d => d.embedding)
    allEmbeddings.push(...embeddings)
    console.log(`  Embeddings : ${Math.min(i + BATCH_SIZE, texts.length)}/${texts.length}`)
  }

  return allEmbeddings
}
