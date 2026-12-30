import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ── Store orientation ──────────────────────────────────────
export const useOrientationStore = create(
  persist(
    (set, get) => ({
      // Étapes du parcours guidé
      currentStep: 1,
      serie: '',
      notes: {},
      dateNaissance: '',
      anneeBac: new Date().getFullYear(),
      filieresChoisies: [],
      isHandicape: false,
      isBeninois: true,
      consentementApdp: false,

      // Résultats
      resultat: null,
      loading: false,
      error: null,

      // Actions
      setSerie:       (serie)    => set({ serie, notes: {}, currentStep: 2 }),
      setNotes:       (notes)    => set({ notes }),
      setDateNaissance:(d)       => set({ dateNaissance: d }),
      setAnneeBac:    (a)        => set({ anneeBac: a }),
      setIsHandicape: (v)        => set({ isHandicape: v }),
      setConsentement:(v)        => set({ consentementApdp: v }),

      addFiliere: (filiere) => {
        const current = get().filieresChoisies
        if (current.includes(filiere) || current.length >= 3) return
        set({ filieresChoisies: [...current, filiere] })
      },
      removeFiliere: (filiere) =>
        set({ filieresChoisies: get().filieresChoisies.filter(f => f !== filiere) }),

      goToStep:  (step) => set({ currentStep: step }),
      setResult: (res)  => set({ resultat: res, loading: false }),
      setLoading:(v)    => set({ loading: v }),
      setError:  (e)    => set({ error: e, loading: false }),
      reset: ()         => set({
        currentStep: 1, serie: '', notes: {}, filieresChoisies: [],
        resultat: null, error: null, consentementApdp: false,
      }),
    }),
    { name: 'orientation-store', partialState: ['serie', 'notes', 'dateNaissance', 'anneeBac'] }
  )
)

// ── Store chat ─────────────────────────────────────────────
export const useChatStore = create(
  persist(
    (set, get) => ({
      // Session active
      messages: [],
      sessionId: null,
      loading: false,

      // Historique de toutes les sessions
      sessions: [], // [{ id, title, messages, createdAt }]

      addMessage: (msg) => set({ messages: [...get().messages, msg] }),
      setSessionId: (id) => set({ sessionId: id }),
      setLoading:   (v)  => set({ loading: v }),

      initWelcome: (text) => set({
        messages: [{ id: 'welcome', role: 'assistant', content: text, sources: [] }]
      }),

      // Sauvegarder la session courante dans l'historique
      saveCurrentSession: () => {
        const { sessionId, messages, sessions } = get()
        if (!sessionId || messages.length <= 1) return
        const title = messages.find(m => m.role === 'user')?.content?.slice(0, 50) || 'Nouvelle conversation'
        const existing = sessions.findIndex(s => s.id === sessionId)
        if (existing >= 0) {
          const updated = [...sessions]
          updated[existing] = { ...updated[existing], messages, title }
          set({ sessions: updated })
        } else {
          set({
            sessions: [
              { id: sessionId, title, messages, createdAt: Date.now() },
              ...sessions,
            ].slice(0, 20), // garder max 20 sessions
          })
        }
      },

      // Charger une session depuis l'historique
      loadSession: (sessionId) => {
        const { sessions } = get()
        const session = sessions.find(s => s.id === sessionId)
        if (session) {
          set({ sessionId: session.id, messages: session.messages })
        }
      },

      // Supprimer une session de l'historique
      deleteSessionFromHistory: (id) => {
        set({ sessions: get().sessions.filter(s => s.id !== id) })
      },

      // Nouvelle conversation (sauvegarde l'ancienne d'abord)
      clearChat: () => {
        get().saveCurrentSession()
        set({ messages: [], sessionId: null })
      },
    }),
    {
      name: 'chat-store',
      partialState: ['sessions'], // ne persister que l'historique des sessions
    }
  )
)

// ── Store UI ───────────────────────────────────────────────
export const useUIStore = create(
  persist(
    (set) => ({
      lang: 'fr',
      setLang: (l) => {
        localStorage.setItem('lang', l)
        set({ lang: l })
      },

      // ── Synthèse vocale TTS ──────────────────────────────
      ttsEnabled:  false,  // lecture vocale activée/désactivée
      ttsAutoPlay: false,  // lecture automatique à chaque nouveau message
      setTtsEnabled:  (v) => set({ ttsEnabled: v }),
      setTtsAutoPlay: (v) => set({ ttsAutoPlay: v }),
    }),
    { name: 'ui-store' }
  )
)
