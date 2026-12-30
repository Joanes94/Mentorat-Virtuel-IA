import { Mistral } from '@mistralai/mistralai'
import 'dotenv/config'

if (!process.env.MISTRAL_API_KEY) {
  throw new Error('MISTRAL_API_KEY est requis dans .env')
}

const mistral = new Mistral({ apiKey: process.env.MISTRAL_API_KEY })

export const CHAT_MODEL  = process.env.MISTRAL_CHAT_MODEL  || 'mistral-large-latest'
export const EMBED_MODEL = process.env.MISTRAL_EMBED_MODEL || 'mistral-embed'

export default mistral
