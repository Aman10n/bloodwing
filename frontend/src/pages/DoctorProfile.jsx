import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Star, Clock, MapPin, Award, BookOpen, MessageCircle, Calendar, Heart, GraduationCap, ShieldCheck } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import toast from 'react-hot-toast'
import '../styles/doctorList.css'

export default function DoctorProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { users } = useAuthStore()
  const [doc, setDoc] = useState(null)
  const [selectedDate, setSelectedDate] = useState(0)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [saved, setSaved] = useState(false)
  const [isPrimary, setIsPrimary] = useState(false)

  useEffect(() => {
    const found = users.find(d => d.id === id)
    if (found) {
      setDoc(found)
      const savedDocs = JSON.parse(localStorage.getItem('bw_saved_docs') || '[]')
      const pDoc = localStorage.getItem('bw_primary_doctor')
      setIsPrimary(pDoc === found.id)
    }
  }, [id, users])

  if (!doc) return <div className="p-20 text-center">Loading or Doctor not found...</div>

  const toggleSave = () => {
    const savedDocs = JSON.parse(localStorage.getItem('bw_saved_docs') || '[]')
    let updated
    if (savedDocs.includes(doc.id)) {
      updated = savedDocs.filter(d => d !== doc.id)
      setSaved(false)
      toast.success('Removed from saved')
    } else {
      updated = [...savedDocs, doc.id]
      setSaved(true)
      toast.success('Doctor saved to shortlist!')
    }
    localStorage.setItem('bw_saved_docs', JSON.stringify(updated))
  }

  const handleBook = () => {
    if (!selectedSlot) {
      toast.error('Please select a time slot first')
      return
    }
    toast.success(`Session booked with ${doc.name} for ${selectedSlot}!`, { duration: 4000, icon: '📅' })
    // Save to user sessions mock
    const upcoming = JSON.parse(localStorage.getItem('bw_upcoming_sessions') || '[]')
    upcoming.push({ docId: doc.id, name: doc.name, time: selectedSlot, date: 'Upcoming' })
    localStorage.setItem('bw_upcoming_sessions', JSON.stringify(upcoming))
    setTimeout(() => navigate('/dashboard'), 2000)
  }

  const handleChat = () => {
    toast.success(`Starting secure chat with ${doc.name}...`, { icon: '💬' })
  }

  const setPrimary = () => {
    localStorage.setItem('bw_primary_doctor', doc.id)
    setIsPrimary(true)
    toast.success(`${doc.name} is now your primary doctor!`, { icon: '🛡️' })
  }

  // Mock days
  const dates = [
    { day: 'Mon', num: '12' }, { day: 'Tue', num: '13' }, { day: 'Wed', num: '14' },
    { day: 'Thu', num: '15' }, { day: 'Fri', num: '16' }
  ]
  const slots = ['10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '05:30 PM', '07:00 PM']

  return (
    <div className="doctor-directory pb-20">
      <div className="doctor-container">
        
        <button 
          onClick={() => navigate('/doctors')}
          className="flex items-center gap-2 text-gray-500 hover:text-emerald-600 transition-colors mb-6 font-semibold"
        >
          <ArrowLeft size={20} /> Back to Doctors
        </button>

        {/* ─── Header ─── */}
        <motion.div 
          className="doc-profile-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button 
            className={`doc-save-btn ${saved ? 'saved' : ''}`}
            onClick={toggleSave}
          >
            <Heart size={24} fill={saved ? 'currentColor' : 'none'} />
          </button>

          <img src={doc.photo} alt={doc.name} className="doc-profile-img" />
          
          <div className="flex-1 w-full">
            <h1 className="doc-profile-name flex items-center gap-3">
              {doc.name}
              {isPrimary && <span className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-bold flex items-center gap-1 uppercase tracking-wider"><ShieldCheck size={14} /> Primary Provider</span>}
            </h1>
            <p className="doc-profile-creds">{doc.title} • {doc.price}</p>
            
            <div className="doc-profile-stats">
              <div className="doc-stat-pill">
                <Star size={18} className="text-amber-500" fill="currentColor" />
                {doc.rating} ({doc.reviews} reviews)
              </div>
              <div className="doc-stat-pill">
                <Clock size={18} className="text-emerald-500" />
                {doc.experience} Exp
              </div>
              <div className="doc-stat-pill">
                <MapPin size={18} className="text-blue-500" />
                Online / Telehealth
              </div>
            </div>

            <div className="doc-header-actions mt-4 flex-wrap">
              {!isPrimary && (
                <button onClick={setPrimary} className="doc-btn-secondary flex items-center gap-2 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300">
                  <ShieldCheck size={18} className="text-emerald-600" /> Set as Primary
                </button>
              )}
              <button onClick={handleChat} className="doc-btn-secondary flex items-center gap-2">
                <MessageCircle size={18} /> Start Chat
              </button>
              <button 
                onClick={() => document.getElementById('booking-section').scrollIntoView({ behavior: 'smooth' })} 
                className="doc-btn-primary flex items-center gap-2"
              >
                <Calendar size={18} /> Book Session
              </button>
            </div>
          </div>
        </motion.div>

        {/* ─── Main Content Grid ─── */}
        <div className="doc-grid-2">
          
          {/* Left Column */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="doc-section">
              <h2 className="doc-section-title"><BookOpen size={22} className="text-emerald-500" /> About {doc.name.split(' ')[1]}</h2>
              <p className="doc-text">{doc.about}</p>
            </div>

            <div className="doc-section">
              <h2 className="doc-section-title"><Award size={22} className="text-emerald-500" /> Expertise area</h2>
              <div className="doc-tags mt-4">
                {(doc.tags || []).map(tag => (
                  <span key={tag} className="doc-tag text-sm py-2 px-4">{tag}</span>
                ))}
              </div>
            </div>

            <div className="doc-section">
              <h2 className="doc-section-title"><GraduationCap size={22} className="text-emerald-500" /> Credentials</h2>
              <ul className="space-y-4 mt-4">
                {(doc.credentials || []).map((cred, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="text-emerald-500 shrink-0 mt-0.5" size={18} />
                    <span className="doc-text">{cred}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="doc-section">
              <div className="flex justify-between items-center mb-6">
                <h2 className="doc-section-title mb-0"><Star size={22} className="text-amber-500" fill="currentColor" /> Patient Reviews</h2>
                <button className="text-sm font-bold text-emerald-600 hover:text-emerald-700">Write a Review</button>
              </div>
              
              <div className="doc-review">
                <div className="doc-review-header">
                  <span className="doc-reviewer">Anonymous Patient</span>
                  <span className="doc-review-stars">★★★★★</span>
                </div>
                <p className="doc-review-text">"Very calming and helpful session. Felt heard for the first time in months. The practical coping mechanisms provided were excellent."</p>
                <div className="text-xs text-gray-400 mt-2">2 days ago</div>
              </div>

              <div className="doc-review">
                <div className="doc-review-header">
                  <span className="doc-reviewer">Verified User</span>
                  <span className="doc-review-stars">★★★★★</span>
                </div>
                <p className="doc-review-text">"Extremely professional and warm. I highly recommend for anyone dealing with work burnout."</p>
                <div className="text-xs text-gray-400 mt-2">1 week ago</div>
              </div>
            </div>
          </motion.div>

          {/* Right Column (Booking) */}
          <motion.div 
            id="booking-section"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="doc-section sticky top-24">
              <h2 className="doc-section-title mb-6">Book a Session</h2>
              
              <div className="font-bold text-gray-700 mb-3 text-sm">Select Date</div>
              <div className="doc-booking-date custom-scrollbar">
                {dates.map((d, i) => (
                  <button 
                    key={i} 
                    className={`doc-date-btn ${selectedDate === i ? 'active' : ''}`}
                    onClick={() => { setSelectedDate(i); setSelectedSlot(null); }}
                  >
                    <div className="doc-date-day">{d.day}</div>
                    <div className="doc-date-num">{d.num}</div>
                  </button>
                ))}
              </div>

              <div className="font-bold text-gray-700 mb-3 mt-6 text-sm">Available Slots</div>
              <div className="doc-slots">
                {slots.map((s, i) => (
                  <button 
                    key={i}
                    className={`doc-slot-btn ${selectedSlot === s ? 'active' : ''} ${i === 2 || i === 4 ? 'opacity-30 cursor-not-allowed border-gray-100 bg-gray-50' : ''}`}
                    onClick={() => {
                      if (i === 2 || i === 4) return // Simulate booked slots
                      setSelectedSlot(s)
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-gray-100">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-500">Session Fee</span>
                  <span className="font-bold">{doc.price}</span>
                </div>
                <div className="flex justify-between mb-6">
                  <span className="text-gray-500">Duration</span>
                  <span className="font-bold">50 minutes</span>
                </div>
                <button onClick={handleBook} className="doc-btn-primary w-full py-4 text-lg">
                  Confirm Booking
                </button>
                <p className="text-center text-xs text-gray-400 mt-4">Free cancellation up to 24 hours before</p>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  )
}

function CheckCircle({ className, size }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
  );
}
