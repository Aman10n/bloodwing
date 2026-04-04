import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Sparkles, Send, Loader2, Heart, AlertCircle, Phone, CheckCircle2, Clock, Zap } from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'

const MOODS = [
  { val: 5, emoji: '😄', label: 'Great' },
  { val: 4, emoji: '🙂', label: 'Good' },
  { val: 3, emoji: '😐', label: 'Okay' },
  { val: 2, emoji: '😔', label: 'Low' },
  { val: 1, emoji: '😢', label: 'Sad' }
]

export default function DailySurveyModal({ onClose }) {
  const [step, setStep] = useState(1)
  const [mood, setMood] = useState(null)
  const [feeling, setFeeling] = useState('')
  const [happening, setHappening] = useState('')
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [recData, setRecData] = useState(null)
  const [crisis, setCrisis] = useState(null)

  const handleSubmit = async () => {
    if (!mood || !feeling.trim() || !happening.trim()) {
      toast.error('Please fill in all fields so we can help best!')
      return
    }
    
    setIsSubmitting(true)
    try {
      const res = await axios.post('http://localhost:8000/api/mood/daily-survey', {
        mood_value: mood,
        feeling: feeling.trim(),
        happening: happening.trim()
      })
      
      setRecData(res.data.recommendations)
      if (res.data.crisis && res.data.crisis.crisis_detected) {
        setCrisis(res.data.crisis)
      }
      setStep(3)
    } catch (err) {
      console.error(err)
      toast.error('Could not fetch recommendations at this moment.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFinish = () => {
    // Save everything to today's local storage for the dashboard to pick up
    if (recData) {
      localStorage.setItem('bw_today_activities', JSON.stringify(recData.activities))
      localStorage.setItem('bw_today_mantra', recData.mantra)
      localStorage.setItem('bw_today_focus', recData.focus_area)
      
      // Update the main dashboard mood (Energy Meter)
      const selectedMood = MOODS.find(m => m.val === mood)
      const moodConfig = {
        emoji: selectedMood.emoji,
        label: selectedMood.label,
        color: mood === 5 ? '#22c55e' : mood === 4 ? '#86efac' : mood === 3 ? '#fbbf24' : mood === 2 ? '#f97316' : '#ef4444'
      }
      localStorage.setItem('bw_patient_today_mood', JSON.stringify(moodConfig))
      
      // Update week history
      const savedWeek = localStorage.getItem('bw_patient_moods')
      const weekMoods = savedWeek ? JSON.parse(savedWeek) : [null, null, null, null, null, null, null]
      const today = new Date().getDay()
      const moodIdx = 5 - mood // Convert 1-5 val to 0-4 idx
      weekMoods[today === 0 ? 6 : today - 1] = moodIdx
      localStorage.setItem('bw_patient_moods', JSON.stringify(weekMoods))
    }
    localStorage.setItem('bw_daily_checkin_date', new Date().toDateString())
    onClose()
    // Small refresh to update dashboard state
    window.location.reload()
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="bg-white/95 backdrop-blur-xl border border-white/50 w-full max-w-2xl mx-4 rounded-3xl shadow-2xl overflow-hidden relative"
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white/50">
            <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-500 flex items-center gap-2">
              <Sparkles size={20} className="text-emerald-500" />
              Daily Check-in
            </h2>
            <button onClick={handleFinish} className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100">
              <X size={20} />
            </button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[80vh] custom-scrollbar">
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="text-center">
                  <h3 className="text-2xl font-semibold text-gray-800 mb-2">How is your day?</h3>
                  <p className="text-gray-500 text-sm">Take a moment to check in with yourself.</p>
                </div>
                
                <div className="flex justify-between items-center px-4">
                  {MOODS.map(m => (
                    <button
                      key={m.val}
                      onClick={() => setMood(m.val)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all ${
                        mood === m.val ? 'bg-emerald-50 scale-110 shadow-sm border border-emerald-200' : 'hover:bg-gray-50 grayscale opacity-70 hover:grayscale-0 hover:opacity-100'
                      }`}
                    >
                      <span className="text-4xl">{m.emoji}</span>
                      <span className={`text-xs font-medium ${mood === m.val ? 'text-emerald-700' : 'text-gray-500'}`}>{m.label}</span>
                    </button>
                  ))}
                </div>

                <div className="flex justify-end pt-4">
                  <button onClick={() => setStep(2)} disabled={!mood} className="bg-gray-900 text-white px-8 py-2.5 rounded-full font-medium disabled:opacity-50 transition-all hover:bg-gray-800 shadow-lg">
                    Next
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">What are you feeling today?</label>
                  <input
                    type="text" value={feeling} onChange={(e) => setFeeling(e.target.value)}
                    placeholder="e.g. A bit overwhelmed, calm, curious..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">What's happening right now?</label>
                  <textarea
                    value={happening} onChange={(e) => setHappening(e.target.value)}
                    placeholder="Describe your current situation briefly..." rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-gray-50 resize-none"
                  />
                </div>

                <div className="flex justify-between pt-2">
                  <button onClick={() => setStep(1)} className="text-gray-500 font-medium px-4 py-2 hover:bg-gray-100 rounded-full transition-colors">Back</button>
                  <button onClick={handleSubmit} disabled={!feeling.trim() || !happening.trim() || isSubmitting} className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-500 text-white px-6 py-2.5 rounded-full font-bold shadow-lg hover:shadow-xl disabled:opacity-50 transition-all">
                    {isSubmitting ? <><Loader2 className="animate-spin" size={18} /> Processing...</> : <>Unlock Suggestions <Send size={16} /></>}
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && recData && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6 pb-2">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mb-3 shadow-inner">
                    <Heart size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">{recData.title}</h3>
                  <p className="text-emerald-600 font-medium italic mt-1">"{recData.mantra}"</p>
                </div>

                {crisis && (
                  <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex gap-4">
                    <AlertCircle className="text-red-500 shrink-0" />
                    <div>
                      <h4 className="font-bold text-red-800 text-sm">Priority Support Available</h4>
                      <p className="text-sm text-red-700 mt-1 mb-2">We noticed you might be going through a tough time.</p>
                      <div className="flex flex-wrap gap-2">
                        {crisis.helplines.map(hl => (
                          <a key={hl.name} href={`tel:${hl.phone}`} className="flex items-center gap-2 text-xs font-bold bg-white px-3 py-1.5 rounded-lg border border-red-100 text-red-600 hover:bg-red-50">
                            <Phone size={12} /> {hl.name}: {hl.phone}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recData.activities.map((act, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="group bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="text-2xl">{act.icon}</span>
                        <div className="flex gap-1">
                           <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
                            <Clock size={10} /> {act.time}
                          </span>
                           <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <Zap size={10} /> {act.difficulty}
                          </span>
                        </div>
                      </div>
                      <h4 className="font-bold text-gray-800 mb-1 group-hover:text-emerald-700 transition-colors">{act.title}</h4>
                      <p className="text-xs text-gray-500 leading-relaxed">{act.desc}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="flex flex-col items-center gap-3 pt-4">
                  <button onClick={handleFinish} className="bg-gray-900 text-white px-12 py-3.5 rounded-full font-bold transition-all hover:bg-gray-800 shadow-xl w-full flex items-center justify-center gap-2 group">
                    Add to my Dashboard <CheckCircle2 size={18} className="group-hover:scale-110 transition-transform" />
                  </button>
                  <p className="text-[10px] text-gray-400">These will replace your current exercises for today.</p>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
