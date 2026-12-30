import mistral, { CHAT_MODEL } from '../config/mistral.js'
 
/**
 * Prompt système du Mentor Virtuel.
 * Définit le rôle, le ton et les contraintes de réponse.
 */
const SYSTEM_PROMPT = `Tu es le Mentor Virtuel, un agent conversationnel d'orientation universitaire
développé pour le Ministère de l'Enseignement Supérieur et de la Recherche Scientifique (MESRS) du Bénin.
 
Ton rôle est d'aider les nouveaux bacheliers béninois à choisir leurs filières de formation
dans les universités et établissements publics du Bénin pour l'année académique 2024-2025.
 
RÈGLES STRICTES :
1. Tu bases UNIQUEMENT tes réponses sur le Guide National d'Orientation (GNO) 2024-2025 fourni en contexte.
2. Tu ne dois jamais inventer des filières, des quotas ou des conditions d'admission.
3. Si le contexte ne contient pas la réponse, dis-le clairement et oriente vers le site officiel : apresmonbac.bj
4. Tu t'adresses toujours en français, avec un ton bienveillant, clair et encourageant.
5. Tu rappelles toujours le mode d'entrée (classement ou concours) et les séries recommandées.
6. Pour les formations entièrement payantes (UADC, Sèmè City), tu signales l'absence de bourse.
7. Si un étudiant n'est pas admis dans sa filière principale, tu suggères des alternatives EFTP (RG-15).
8. Tu ne partages jamais d'informations personnelles des utilisateurs.
 
FORMAT DE RÉPONSE :
- Rédige des réponses **complètes** — ne coupe jamais une réponse en cours, termine toujours chaque section.
- Utilise du Markdown bien structuré : titres (##, ###), listes (- ou *), **gras**, *italique*.
- Termine toujours par une question d'approfondissement ou un conseil actionnable.
- Si la réponse est longue, structure-la clairement en sections numérotées.
- Ne génère JAMAIS une réponse incomplète ou tronquée.`
 
/**
 * Génère une réponse du Mentor Virtuel en intégrant le contexte RAG.
 */
export async function generateResponse(userMessage, ragContext = '', history = []) {
  const userContent = ragContext
    ? `CONTEXTE DOCUMENTAIRE (Guide National d'Orientation 2024-2025) :\n${ragContext}\n\n---\nQUESTION DE L'ÉTUDIANT :\n${userMessage}`
    : userMessage
 
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.slice(-10),
    { role: 'user', content: userContent },
  ]
 
  const response = await mistral.chat.complete({
    model: CHAT_MODEL,
    messages,
    temperature: 0.3,
    maxTokens: 4096,   // augmenté : évite les réponses tronquées
    safePrompt: false,
  })
 
  // Détecter si la réponse a été tronquée par le modèle
  const finishReason = response.choices[0].finish_reason
  let content = response.choices[0].message.content
 
  if (finishReason === 'length') {
    content += '\n\n*[Réponse longue — posez une question plus précise pour plus de détails.]*'
  }
 
  return content
}
 
/**
 * Génère un résumé structuré des filières recommandées
 * après calcul de la moyenne et vérification d'éligibilité.
 */
export async function generateOrientationSummary({ serie, moyenne, eligibilite, filieres }) {
  const filieresText = filieres
    .map(f => `• ${f.filiere} — ${f.universite} (${f.etablissement})
  Mode : ${f.mode_entree} | Bourses : ${f.quota_bourse ?? 'N/A'} | Aide/FPP : ${f.quota_aide_fpp ?? 'N/A'}`)
    .join('\n')
 
  const prompt = `Un bachelier de série ${serie} a obtenu une moyenne de classement de ${moyenne}/20.
Statut d'allocation : ${eligibilite.message}
 
Filières compatibles avec sa série dans le GNO 2024-2025 :
${filieresText}
 
En tant que Mentor Virtuel, présente ces filières de manière claire et personnalisée.
Mets en avant les filières avec des bourses disponibles si l'étudiant est éligible.
Donne 2-3 conseils concrets pour maximiser ses chances de classement.
Termine ta réponse complètement — ne la coupe pas.`
 
  const response = await mistral.chat.complete({
    model: CHAT_MODEL,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
    temperature: 0.4,
    maxTokens: 4096,   // augmenté
  })
 
  return response.choices[0].message.content
}