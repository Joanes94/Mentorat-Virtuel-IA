/**
 * SCRIPT D'INDEXATION CHROMADB
 * ─────────────────────────────────────────────────────────
 * Charge toutes les filières depuis Supabase,
 * génère leurs embeddings via Mistral,
 * et les indexe dans ChromaDB.
 *
 * Lancement :
 *   1. Démarrer ChromaDB : npx chromadb run --path ./chroma_data
 *   2. Exécuter ce script : npm run index:chroma
 *
 * À relancer si vous modifiez les données dans Supabase.
 */

import 'dotenv/config'
import supabase from '../src/config/supabase.js'
import { resetCollection } from '../src/rag/chromadb.js'
import { embedBatch }      from '../src/rag/embeddings.js'

const BATCH_SIZE = 50 // filières par batch d'embedding

async function main() {
  console.log('╔══════════════════════════════════════════════════════╗')
  console.log('║       🔍 Indexation ChromaDB — GNO 2024-2025         ║')
  console.log('╚══════════════════════════════════════════════════════╝\n')

  // 1. Charger toutes les filières depuis Supabase
  console.log('📥 Chargement des filières depuis Supabase...')
  const { data: filieres, error } = await supabase
    .from('filieres')
    .select('*')
    .order('id', { ascending: true })

  if (error) {
    console.error('❌ Erreur Supabase :', error.message)
    process.exit(1)
  }
  console.log(`✅ ${filieres.length} filières chargées.\n`)

  // 2. Réinitialiser la collection ChromaDB
  console.log('🗑️  Réinitialisation de la collection ChromaDB...')
  const collection = await resetCollection()
  console.log('✅ Collection prête.\n')

  // 3. Construire les textes à indexer pour chaque filière
  console.log('📝 Construction des documents textuels...')
  const documents  = []
  const ids        = []
  const metadatas  = []

  for (const f of filieres) {
    const series   = Array.isArray(f.series_json)   ? f.series_json.join(', ')   : JSON.stringify(f.series_json)
    const matieres = Array.isArray(f.matieres_json) ? f.matieres_json.join(', ') : JSON.stringify(f.matieres_json)
    const debouches = Array.isArray(f.debouches_json) ? f.debouches_json.join(', ') : JSON.stringify(f.debouches_json)

    // Texte représentatif de la filière — optimisé pour la recherche sémantique
    const texte = `
Filière : ${f.filiere}
Université : ${f.universite}
Établissement : ${f.etablissement}
Mode d'entrée : ${f.mode_entree}
Bourses disponibles : ${f.quota_bourse ?? 'Non précisé'}
Aide FPP disponible : ${f.quota_aide_fpp ?? 'Non précisé'}
Séries de baccalauréat recommandées : ${series}
Matières fondamentales pour le classement : ${matieres}
Débouchés professionnels : ${debouches}
Année : ${f.annee || '2024-2025'}
    `.trim()

    documents.push(texte)
    ids.push(`filiere_${f.id}`)
    metadatas.push({
      id:           String(f.id),
      universite:   f.universite,
      etablissement: f.etablissement,
      filiere:      f.filiere,
      mode_entree:  f.mode_entree,
      quota_bourse: f.quota_bourse ?? -1,
      quota_aide_fpp: f.quota_aide_fpp ?? -1,
      series:       series,
      matieres:     matieres,
      debouches:    debouches.substring(0, 500), // ChromaDB limite la taille des métadonnées
      annee:        f.annee || '2024-2025',
    })
  }
  console.log(`✅ ${documents.length} documents construits.\n`)

  // 4. Générer les embeddings par batch et indexer
  console.log('🧠 Génération des embeddings via Mistral (mistral-embed)...')
  let totalIndexed = 0

  for (let i = 0; i < documents.length; i += BATCH_SIZE) {
    const batchDocs  = documents.slice(i, i + BATCH_SIZE)
    const batchIds   = ids.slice(i, i + BATCH_SIZE)
    const batchMeta  = metadatas.slice(i, i + BATCH_SIZE)

    process.stdout.write(`  Batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(documents.length / BATCH_SIZE)} — Embeddings...`)
    const embeddings = await embedBatch(batchDocs)
    process.stdout.write(' Indexation...')

    await collection.add({
      ids:        batchIds,
      documents:  batchDocs,
      embeddings,
      metadatas:  batchMeta,
    })

    totalIndexed += batchDocs.length
    console.log(` ✅ (${totalIndexed}/${documents.length})`)

    // Pause courte entre les batches pour ne pas saturer l'API Mistral
    if (i + BATCH_SIZE < documents.length) {
      await new Promise(resolve => setTimeout(resolve, 500))
    }
  }

  // 5. Vérification finale
  console.log('\n🔍 Vérification de l\'indexation...')
  const count = await collection.count()
  console.log(`✅ Collection ChromaDB : ${count} documents indexés.`)

  if (count !== filieres.length) {
    console.warn(`⚠️  Attention : ${filieres.length} filières attendues, ${count} indexées.`)
  }

  console.log('\n╔══════════════════════════════════════════════════════╗')
  console.log('║  ✅ Indexation terminée avec succès !                ║')
  console.log('║  Le RAG est prêt. Lancez le serveur : npm run dev   ║')
  console.log('╚══════════════════════════════════════════════════════╝')
  process.exit(0)
}

main().catch(err => {
  console.error('\n❌ Erreur fatale :', err)
  process.exit(1)
})
