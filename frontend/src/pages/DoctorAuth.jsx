import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, Eye, EyeOff, Stethoscope, Mail, Lock, User, Award, Phone, Image as ImageIcon, Clock, DollarSign, Tag, FileText, Check, Upload } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import toast from 'react-hot-toast'
import Cropper from 'react-easy-crop'

export default function DoctorAuth() {
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ 
    name: '', email: '', password: '', specialization: '', licenseNo: '', phone: '',
    photo: '', experience: '', tags: '', about: '', credentials: '', price: ''
  })
  
  // Cropping State
  const [imageSrc, setImageSrc] = useState(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)
  const [showCropModal, setShowCropModal] = useState(false)

  const navigate = useNavigate()
  const { register } = useAuthStore()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]
      let imageDataUrl = await readFile(file)
      setImageSrc(imageDataUrl)
      setShowCropModal(true)
      e.target.value = null // reset input
    }
  }

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }

  const handleCropSave = async () => {
    try {
      const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels)
      setForm({ ...form, photo: croppedImage })
      setShowCropModal(false)
      setImageSrc(null)
    } catch (e) {
      toast.error('Failed to crop image')
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password || !form.specialization || !form.licenseNo) {
      toast.error('Please fill all required fields'); return
    }
    const result = register({
      name: form.name,
      email: form.email,
      password: form.password,
      role: 'doctor',
      specialization: form.specialization,
      licenseNo: form.licenseNo,
      phone: form.phone,
      title: form.specialization,
      photo: form.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name)}&background=d1fae5&color=065f46&size=150`,
      experience: form.experience || 'New Member',
      tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [form.specialization],
      about: form.about || `Hi, I am ${form.name}. I look forward to helping you here on Bloodwing.`,
      credentials: form.credentials ? form.credentials.split(',').map(c => c.trim()) : [form.licenseNo],
      price: form.price || 'Free initial consult',
      rating: 5.0,
      reviews: 0,
      availability: 'Available Today',
      nextSlot: null,
    })
    if (result.error) {
      toast.error(result.error)
      return
    }
    toast.success('Welcome, Doctor! 🩺')
    navigate('/dashboard')
  }

  return (
    <div className="auth-light-page">
      <div className="auth-sticker a-st-1">🩺</div>
      <div className="auth-sticker a-st-2">💊</div>
      <div className="auth-sticker a-st-3">🌿</div>
      <div className="auth-sticker a-st-4">💚</div>
      <div className="auth-sticker a-st-5">⚕️</div>
      <div className="auth-sticker a-st-6">🏥</div>

      <div className="auth-light-container">
        <button onClick={() => navigate('/doctor-onboarding')} className="auth-light-back">
          <ChevronLeft size={18} /> Back
        </button>

        <motion.div
          className="auth-light-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="auth-light-header">
            <div className="auth-light-badge" style={{ background: '#d1fae5' }}>👨‍⚕️</div>
            <h1 className="auth-light-title">Doctor Registration</h1>
            <p className="auth-light-sub">Join our network of verified professionals 🩺</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-light-form">
            <div className="al-field">
              <label>Full Name <span className="al-req">*</span></label>
              <div className="al-input-wrap">
                <User size={16} />
                <input name="name" value={form.name} onChange={handleChange} placeholder="Dr. Rajesh Kumar" required />
              </div>
            </div>

            <div className="al-field-row">
              <div className="al-field">
                <label>Specialization <span className="al-req">*</span></label>
                <div className="al-input-wrap">
                  <Stethoscope size={16} />
                  <select name="specialization" value={form.specialization} onChange={handleChange} required>
                    <option value="">Select</option>
                    <option>Psychiatrist</option>
                    <option>Psychologist</option>
                    <option>Clinical Therapist</option>
                    <option>Counselor</option>
                    <option>Neuropsychiatrist</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div className="al-field">
                <label>License No. <span className="al-req">*</span></label>
                <div className="al-input-wrap">
                  <Award size={16} />
                  <input name="licenseNo" value={form.licenseNo} onChange={handleChange} placeholder="MCI-XXXXX" required />
                </div>
              </div>
            </div>

            <div className="al-field-row">
              <div className="al-field">
                <label>Years of Exp</label>
                <div className="al-input-wrap">
                  <Clock size={16} />
                  <input name="experience" value={form.experience} onChange={handleChange} placeholder="e.g. 5+ years" />
                </div>
              </div>
              <div className="al-field">
                <label>Price</label>
                <div className="al-input-wrap">
                  <DollarSign size={16} />
                  <input name="price" value={form.price} onChange={handleChange} placeholder="e.g. ₹1000 / session" />
                </div>
              </div>
            </div>

            <div className="al-field">
              <label>Expertise Tags (comma separated)</label>
              <div className="al-input-wrap">
                <Tag size={16} />
                <input name="tags" value={form.tags} onChange={handleChange} placeholder="e.g. Anxiety, Stress, Depression" />
              </div>
            </div>

            <div className="al-field">
              <label>Degrees / Credentials (comma separated)</label>
              <div className="al-input-wrap">
                <Award size={16} />
                <input name="credentials" value={form.credentials} onChange={handleChange} placeholder="e.g. MD Psychiatry, PhD" />
              </div>
            </div>

            <div className="al-field">
              <label>About You</label>
              <div className="al-input-wrap" style={{ alignItems: 'flex-start' }}>
                <FileText size={16} className="mt-3" />
                <textarea name="about" value={form.about} onChange={handleChange} placeholder="Write a short bio..." rows={3} style={{ border: 'none', width: '100%', outline: 'none', background: 'transparent', padding: '12px 0 12px 14px', resize: 'vertical' }} />
              </div>
            </div>

            <div className="al-field">
              <label>Profile Photo</label>
              <div className="flex items-center gap-4 mt-1">
                {form.photo ? (
                  <img src={form.photo} alt="Profile preview" className="w-16 h-16 rounded-full object-cover border border-emerald-200 shadow-sm" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-200">
                    <User size={24} />
                  </div>
                )}
                <label className="cursor-pointer bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-gray-50 flex items-center gap-2">
                  <Upload size={16} className="text-gray-400" />
                  Choose Image
                  <input type="file" accept="image/*" className="hidden" onChange={onFileChange} />
                </label>
              </div>
            </div>

            <div className="al-field">
              <label>Phone</label>
              <div className="al-input-wrap">
                <Phone size={16} />
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98XXXXXXXX" />
              </div>
            </div>

            <div className="al-field">
              <label>Email <span className="al-req">*</span></label>
              <div className="al-input-wrap">
                <Mail size={16} />
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="doctor@hospital.com" required />
              </div>
            </div>

            <div className="al-field">
              <label>Password <span className="al-req">*</span></label>
              <div className="al-input-wrap">
                <Lock size={16} />
                <input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} placeholder="Min 8 characters" required />
                <button type="button" className="al-eye" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="al-submit" style={{ background: 'linear-gradient(135deg, #0d9488, #10b981)' }}>
              Get Verified ✅
            </button>
          </form>

          <p className="al-switch">
            Already registered? <Link to="/signin">Sign In</Link>
          </p>
          <Link to="/home" className="al-home-link">Back to Home</Link>
        </motion.div>
      </div>

      {showCropModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden flex flex-col shadow-2xl">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-800">Crop Profile Picture</h3>
              <button onClick={() => setShowCropModal(false)} className="text-gray-400 hover:text-gray-800">Cancel</button>
            </div>
            <div className="relative w-full h-80 bg-gray-900">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>
            <div className="p-4 bg-white flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-gray-400">Zoom</span>
                <input type="range" min={1} max={3} step={0.1} value={zoom} onChange={(e) => setZoom(e.target.value)} className="w-full accent-emerald-500" />
              </div>
              <button onClick={handleCropSave} className="bg-emerald-500 text-white font-bold rounded-xl py-3 flex items-center justify-center gap-2 hover:bg-emerald-600 transition-colors">
                <Check size={18} /> Apply Crop
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function readFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.addEventListener('load', () => resolve(reader.result), false)
    reader.readAsDataURL(file)
  })
}

function createImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image))
    image.addEventListener('error', (error) => reject(error))
    image.setAttribute('crossOrigin', 'anonymous')
    image.src = url
  })
}

async function getCroppedImg(imageSrc, pixelCrop) {
  const image = await createImage(imageSrc)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  if (!ctx) return null

  // Create a smaller optimized canvas to avoid huge base64 strings
  const size = Math.min(image.width, image.height, 400)
  canvas.width = size
  canvas.height = size

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    size,
    size
  )

  return canvas.toDataURL('image/jpeg', 0.8)
}
