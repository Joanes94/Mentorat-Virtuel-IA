import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { GraduationCap, MessageCircle, BookOpen, Compass, Globe, Volume2, VolumeX } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store'
import i18n from '@/i18n'

const NAV_ITEMS = [
  { key: 'nav.home',        path: '/',            icon: Compass },
  { key: 'nav.orientation', path: '/orientation', icon: GraduationCap },
  { key: 'nav.chat',        path: '/chat',        icon: MessageCircle },
  { key: 'nav.filieres',    path: '/filieres',    icon: BookOpen },
]

export default function Navbar() {
  const { t }     = useTranslation()
  const location  = useLocation()
  const { lang, setLang, ttsEnabled, setTtsEnabled } = useUIStore()

  const toggleLang = () => {
    const next = lang === 'fr' ? 'en' : 'fr'
    i18n.changeLanguage(next)
    setLang(next)
  }

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-semibold text-brand-600">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <GraduationCap size={18} className="text-white" />
          </div>
          <span className="hidden sm:block text-sm">Mentor Virtuel</span>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map(({ key, path, icon: Icon }) => {
            const active = location.pathname === path
            return (
              <Link
                key={path}
                to={path}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  active
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                <Icon size={15} />
                <span className="hidden md:block">{t(key)}</span>
              </Link>
            )
          })}
        </nav>

        {/* Actions droite */}
        <div className="flex items-center gap-1">
          {/* Toggle TTS */}
          <button
            onClick={() => setTtsEnabled(!ttsEnabled)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
              ttsEnabled
                ? 'bg-brand-50 text-brand-600'
                : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
            )}
            title={ttsEnabled ? 'Désactiver la lecture vocale' : 'Activer la lecture vocale'}
            aria-label="Lecture vocale"
          >
            {ttsEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span className="hidden sm:block text-xs">
              {ttsEnabled ? 'Audio ON' : 'Audio'}
            </span>
          </button>

          {/* Language switcher */}
          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
                       text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Changer de langue"
          >
            <Globe size={15} />
            <span className="uppercase font-semibold">{lang}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
