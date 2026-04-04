import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LogOut, Settings, User, Smile, BookOpen, Users, Calendar,
  ChevronRight, Moon, Sun, CloudRain, Heart, Sparkles, Plus,
  PenTool, Leaf, MessageCircle, Phone, X, Send, CheckCircle2,
  Clock, Zap, Award, Flame, Stethoscope
} from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import api, { quickRecommend } from '../utils/api'
import AIChatbot from '../components/AIChatbot'
import DailySurveyModal from '../components/DailySurveyModal'
import ActivityGuide from '../components/ActivityGuide'
import { requestNotificationPermission, startDailyReminders } from '../utils/notifications'
import toast from 'react-hot-toast'

const MOOD_EMOJIS = [
  { emoji: '😄', label: 'Great', color: '#22c55e' },
  { emoji: '🙂', label: 'Good', color: '#86efac' },
  { emoji: '😐', label: 'Okay', color: '#fbbf24' },
  { emoji: '😔', label: 'Low', color: '#f97316' },
  { emoji: '😢', label: 'Sad', color: '#ef4444' },
]

export default function PatientDashboard() {
  const { user, users, logout } = useAuthStore()
  const navigate = useNavigate()
  const [todayMood, setTodayMood] = useState(null)
  const [weekMoods, setWeekMoods] = useState([])
  const [journalEntries, setJournalEntries] = useState([])
  const [showNoteModal, setShowNoteModal] = useState(false)
  const [noteText, setNoteText] = useState('')
  const [viewingEntry, setViewingEntry] = useState(null)
  const [showDailySurvey, setShowDailySurvey] = useState(false)
  
  // Dynamic features
  const [todayActivities, setTodayActivities] = useState([])
  const [doneActivities, setDoneActivities] = useState([])
  const [todayMantra, setTodayMantra] = useState('')
  const [todayFocus, setTodayFocus] = useState('')
  const [upcomingSessions, setUpcomingSessions] = useState([])
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [activeGuide, setActiveGuide] = useState(null)
  const [streak, setStreak] = useState(0)
  const [primaryDoc, setPrimaryDoc] = useState(null)

  useEffect(() => {
    const saved = localStorage.getItem('bw_patient_moods')
    if (saved) setWeekMoods(JSON.parse(saved))
    const journal = localStorage.getItem('bw_patient_journal')
    if (journal) setJournalEntries(JSON.parse(journal))
    const today = localStorage.getItem('bw_patient_today_mood')
    if (today) setTodayMood(JSON.parse(today))
        
    const lastCheckin = localStorage.getItem('bw_daily_checkin_date')
    if (lastCheckin !== new Date().toDateString()) {
      setShowDailySurvey(true)
    }

    const pDocId = localStorage.getItem('bw_primary_doctor')
    if (pDocId) {
      const doc = users.find(u => u.id === pDocId)
      if (doc) setPrimaryDoc(doc)
    }

    // Demo shortcut: press '`' to trigger survey
    const handleKeyDown = (e) => {
      if (e.key === '`') {
        setShowDailySurvey(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    // Load activities
    const acts = localStorage.getItem('bw_today_activities')
    if (acts) setTodayActivities(JSON.parse(acts))
    const done = localStorage.getItem('bw_done_activities')
    if (done) setDoneActivities(JSON.parse(done))
    const mantra = localStorage.getItem('bw_today_mantra')
    if (mantra) setTodayMantra(mantra)
    const focus = localStorage.getItem('bw_today_focus')
    if (focus) setTodayFocus(focus)

    // Load streak
    const s = parseInt(localStorage.getItem('bw_streak_count') || '0')
    setStreak(s)

    // Load upcoming sessions
    const sessions = localStorage.getItem('bw_upcoming_sessions')
    if (sessions) setUpcomingSessions(JSON.parse(sessions))

    // Request notification permission & start reminders
    requestNotificationPermission().then(granted => {
      if (granted) startDailyReminders()
    })

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const toggleActivity = (title) => {
    const newDone = doneActivities.includes(title) 
      ? doneActivities.filter(t => t !== title)
      : [...doneActivities, title]
    setDoneActivities(newDone)
    localStorage.setItem('bw_done_activities', JSON.stringify(newDone))
    if (!doneActivities.includes(title)) {
      toast.success('Great job! Keep going! 🌟', { position: 'bottom-center' })
    }
  }

  const openGuide = (activity) => {
    if (doneActivities.includes(activity.title)) {
      // Already done — toggle it off instead
      toggleActivity(activity.title)
      return
    }
    setActiveGuide(activity)
  }

  const handleGuideComplete = (title) => {
    if (!doneActivities.includes(title)) {
      const newDone = [...doneActivities, title]
      setDoneActivities(newDone)
      localStorage.setItem('bw_done_activities', JSON.stringify(newDone))
    }
    // Refresh streak from localStorage (ActivityGuide updates it)
    const s = parseInt(localStorage.getItem('bw_streak_count') || '0')
    setStreak(s)
    toast.success('Activity completed! 🌿', { position: 'bottom-center' })
  }

  const selectMood = (moodIdx) => {
    const mood = MOOD_EMOJIS[moodIdx]
    if (!mood) return

    // 1. Instant UI Reaction: Update local state immediately
    setTodayMood(mood)
    localStorage.setItem('bw_patient_today_mood', JSON.stringify(mood))
    
    const today = new Date().getDay()
    const newWeek = [...weekMoods]
    newWeek[today === 0 ? 6 : today - 1] = moodIdx
    setWeekMoods(newWeek)
    localStorage.setItem('bw_patient_moods', JSON.stringify(newWeek))
    
    toast.success('Mood logged!', { icon: mood.emoji })

    // 2. Background Sync: Fetch fresh activities for this mood
    triggerActivityRefresh(moodIdx)
  }

  const triggerActivityRefresh = async (moodIdx) => {
    setIsRefreshing(true)
    const moodValueForAI = 5 - moodIdx // Idx 0 is Great(5), Idx 4 is Sad(1)
    
    try {
      const res = await quickRecommend({ mood_value: moodValueForAI })
      
      if (res.data?.recommendations) {
        const { recommendations } = res.data
        
        // Batch update state
        setTodayActivities(recommendations.activities)
        setTodayMantra(recommendations.mantra)
        setTodayFocus(recommendations.focus_area)
        
        // Persist
        localStorage.setItem('bw_today_activities', JSON.stringify(recommendations.activities))
        localStorage.setItem('bw_today_mantra', recommendations.mantra)
        localStorage.setItem('bw_today_focus', recommendations.focus_area)
        
      }
    } catch (err) {
      console.error('Mood sync error:', err)
    } finally {
      setIsRefreshing(false)
    }
  }

  const saveNote = () => {
    if (!noteText.trim()) return
    const entry = {
      id: Date.now(),
      date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
      dateWeek: `${new Date().getDate()}-${new Date().getDate() + 6}.${(new Date().getMonth() + 1).toString().padStart(2, '0')}`,
      text: noteText.trim().slice(0, 300),
      mood: todayMood?.emoji || '😐',
    }
    const updated = [entry, ...journalEntries].slice(0, 8)
    setJournalEntries(updated)
    localStorage.setItem('bw_patient_journal', JSON.stringify(updated))
    setNoteText('')
    setShowNoteModal(false)
    toast.success('Journal entry saved! 📝')
  }

  const deleteEntry = (id) => {
    const updated = journalEntries.filter(e => e.id !== id)
    setJournalEntries(updated)
    localStorage.setItem('bw_patient_journal', JSON.stringify(updated))
    setViewingEntry(null)
    toast.success('Entry deleted')
  }

  return (
    <div className="pd-page pb-20">
      <div className="pd-leaf pd-leaf-1">🌿</div>
      <div className="pd-leaf pd-leaf-2">🍃</div>

      <div className="pd-container">
        {/* Header */}
        <header className="pd-header mb-8">
          <div>
            <h1 className="pd-greeting text-3xl font-extrabold tracking-tight underline border-b-4 border-emerald-500 w-fit">Hey {user?.name || 'Friend'}! 👋</h1>
            <p className="pd-motto mt-2 text-emerald-600 font-medium italic">"{todayMantra || 'Thinking about you today. 🌿'}"</p>
          </div>
          <div className="pd-header-actions">
            <Link to="/dashboard">
              <motion.div whileHover={{ scale: 1.1, rotate: 10 }} whileTap={{ scale: 0.9 }} className="pd-icon-btn">
                <User size={20} />
              </motion.div>
            </Link>
            <motion.button 
              whileHover={{ scale: 1.1, rotate: -10 }} 
              whileTap={{ scale: 0.9 }} 
              onClick={() => { logout(); toast.success('Signed out'); navigate('/home'); }} 
              className="pd-icon-btn text-red-500"
            >
              <LogOut size={20} />
            </motion.button>
          </div>
        </header>

        {/* Main Dashboard Grid */}
        <div className="pd-desktop-grid">
          {/* Left Column: Activities */}
          <div className="pd-col">
            <section className="pd-section">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <h2 className="pd-section-title text-2xl mb-1">Today's Journey</h2>
                  <p className="pd-section-sub text-emerald-500 font-semibold">{todayFocus || 'Based on your needs'}</p>
                </div>
                <div className="flex items-center gap-3">
                  {streak > 0 && (
                    <motion.div
                      className="pd-streak-badge"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    >
                      <Flame size={14} /> {streak} day{streak > 1 ? 's' : ''}
                    </motion.div>
                  )}
                </div>
              </div>
              
              {todayActivities.length > 0 ? (
                <div className={`grid grid-cols-1 md:grid-cols-2 gap-5 pd-activities-container ${isRefreshing ? 'is-refreshing' : ''}`}>
                  {todayActivities.map((act, i) => (
                      <motion.div
                        key={i}
                        className={`pd-activity-card relative overflow-hidden group cursor-pointer p-5 rounded-3xl border-2 transition-all ${
                          doneActivities.includes(act.title) 
                          ? 'bg-emerald-50/80 border-emerald-200' 
                          : 'bg-white/90 border-white/50 shadow-lg'
                        }`}
                        onClick={() => openGuide(act)}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -8, boxShadow: "0 25px 50px -12px rgb(0 0 0 / 0.15)", borderColor: "#10b981" }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      >
                      <div className="flex justify-between items-start mb-3 relative z-10">
                        <span className="text-3xl">{act.icon}</span>
                        <div className="flex gap-2">
                           <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gray-500 bg-gray-200/50 px-2.5 py-1 rounded-full whitespace-nowrap">
                            <Clock size={10} /> {act.time}
                          </span>
                        </div>
                      </div>
                      
                      <div className="relative z-10">
                        <h4 className={`text-lg font-bold mb-1 truncate transition-colors ${doneActivities.includes(act.title) ? 'text-emerald-700' : 'text-gray-900 group-hover:text-emerald-600'}`}>{act.title}</h4>
                        <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">{act.desc}</p>
                      </div>
                      
                      {doneActivities.includes(act.title) && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute bottom-4 right-4 bg-emerald-500 text-white p-1 rounded-full shadow-lg">
                          <CheckCircle2 size={24} />
                        </motion.div>
                      )}
                      
                      <div className={`mt-4 w-fit px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                        doneActivities.includes(act.title) ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-50 text-emerald-600'
                      }`}>
                        {act.category}
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="bg-white/40 backdrop-blur-md rounded-3xl p-10 border-2 border-dashed border-gray-200 text-center flex flex-col items-center">
                  <Sparkles className="text-gray-300 mb-4" size={48} />
                  <h3 className="text-lg font-bold text-gray-500 mb-2">Ready to start today?</h3>
                  <p className="text-sm text-gray-400 mb-6">Complete your daily check-in to get personalized activities.</p>
                  <button 
                    onClick={() => setShowDailySurvey(true)}
                    className="bg-emerald-500 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:shadow-xl hover:bg-emerald-600 transition-all flex items-center gap-2"
                  >
                    Launch Check-in <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Meter & Journal */}
          <div className="pd-col">
            <section className="pd-section">
              <motion.div
                className="pd-mood-gauge-card p-8 rounded-[3rem]"
                data-mood={todayMood?.label || 'Okay'}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h2 className="pd-gauge-title text-2xl font-black">Energy Meter</h2>
                <p className="pd-gauge-sublabel text-gray-500 font-medium">
                  {todayMood ? `Currently Feeling ${todayMood.label}` : 'How are you holding up right now?'}
                </p>

                <div className="pd-gauge-emoji-wrap my-4">
                  <motion.div
                    className="pd-gauge-big-emoji text-6xl cursor-pointer"
                    key={todayMood?.emoji || 'default'}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    onClick={() => setShowDailySurvey(true)} // Open full survey if they click emoji
                  >
                    {todayMood ? todayMood.emoji : '😐'}
                  </motion.div>
                </div>

                <div className="pd-gauge-arc-wrap">
                  <svg viewBox="0 0 300 170" className="pd-gauge-svg">
                    {[
                      { d: 'M 30 150 A 120 120 0 0 1 78 60', color: '#ef4444', idx: 4 },
                      { d: 'M 78 60 A 120 120 0 0 1 120 32', color: '#f97316', idx: 3 },
                      { d: 'M 120 32 A 120 120 0 0 1 180 32', color: '#fbbf24', idx: 2 },
                      { d: 'M 180 32 A 120 120 0 0 1 222 60', color: '#86efac', idx: 1 },
                      { d: 'M 222 60 A 120 120 0 0 1 270 150', color: '#22c55e', idx: 0 },
                    ].map((seg) => (
                      <motion.path
                        key={seg.idx}
                        d={seg.d}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="28"
                        strokeLinecap="round"
                        className="pd-gauge-segment transition-all cursor-pointer"
                        style={{ pointerEvents: 'all' }}
                        whileHover={{ strokeWidth: 40, filter: 'saturate(1.5)' }}
                        onClick={() => selectMood(seg.idx)}
                      />
                    ))}
                    
                    {todayMood && (() => {
                      const angles = { 4: -160, 3: -130, 2: -90, 1: -50, 0: -20 }
                      const moodIdx = MOOD_EMOJIS.findIndex(m => m.emoji === todayMood.emoji)
                      const angle = angles[moodIdx] || -90
                      const rad = (angle * Math.PI) / 180
                      const cx = 150, cy = 150, r = 90
                      const nx = cx + r * Math.cos(rad)
                      const ny = cy + r * Math.sin(rad)
                      return (
                        <g style={{ pointerEvents: 'none' }}>
                          <defs>
                            <radialGradient id="needle-center-glow">
                              <stop offset="0%" stopColor="#1f2937" />
                              <stop offset="100%" stopColor="#000" />
                            </radialGradient>
                          </defs>
                          <circle cx="150" cy="150" r="12" fill="url(#needle-center-glow)" shadow="0 4px 10px rgba(0,0,0,0.3)" />
                          <motion.line
                            x1="150" y1="150" x2={nx} y2={ny}
                            stroke="#1f2937" strokeWidth="8" strokeLinecap="round"
                            initial={{ x2: 150, y2: 70 }}
                            animate={{ x2: nx, y2: ny }}
                            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                          />
                        </g>
                      )
                    })()}
                  </svg>
                </div>

                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="pd-gauge-note-btn bg-emerald-500 text-white rounded-2xl py-3 px-10 font-bold shadow-lg hover:shadow-xl hover:bg-emerald-600 transition-all flex items-center justify-center gap-2" 
                  onClick={() => setShowNoteModal(true)}
                >
                  <PenTool size={18} /> Add Journal Entry
                </motion.button>
              </motion.div>
            </section>

            <section className="pd-section mt-8">
              <div className="pd-section-head flex justify-between items-center mb-6">
                <h2 className="pd-section-title text-2xl font-black">History</h2>
                <button className="text-emerald-600 font-bold text-sm bg-emerald-50 px-4 py-2 rounded-full hover:bg-emerald-100 transition-all" onClick={() => setShowNoteModal(true)}>
                  <Plus size={16} className="inline mr-1" /> New Entry
                </button>
              </div>
              {journalEntries.length === 0 ? (
                <div className="pd-journal-empty bg-gray-100/50 rounded-3xl p-10 text-center border-2 border-dashed border-gray-200">
                  <p className="text-gray-400 font-medium">Capture your thoughts. Let them go. 📝</p>
                </div>
              ) : (
                <div className="pd-journal-grid flex flex-col gap-4">
                  {journalEntries.map((entry) => (
                    <motion.div
                      key={entry.id}
                      className="pd-journal-card bg-white border border-gray-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all cursor-pointer"
                      onClick={() => setViewingEntry(entry)}
                      whileHover={{ y: -5 }}
                    >
                      <div className="pd-journal-card-head mb-3">
                        <span className="pd-journal-date text-xs font-black uppercase text-gray-400 tracking-tighter bg-gray-50 px-2 py-1 rounded-md">{entry.dateWeek || entry.date}</span>
                        {entry.mood && <span className="text-xl ml-2">{entry.mood}</span>}
                      </div>
                      <p className="text-gray-600 line-clamp-3 text-sm leading-relaxed">{entry.text}</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Note Modals (Journal) */}
        <AnimatePresence>
          {(showNoteModal || viewingEntry) && (
            <motion.div
              className="fixed inset-0 z-[150] flex items-center justify-center bg-black/50 backdrop-blur-md px-4"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => { setShowNoteModal(false); setViewingEntry(null); }}
            >
              <motion.div
                className="bg-white w-full max-w-xl rounded-[2.5rem] p-8 shadow-2xl relative"
                initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Content logic for Note Modal */}
                {showNoteModal ? (
                   <>
                    <h3 className="text-2xl font-black mb-6">How are you, really?</h3>
                    <textarea
                      className="w-full bg-gray-50 border-none rounded-2xl p-5 text-gray-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all font-medium text-lg leading-relaxed placeholder:text-gray-300"
                      placeholder="Write freely... what's happening in your world?"
                      value={noteText} onChange={(e) => setNoteText(e.target.value)}
                      rows={6} maxLength={300} autoFocus
                    />
                    <div className="flex justify-between items-center mt-6">
                      <span className="text-xs font-bold text-gray-300 uppercase tracking-widest">{noteText.length}/300</span>
                      <div className="flex gap-4">
                        <button className="font-bold text-gray-400 hover:text-gray-600 bg-gray-100 px-6 py-3 rounded-2xl" onClick={() => setShowNoteModal(false)}>Cancel</button>
                        <button className="bg-emerald-500 text-white font-bold px-8 py-3 rounded-2xl shadow-lg hover:bg-emerald-600 transition-all" onClick={saveNote} disabled={!noteText.trim()}>Save Entry</button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <span className="text-4xl">{viewingEntry.mood}</span>
                        <h3 className="text-2xl font-black mt-2">Personal Entry</h3>
                      </div>
                      <span className="text-xs font-black bg-gray-100 px-3 py-1 rounded-md text-gray-500">{viewingEntry.date}</span>
                    </div>
                    <p className="text-gray-700 font-medium text-lg leading-[1.8] bg-gray-50 p-6 rounded-3xl italic">"{viewingEntry.text}"</p>
                    <div className="flex justify-end gap-4 mt-8">
                      <button className="bg-red-50 text-red-500 font-bold px-6 py-3 rounded-2xl hover:bg-red-100 transition-all" onClick={() => deleteEntry(viewingEntry.id)}>Delete</button>
                      <button className="bg-emerald-500 text-white font-bold px-8 py-3 rounded-2xl shadow-lg" onClick={() => setViewingEntry(null)}>Close</button>
                    </div>
                  </>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sessions Wrapper */}
        {primaryDoc && (
          <section className="pd-section mt-10 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><Sparkles size={100} /></div>
            <div className="flex justify-between items-center mb-4 relative z-10">
              <h2 className="pd-section-title text-xl font-bold flex items-center gap-2 mb-0 text-emerald-800">
                <Stethoscope className="text-emerald-500" size={24} /> My Primary Doctor
              </h2>
              <Link to={`/doctors/${primaryDoc.id}`} className="text-sm font-bold text-emerald-600 hover:text-emerald-700 bg-white px-3 py-1 rounded-full shadow-sm">View Profile</Link>
            </div>
            
            <div className="flex items-center gap-4 relative z-10 bg-white/60 p-4 rounded-2xl backdrop-blur-sm border border-white">
              <img src={primaryDoc.photo} alt={primaryDoc.name} className="w-16 h-16 rounded-full object-cover shadow-sm border-2 border-white" />
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">{primaryDoc.name}</h3>
                <p className="text-sm text-emerald-600 font-medium">{primaryDoc.title}</p>
              </div>
              <button onClick={() => toast.success(`Starting chat with ${primaryDoc.name}...`, { icon: '💬' })} className="bg-emerald-500 text-white p-3 rounded-full shadow-md hover:bg-emerald-600 transition-colors">
                <MessageCircle size={20} />
              </button>
            </div>
          </section>
        )}

        {upcomingSessions.length > 0 && (
          <section className="pd-section mt-10" style={{ background: '#ecfdf5', borderColor: '#d1fae5' }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="pd-section-title text-xl font-bold flex items-center gap-2 mb-0">
                <Stethoscope className="text-emerald-500" size={24} /> Your Sessions
              </h2>
              <Link to="/doctors" className="text-sm font-bold text-emerald-600 hover:text-emerald-700">Find Doctors</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {upcomingSessions.map((session, i) => (
                <div key={i} className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-sm flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md w-fit mb-2">{session.date}</div>
                      <h4 className="font-bold text-gray-900">{session.name}</h4>
                    </div>
                    <div className="bg-blue-50 text-blue-600 p-2 rounded-full"><Stethoscope size={16} /></div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-auto">
                    <Clock size={14} /> {session.time}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Quick Links HUB (Full Width Bottom) */}
        <section className="pd-section mt-10">
          <h2 className="pd-section-title text-2xl font-black mb-6">Hub</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { icon: Calendar, label: 'History', path: '/history', color: '#f59e0b' },
              { icon: BookOpen, label: 'Journal', path: '/articles', color: '#8b5cf6' },
              { icon: Users, label: 'Community', path: '/peer-match', color: '#06b6d4' },
              { icon: MessageCircle, label: 'Rooms', path: '/groups', color: '#10b981' },
              { icon: Stethoscope, label: 'Doctors', path: '/doctors', color: '#0ea5e9' },
              { icon: Phone, label: 'Assistance', path: '/mood', color: '#ef4444' },
            ].map((item, i) => (
              <Link key={i} to={item.path} className="no-underline">
                <motion.div 
                  whileHover={{ y: -5, boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                  whileTap={{ scale: 0.95 }}
                  className="group bg-white/80 backdrop-blur-sm p-4 sm:p-6 rounded-3xl border border-white/50 shadow-sm transition-all flex flex-col items-center gap-2 sm:gap-3 text-center h-full justify-center"
                >
                  <div className="pd-quick-icon w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-2xl transition-all shrink-0" style={{ background: item.color + '15' }}>
                    <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.5 }}>
                      <item.icon size={20} className="sm:w-6 sm:h-6" style={{ color: item.color }} />
                    </motion.div>
                  </div>
                  <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-gray-400 group-hover:text-gray-900 transition-colors">{item.label}</span>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

        <div className="pd-helpline fixed bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md border border-gray-100 rounded-full px-6 py-3 shadow-2xl flex items-center gap-3 z-50 whitespace-nowrap">
          <Phone size={14} className="text-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Immediate Support? Call <a href="tel:9152987821" className="text-emerald-600 underline">iCall: 9152987821</a></span>
        </div>
      </div>

      {showDailySurvey && <DailySurveyModal onClose={() => setShowDailySurvey(false)} />}
      
      {activeGuide && (
        <ActivityGuide
          activity={activeGuide}
          onClose={() => setActiveGuide(null)}
          onComplete={handleGuideComplete}
        />
      )}

      <AIChatbot />
    </div>
  )
}
