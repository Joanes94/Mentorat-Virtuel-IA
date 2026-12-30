import { motion } from 'framer-motion'
import { GraduationCap, User, ChevronDown, ChevronUp, Volume2, Square } from 'lucide-react'
import { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import { useSpeech } from '@/hooks/useSpeech'
import { useUIStore } from '@/store'

// ✅ Markdown components (UNE SEULE FOIS)
const markdownComponents = {
  h1: ({ children }) => <h1 className="text-base font-semibold text-gray-900 mt-3 mb-1">{children}</h1>,
  h2: ({ children }) => <h2 className="text-sm font-semibold text-gray-900 mt-3 mb-1">{children}</h2>,
  h3: ({ children }) => <h3 className="text-sm font-semibold text-gray-800 mt-2 mb-1">{children}</h3>,
  p: ({ children }) => <p className="text-sm leading-relaxed mb-2 last:mb-0">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
  em: ({ children }) => <em className="italic text-gray-700">{children}</em>,
  ul: ({ children }) => <ul className="space-y-1 my-2 pl-1">{children}</ul>,
  ol: ({ children }) => <ol className="space-y-1 my-2 pl-1 list-decimal list-inside">{children}</ol>,
  li: ({ children }) => (
    <li className="text-sm flex items-start gap-2">
      <span className="mt-1.5 w-1.5 h-1.5 bg-brand-400 rounded-full shrink-0" />
      <span className="flex-1">{children}</span>
    </li>
  ),
  code: ({ children }) => (
    <code className="px-1.5 py-0.5 bg-gray-100 text-gray-800 rounded text-xs font-mono">{children}</code>
  ),
  hr: () => <hr className="my-3 border-gray-100" />,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-brand-300 pl-3 my-2 text-gray-600 italic text-sm">
      {children}
    </blockquote>
  ),
}

export default function ChatMessage({ message, autoPlay = false }) {
  const isAssistant = message.role === 'assistant'
  const [showSources, setShowSources] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  const { speak, stop, isSupported, ttsEnabled } = useSpeech()
  const { ttsAutoPlay } = useUIStore()

  // ✅ FIX useEffect (avec dépendances)
  useEffect(() => {
    if (isAssistant && autoPlay && ttsEnabled && ttsAutoPlay && message.content) {
      speak(message.content, {
        onStart: () => setIsPlaying(true),
        onEnd: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
      })
    }
  }, [message.content, autoPlay, ttsEnabled, ttsAutoPlay, isAssistant])

  const handleTogglePlay = () => {
    if (isPlaying) {
      stop()
      setIsPlaying(false)
    } else {
      speak(message.content, {
        onStart: () => setIsPlaying(true),
        onEnd: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
      })
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex gap-3', isAssistant ? 'items-start' : 'items-start flex-row-reverse')}
    >
      {/* Avatar */}
      <div className={cn(
        'w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5',
        isAssistant ? 'bg-brand-500' : 'bg-gray-200'
      )}>
        {isAssistant
          ? <GraduationCap size={15} className="text-white" />
          : <User size={15} className="text-gray-600" />
        }
      </div>

      {/* Message */}
      <div className={cn(
        'max-w-[82%] space-y-1.5',
        isAssistant ? 'items-start' : 'items-end flex flex-col'
      )}>
        <div className={cn(
          'px-4 py-3 rounded-2xl text-sm leading-relaxed',
          isAssistant
            ? 'bg-white border border-gray-100 text-gray-800 shadow-sm rounded-tl-sm'
            : 'bg-brand-500 text-white rounded-tr-sm'
        )}>
          {isAssistant ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
              {message.content}
            </ReactMarkdown>
          ) : (
            <p className="whitespace-pre-wrap text-sm">{message.content}</p>
          )}
        </div>

        {/* Actions */}
        {isAssistant && (
          <div className="flex items-center gap-2 px-1">

            {/* TTS */}
            {isSupported && ttsEnabled && (
              <button
                onClick={handleTogglePlay}
                className={cn(
                  'flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-all',
                  isPlaying
                    ? 'bg-brand-50 text-brand-600 border border-brand-200'
                    : 'text-gray-400 hover:text-brand-500 hover:bg-brand-50'
                )}
              >
                {isPlaying
                  ? <><Square size={10} fill="currentColor" /> Stop</>
                  : <><Volume2 size={11} /> Écouter</>
                }
              </button>
            )}

            {/* Sources */}
            {message.sources?.length > 0 && (
              <button
                onClick={() => setShowSources(s => !s)}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600"
              >
                {showSources ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                {message.sources.length} source{message.sources.length > 1 ? 's' : ''}
              </button>
            )}

            {/* Time */}
            <span className="text-xs text-gray-300 ml-auto">
              {new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        )}

        {/* Sources detail */}
        {isAssistant && showSources && message.sources?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-1.5"
          >
            {message.sources.map((src, i) => (
              <div key={i} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                <Badge variant="gray">
                  {Math.round((src.score || 0) * 100)}%
                </Badge>
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{src.filiere}</p>
                  <p className="text-xs text-gray-400 truncate">{src.universite}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}