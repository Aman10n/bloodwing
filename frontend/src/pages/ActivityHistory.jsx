import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, Flame, Calendar, CheckCircle2, Clock, ChevronRight } from 'lucide-react'
import '../styles/activityGuide.css'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export default function ActivityHistory() {
  const [history, setHistory] = useState([])
  const [streak, setStreak] = useState(0)
  const [selectedDate, setSelectedDate] = useState(null)
  const [viewMonth, setViewMonth] = useState(new Date().getMonth())
  const [viewYear, setViewYear] = useState(new Date().getFullYear())

  useEffect(() => {
    try {
      const raw = localStorage.getItem('bw_activity_history')
      if (raw) setHistory(JSON.parse(raw))
    } catch(e) {}
    
    const s = parseInt(localStorage.getItem('bw_streak_count') || '0')
    setStreak(s)
  }, [])

  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]
  
  // Build calendar
  const firstDay = new Date(viewYear, viewMonth, 1).getDay()
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  
  const calendarDays = []
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push({ day: null, empty: true })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${viewYear}-${(viewMonth + 1).toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`
    const entry = history.find(h => h.date === dateStr)
    const isToday = dateStr === todayStr
    const isPast = new Date(dateStr) <= today
    calendarDays.push({ day: d, dateStr, entry, isToday, isPast })
  }

  const selectedEntry = selectedDate ? history.find(h => h.date === selectedDate) : null
  
  // Stats
  const totalDays = history.length
  const totalActivities = history.reduce((sum, h) => sum + h.completed.length, 0)
  const totalMinutes = Math.floor(history.reduce((sum, h) => sum + (h.totalTime || 0), 0) / 60)

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1) }
    else setViewMonth(viewMonth - 1)
  }

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1) }
    else setViewMonth(viewMonth + 1)
  }

  return (
    <div className="ah-page">
      <div className="ah-container">
        {/* Header */}
        <div className="ah-header">
          <div>
            <Link to="/dashboard" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, color: '#10b981', fontWeight: 600, fontSize: '0.85rem', marginBottom: 8 }}>
              <ChevronLeft size={16} /> Back to Dashboard
            </Link>
            <h1 className="ah-title">Your Journey 🌿</h1>
            <p className="ah-subtitle">Track your wellness progress and build consistency</p>
          </div>
          {streak > 0 && (
            <motion.div
              className="ah-streak-card"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <Flame size={24} color="#f59e0b" />
              <div>
                <div className="ah-streak-num">{streak}</div>
                <div className="ah-streak-label">Day streak</div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Stats Row */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
          {[
            { icon: <Calendar size={18} />, value: totalDays, label: 'Active Days' },
            { icon: <CheckCircle2 size={18} />, value: totalActivities, label: 'Activities Done' },
            { icon: <Clock size={18} />, value: `${totalMinutes}m`, label: 'Total Time' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              style={{
                flex: '1 1 140px',
                background: '#fff',
                borderRadius: 18,
                padding: '18px 20px',
                border: '1px solid #f0ece4',
                boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#10b981', marginBottom: 6 }}>
                {stat.icon}
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>{stat.label}</span>
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1a2e1d' }}>{stat.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Month Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <button onClick={prevMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 8 }}>
            <ChevronLeft size={20} />
          </button>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', fontWeight: 700, color: '#1a2e1d' }}>
            {MONTHS[viewMonth]} {viewYear}
          </h3>
          <button onClick={nextMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 8 }}>
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="ah-calendar">
          {DAYS.map(d => (
            <div key={d} className="ah-cal-header">{d}</div>
          ))}
          {calendarDays.map((cell, i) => (
            <motion.div
              key={i}
              className={`ah-cal-day ${
                cell.empty ? 'empty' : 
                cell.entry ? 'active' : 
                cell.isPast ? 'inactive' : 'empty'
              } ${cell.isToday ? 'today' : ''}`}
              onClick={() => cell.entry && setSelectedDate(cell.dateStr)}
              style={{ cursor: cell.entry ? 'pointer' : 'default' }}
              whileHover={cell.entry ? { scale: 1.1 } : {}}
              whileTap={cell.entry ? { scale: 0.95 } : {}}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.01 }}
            >
              {cell.day && (
                <>
                  {cell.day}
                  {cell.entry && <div className="ah-cal-dot" />}
                </>
              )}
            </motion.div>
          ))}
        </div>

        {/* Selected Day Detail */}
        {selectedEntry ? (
          <motion.div
            className="ah-daily-detail"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3 className="ah-detail-date">
              {new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h3>
            <div className="ah-detail-activities">
              {selectedEntry.completed.map((title, i) => (
                <motion.div
                  key={i}
                  className="ah-detail-chip"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <CheckCircle2 size={14} /> {title}
                </motion.div>
              ))}
            </div>
            {selectedEntry.totalTime && (
              <p style={{ marginTop: 12, fontSize: '0.8rem', color: '#9ca3af' }}>
                <Clock size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                {Math.ceil(selectedEntry.totalTime / 60)} minutes spent
              </p>
            )}
            {selectedEntry.reflections?.length > 0 && (
              <div className="ah-detail-reflections">
                <h4>Reflections</h4>
                {selectedEntry.reflections.map((r, i) => (
                  <div key={i} className="ah-reflection-card">
                    <strong>{r.activity}:</strong> "{r.text}"
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <div className="ah-empty-state">
            <Calendar size={48} color="#d1d5db" />
            <h3>Select a highlighted day to see details</h3>
            <p style={{ fontSize: '0.85rem', marginTop: 4 }}>Days with completed activities are shown in green</p>
          </div>
        )}
      </div>
    </div>
  )
}
