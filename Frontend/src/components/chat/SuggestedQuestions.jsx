import { useTranslation } from 'react-i18next'

const QUESTIONS_FR = [
  "Quelles filières sont accessibles avec un bac D ?",
  "Comment calculer ma moyenne de classement ?",
  "Quelle est la différence entre concours et classement ?",
  "Quelles filières ont le plus de bourses disponibles ?",
  "Quelles alternatives si je ne suis pas admis à l'UAC ?",
]

const QUESTIONS_EN = [
  "Which programs are accessible with a series D bac?",
  "How do I calculate my ranking average?",
  "What's the difference between competitive exam and ranking?",
  "Which programs have the most scholarships available?",
  "What are my options if I'm not admitted to UAC?",
]

export default function SuggestedQuestions({ onSelect }) {
  const { i18n } = useTranslation()
  const questions = i18n.language === 'fr' ? QUESTIONS_FR : QUESTIONS_EN

  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {questions.map(q => (
        <button
          key={q}
          onClick={() => onSelect(q)}
          className="px-3 py-1.5 text-xs rounded-full border border-gray-200 bg-white
                     text-gray-600 hover:border-brand-300 hover:text-brand-600 hover:bg-brand-50
                     transition-all duration-150"
        >
          {q}
        </button>
      ))}
    </div>
  )
}
