import { create } from 'zustand'

const LANG_KEY = 'bloodwing_lang'

const LANGUAGES = {
  en: { code: 'en', label: 'English', native: 'English', flag: '🇬🇧' },
  hi: { code: 'hi', label: 'Hindi', native: 'हिंदी', flag: '🇮🇳' },
  ta: { code: 'ta', label: 'Tamil', native: 'தமிழ்', flag: '🇮🇳' },
  te: { code: 'te', label: 'Telugu', native: 'తెలుగు', flag: '🇮🇳' },
}

export const useTranslationStore = create((set, get) => ({
  currentLang: localStorage.getItem(LANG_KEY) || 'en',
  languages: LANGUAGES,
  cache: {},
  isTranslating: false,

  setLanguage: (lang) => {
    localStorage.setItem(LANG_KEY, lang)
    set({ currentLang: lang })
  },

  // Translate a batch of texts
  translateBatch: async (texts) => {
    const { currentLang, cache } = get()
    if (currentLang === 'en') return texts

    const results = []
    const uncached = []
    const uncachedIndices = []

    texts.forEach((text, i) => {
      const key = `en_${currentLang}_${text}`
      if (cache[key]) {
        results[i] = cache[key]
      } else {
        uncached.push(text)
        uncachedIndices.push(i)
        results[i] = null
      }
    })

    if (uncached.length === 0) return results

    set({ isTranslating: true })

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
      const res = await fetch(`${API_URL}/api/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texts: uncached, target_lang: currentLang }),
      })
      const data = await res.json()

      if (data.translations) {
        const newCache = { ...get().cache }
        data.translations.forEach((translated, i) => {
          const origIndex = uncachedIndices[i]
          results[origIndex] = translated
          newCache[`en_${currentLang}_${uncached[i]}`] = translated
        })
        set({ cache: newCache })
      }
    } catch (err) {
      console.error('Translation error:', err)
      uncachedIndices.forEach((idx, i) => {
        if (!results[idx]) results[idx] = texts[idx]
      })
    }

    set({ isTranslating: false })
    return results
  },

  // Translate a single text
  translateText: async (text) => {
    const results = await get().translateBatch([text])
    return results[0] || text
  },
}))
