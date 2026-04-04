import React from 'react'
import { Languages } from 'lucide-react'
import { useTranslationStore } from '../stores/translationStore'

export default function TranslateButton({ className = '' }) {
  const { currentLang, languages, isTranslating } = useTranslationStore()
  const current = languages[currentLang]

  if (currentLang === 'en') return null

  return (
    <div className={`translate-badge ${className}`}>
      <Languages size={12} className={isTranslating ? 'lang-spin' : ''} />
      <span>
        {isTranslating ? 'Translating...' : `Translated to ${current.native}`}
      </span>
    </div>
  )
}
