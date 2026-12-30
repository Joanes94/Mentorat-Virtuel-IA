import { useEffect, useRef, useCallback } from 'react'
import { useUIStore } from '@/store'

/**
 * Hook useSpeech — synthèse vocale via Web Speech API
 * Zéro dépendance, natif dans tous les navigateurs modernes.
 */
export function useSpeech() {
  const { ttsEnabled, ttsAutoPlay, lang } = useUIStore()
  const utteranceRef = useRef(null)
  const isSpeakingRef = useRef(false)

  // Nettoyer à la destruction du composant
  useEffect(() => {
    return () => { window.speechSynthesis?.cancel() }
  }, [])

  // Arrêter la lecture si TTS désactivé
  useEffect(() => {
    if (!ttsEnabled) window.speechSynthesis?.cancel()
  }, [ttsEnabled])

  /**
   * Choisit la meilleure voix disponible pour la langue.
   * Priorité : voix locale > voix en ligne > première voix dispo
   */
  const getBestVoice = useCallback((language) => {
    const voices = window.speechSynthesis?.getVoices() || []
    const langCode = language === 'fr' ? 'fr' : 'en'

    // 1. Voix locale (offline) dans la bonne langue
    const localVoice = voices.find(v =>
      v.lang.startsWith(langCode) && v.localService
    )
    if (localVoice) return localVoice

    // 2. N'importe quelle voix dans la bonne langue
    const anyVoice = voices.find(v => v.lang.startsWith(langCode))
    if (anyVoice) return anyVoice

    // 3. Première voix disponible
    return voices[0] || null
  }, [])

  /**
   * Nettoie le texte Markdown avant lecture.
   * Supprime les symboles ** ## -- etc. pour une lecture naturelle.
   */
  const cleanMarkdown = useCallback((text) => {
    return text
      .replace(/#{1,6}\s/g, '')          // titres ## ###
      .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1') // **gras** *italique*
      .replace(/`{1,3}[^`]+`{1,3}/g, '') // `code`
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // [liens](url)
      .replace(/^[-*+]\s/gm, '')         // puces
      .replace(/^\d+\.\s/gm, '')         // listes numérotées
      .replace(/>{1,}\s/g, '')           // blockquotes
      .replace(/---+/g, '')              // séparateurs
      .replace(/\n{3,}/g, '\n\n')        // sauts de ligne multiples
      .trim()
  }, [])

  /**
   * Lit un texte à voix haute.
   * @param {string} text - Texte à lire
   * @param {object} options
   * @param {function} options.onStart  - Callback début lecture
   * @param {function} options.onEnd    - Callback fin lecture
   * @param {function} options.onError  - Callback erreur
   */
  const speak = useCallback((text, { onStart, onEnd, onError } = {}) => {
    if (!ttsEnabled || !window.speechSynthesis) return
    if (!text?.trim()) return

    // Arrêter toute lecture en cours
    window.speechSynthesis.cancel()

    const cleanText = cleanMarkdown(text)
    const utterance = new SpeechSynthesisUtterance(cleanText)

    // Configuration de la voix
    const voice = getBestVoice(lang)
    if (voice) utterance.voice = voice
    utterance.lang  = lang === 'fr' ? 'fr-FR' : 'en-US'
    utterance.rate  = 1.0   // vitesse normale
    utterance.pitch = 1.0   // tonalité normale
    utterance.volume = 1.0  // volume max

    utterance.onstart  = () => { isSpeakingRef.current = true;  onStart?.() }
    utterance.onend    = () => { isSpeakingRef.current = false; onEnd?.() }
    utterance.onerror  = (e) => { isSpeakingRef.current = false; onError?.(e) }

    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }, [ttsEnabled, lang, cleanMarkdown, getBestVoice])

  /**
   * Arrêter la lecture en cours.
   */
  const stop = useCallback(() => {
    window.speechSynthesis?.cancel()
    isSpeakingRef.current = false
  }, [])

  /**
   * Pause / reprise.
   */
  const pause = useCallback(() => {
    if (window.speechSynthesis?.speaking) {
      window.speechSynthesis.pause()
    }
  }, [])

  const resume = useCallback(() => {
    if (window.speechSynthesis?.paused) {
      window.speechSynthesis.resume()
    }
  }, [])

  return {
    speak,
    stop,
    pause,
    resume,
    isSupported: typeof window !== 'undefined' && 'speechSynthesis' in window,
    ttsEnabled,
    ttsAutoPlay,
  }
}
