import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Star, Clock, Filter, Heart, ChevronDown, Sparkles } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import toast from 'react-hot-toast'
import '../styles/doctorList.css'

export default function DoctorListing() {
  const navigate = useNavigate()
  const { users } = useAuthStore()
  const [search, setSearch] = useState('')
  const [filterSpec, setFilterSpec] = useState('All')
  const [savedDocs, setSavedDocs] = useState([])

  const allDoctors = users.filter(u => u.role === 'doctor')

  useEffect(() => {
    const saved = localStorage.getItem('bw_saved_docs')
    if (saved) setSavedDocs(JSON.parse(saved))
  }, [])

  const toggleSave = (e, id) => {
    e.stopPropagation()
    let updated
    if (savedDocs.includes(id)) {
      updated = savedDocs.filter(d => d !== id)
      toast.success('Removed from saved doctors')
    } else {
      updated = [...savedDocs, id]
      toast.success('Doctor saved to shortlist!')
    }
    setSavedDocs(updated)
    localStorage.setItem('bw_saved_docs', JSON.stringify(updated))
  }

  // Derived tags for the filter dropdown
  const allTags = ['All', ...new Set(allDoctors.flatMap(d => d.tags || []))]

  const filteredDocs = allDoctors.filter(doc => {
    const docTags = doc.tags || []
    const matchesSearch = doc.name.toLowerCase().includes(search.toLowerCase()) || 
                          docTags.some(t => t.toLowerCase().includes(search.toLowerCase()))
    const matchesSpec = filterSpec === 'All' || docTags.includes(filterSpec)
    return matchesSearch && matchesSpec
  })

  return (
    <div className="doctor-directory pb-20">
      <div className="doctor-container">
        
        {/* Header Section */}
        <div className="doc-header-block">
          <motion.h1 
            className="text-4xl font-black text-gray-900 mb-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Talk to a <span className="text-emerald-500">Doctor</span>
          </motion.h1>
          <motion.p 
            className="text-gray-500 mb-6 max-w-2xl text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            Connect with verified professionals for personalized support. We're here to help you find the right fit for your mental health journey.
          </motion.p>
        </div>

        {/* AI Recommendation Banner */}
        <motion.div 
          className="doc-ai-suggestion"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Sparkles size={24} className="text-emerald-500 shrink-0 mt-1" />
          <div>
            <h4 className="font-bold text-gray-900">Smart Recommendation</h4>
            <p className="text-sm text-gray-600">Based on your recent stress and anxiety logs, we recommend connecting with an Anxiety Specialist.</p>
          </div>
        </motion.div>

        {/* Search & Filters */}
        <motion.div 
          className="doc-filters"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="doc-search">
            <Search size={20} />
            <input 
              type="text" 
              placeholder="Search by doctor name or expertise..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="relative flex items-center">
            <Filter size={18} className="absolute left-4 text-gray-400" />
            <select 
              className="doc-select pl-10 pr-10"
              value={filterSpec}
              onChange={(e) => setFilterSpec(e.target.value)}
            >
              {allTags.map(tag => (
                <option key={tag} value={tag}>{tag === 'All' ? 'All Specialties' : tag}</option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-4 text-gray-400 pointer-events-none" />
          </div>
        </motion.div>

        {/* Doctor Grid */}
        <div className="doc-grid">
          {filteredDocs.map((doc, i) => (
            <motion.div
              key={doc.id}
              className="doc-card"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              onClick={() => navigate(`/doctors/${doc.id}`)}
            >
              <button 
                className={`doc-save-btn ${savedDocs.includes(doc.id) ? 'saved' : ''}`}
                onClick={(e) => toggleSave(e, doc.id)}
              >
                <Heart size={18} fill={savedDocs.includes(doc.id) ? 'currentColor' : 'none'} />
              </button>

              <img src={doc.photo} alt={doc.name} className="doc-photo" />
              
              <h3 className="doc-title">{doc.name}</h3>
              <p className="doc-subtitle">{doc.title}</p>
              
              <div className="doc-stats">
                <span className="doc-rating">
                  <Star size={16} fill="currentColor" />
                  {doc.rating} ({doc.reviews})
                </span>
                <span className="text-gray-300">•</span>
                <span className="doc-exp">{doc.experience}</span>
              </div>

              <div className="doc-tags">
                {(doc.tags || []).map(tag => (
                  <span key={tag} className="doc-tag">{tag}</span>
                ))}
              </div>

              <div className={`doc-avail ${!doc.nextSlot ? '' : 'bg-orange-50 text-orange-600'}`}>
                <Clock size={14} />
                {doc.availability}
              </div>

              <button className="doc-action">
                View Profile
              </button>
            </motion.div>
          ))}
          {filteredDocs.length === 0 && (
            <div className="col-span-full py-12 text-center text-gray-500">
              <p className="text-lg font-bold">No doctors found matching your criteria.</p>
              <p>Try adjusting your search or filters.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
