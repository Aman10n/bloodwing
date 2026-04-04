import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Globe, Check, ChevronDown } from 'lucide-react'
import { useTranslationStore } from '../stores/translationStore'

export default function LanguageSwitcher({ compact = false }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const { currentLang, languages, setLanguage, isTranslating } = useTranslationStore()

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const current = languages[currentLang]

  return (
    <div className="lang-switcher" ref={ref}>
      <button
        className={`lang-switcher-btn ${isTranslating ? 'translating' : ''}`}
        onClick={() => setOpen(!open)}
        aria-label="Change language"
        id="language-switcher-toggle"
      >
        <Globe size={15} className={isTranslating ? 'lang-spin' : ''} />
        {!compact && <span className="lang-current">{current.native}</span>}
        <ChevronDown size={12} className={`lang-chevron ${open ? 'open' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="lang-dropdown"
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            <div className="lang-dropdown-header">🌐 Choose Language</div>
            {Object.values(languages).map((lang) => (
              <button
                key={lang.code}
                className={`lang-option ${currentLang === lang.code ? 'active' : ''}`}
                onClick={() => {
                  setLanguage(lang.code)
                  setOpen(false)
                }}
                id={`lang-option-${lang.code}`}
              >
                <span className="lang-option-flag">{lang.flag}</span>
                <div className="lang-option-text">
                  <span className="lang-option-native">{lang.native}</span>
                  <span className="lang-option-label">{lang.label}</span>
                </div>
                {currentLang === lang.code && <Check size={14} className="lang-check" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
