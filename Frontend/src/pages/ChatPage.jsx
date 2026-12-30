import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { Send, Trash2, Plus, MessageSquare, ChevronLeft, Clock, Volume2, VolumeX } from 'lucide-react'
import { useChatStore, useUIStore } from '@/store'
import { chatApi } from '@/lib/api'
import ChatMessage from '@/components/chat/ChatMessage'
import TypingIndicator from '@/components/chat/TypingIndicator'
import SuggestedQuestions from '@/components/chat/SuggestedQuestions'
import { cn } from '@/lib/utils'

export default function ChatPage() {
  const { t, i18n } = useTranslation()
  const {
    messages, sessionId, loading, sessions,
    addMessage, setSessionId, setLoading,
    clearChat, initWelcome, saveCurrentSession,
    loadSession, deleteSessionFromHistory,
  } = useChatStore()
  const { ttsEnabled, ttsAutoPlay, setTtsAutoPlay } = useUIStore()

  const [input, setInput]             = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  useEffect(() => {
    if (messages.length === 0) initWelcome(t('chat.welcome'))
  }, [i18n.language])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => { return () => { saveCurrentSession() } }, [])

  const sendMessage = async (text) => {
    const message = (text || input).trim()
    if (!message || loading) return
    setInput('')
    addMessage({ id: Date.now(), role: 'user', content: message })
    setLoading(true)
    try {
      const res = await chatApi.sendMessage({
        message, session_id: sessionId || undefined, filtres: {}, n_results: 5,
      })
      if (!sessionId) setSessionId(res.session_id)
      addMessage({ id: Date.now() + 1, role: 'assistant', content: res.reponse, sources: res.sources || [] })
    } catch (err) {
      addMessage({ id: Date.now() + 1, role: 'assistant', content: `Erreur : ${err.message}`, sources: [] })
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const handleNewChat = async () => {
    saveCurrentSession()
    if (sessionId) { try { await chatApi.deleteSession(sessionId) } catch {} }
    clearChat()
    initWelcome(t('chat.welcome'))
    setSidebarOpen(false)
  }

  const handleLoadSession = (id) => {
    saveCurrentSession()
    loadSession(id)
    setSidebarOpen(false)
  }

  const handleDeleteSession = (e, id) => {
    e.stopPropagation()
    deleteSessionFromHistory(id)
    if (id === sessionId) { clearChat(); initWelcome(t('chat.welcome')) }
  }

  const formatTime = (ts) =>
    new Date(ts).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }) + ' ' +
    new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

  const showSuggestions = messages.length <= 1 && !loading

  return (
    <div className="flex" style={{ height: 'calc(100dvh - 56px - 45px)' }}>

      {/* ── Panneau latéral historique ── */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/20 z-20 md:hidden"
            />
            <motion.aside
              initial={{ x: -288 }} animate={{ x: 0 }} exit={{ x: -288 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed md:relative z-30 md:z-auto w-72 h-full bg-white border-r border-gray-100 flex flex-col shadow-lg md:shadow-none shrink-0"
            >
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Clock size={14} className="text-brand-500" />
                  Historique
                </h2>
                <button onClick={() => setSidebarOpen(false)} className="btn-ghost p-1.5">
                  <ChevronLeft size={15} />
                </button>
              </div>

              <div className="p-3 border-b border-gray-50">
                <button onClick={handleNewChat} className="btn-primary w-full justify-center text-xs py-2">
                  <Plus size={13} /> Nouvelle conversation
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {sessions.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-8">Aucune conversation</p>
                ) : (
                  sessions.map(s => (
                    <button key={s.id} onClick={() => handleLoadSession(s.id)}
                      className={cn(
                        'w-full text-left p-3 rounded-xl transition-colors group flex items-start justify-between gap-2',
                        s.id === sessionId ? 'bg-brand-50 border border-brand-100' : 'hover:bg-gray-50'
                      )}
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <MessageSquare size={12} className="shrink-0 mt-0.5 text-gray-400" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-gray-800 line-clamp-2 leading-relaxed">{s.title}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{formatTime(s.createdAt)}</p>
                        </div>
                      </div>
                      <button onClick={(e) => handleDeleteSession(e, s.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 hover:text-red-400 transition-all shrink-0">
                        <Trash2 size={11} />
                      </button>
                    </button>
                  ))
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Zone chat principale ── */}
      <div className="flex-1 flex flex-col min-w-0 max-w-3xl mx-auto w-full px-4">

        {/* Header */}
        <div className="flex items-center justify-between py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(o => !o)}
              className="btn-ghost p-2 relative" title="Historique">
              <MessageSquare size={16} />
              {sessions.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-brand-500 text-white rounded-full text-xs flex items-center justify-center font-medium">
                  {sessions.length > 9 ? '9+' : sessions.length}
                </span>
              )}
            </button>
            <div>
              <h1 className="text-base font-semibold text-gray-900">{t('chat.title')}</h1>
              <p className="text-xs text-gray-400">{t('chat.subtitle')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Toggle lecture auto */}
            {ttsEnabled && (
              <button
                onClick={() => setTtsAutoPlay(!ttsAutoPlay)}
                className={cn(
                  'flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-all',
                  ttsAutoPlay
                    ? 'bg-brand-50 text-brand-600 border-brand-200'
                    : 'text-gray-400 border-gray-200 hover:border-gray-300 hover:text-gray-600'
                )}
                title={ttsAutoPlay ? 'Désactiver la lecture auto' : 'Activer la lecture auto'}
              >
                {ttsAutoPlay ? <Volume2 size={13} /> : <VolumeX size={13} />}
                <span className="hidden sm:block">Auto</span>
              </button>
            )}
            <button onClick={handleNewChat} className="btn-secondary text-xs gap-1.5 py-1.5">
              <Plus size={13} /> {t('chat.new_chat')}
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          <AnimatePresence>
            {messages.map((msg, i) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                autoPlay={i === messages.length - 1 && msg.role === 'assistant'}
              />
            ))}
            {loading && <TypingIndicator key="typing" />}
          </AnimatePresence>

          {showSuggestions && (
            <div className="pt-4">
              <p className="text-xs text-gray-400 text-center mb-3">Questions fréquentes</p>
              <SuggestedQuestions onSelect={sendMessage} />
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Saisie */}
        <div className="py-3 border-t border-gray-100">
          <div className="flex gap-2 items-end">
            <textarea
              ref={inputRef} value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('chat.placeholder')}
              rows={1} disabled={loading}
              className="input flex-1 resize-none min-h-[42px] max-h-32 py-2.5 overflow-y-auto leading-relaxed"
              onInput={e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px' }}
            />
            <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
              className="btn-primary px-4 py-2.5 h-[42px] shrink-0">
              <Send size={16} />
            </button>
          </div>
          <p className="text-xs text-gray-300 text-center mt-2">
            Entrée pour envoyer · Shift+Entrée pour saut de ligne
          </p>
        </div>
      </div>
    </div>
  )
}
