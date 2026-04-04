import { create } from 'zustand'
import { MOCK_DOCTORS } from '../utils/mockDoctors'

const USERS_KEY = 'bloodwing_users'
const SESSION_KEY = 'bloodwing_session'

const getStoredUsers = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
    
    // Inject mock doctors if they haven't been injected yet
    let hasMockDocs = raw.some(u => u.email === 'sharma@bloodwing.com')
    let hasAdmin = raw.some(u => u.email === 'admin@bloodwing.com')
    let updated = [...raw]
    
    // Force sync if the doctors were seeded with wrong emails (first names)
    if (!hasMockDocs && raw.some(u => u.id === 'doc_1')) {
      updated = raw.filter(u => !u.id?.startsWith('doc_'))
    }
    
    if (!hasMockDocs) {
      const mockUsers = MOCK_DOCTORS.map(doc => ({
        ...doc,
        email: `${doc.name.split(' ')[2].toLowerCase()}@bloodwing.com`,
        password: 'password123',
        role: 'doctor',
        createdAt: new Date().toISOString(),
        moodEntries: [],
        articles: [],
        points: 500,
        avatar: '👨‍⚕️',
        color: '#2dd4bf',
        gradient: 'from-teal-600 to-emerald-500',
        dashboardItems: ['Verified Badge', 'Published Articles', 'Patient Insights', 'Consultation Queue']
      }))
      updated = [...updated, ...mockUsers]
    }
    
    if (!hasAdmin) {
      updated.push({
        id: 'admin_1',
        name: 'Platform Admin',
        email: 'admin@bloodwing.com',
        password: 'admin123',
        role: 'admin',
        createdAt: new Date().toISOString(),
        avatar: '🛡️',
        color: '#f59e0b',
        gradient: 'from-amber-500 to-orange-500',
        dashboardItems: ['System Status', 'User Management', 'Moderation Queue', 'Analytics']
      })
    }

    if (!hasMockDocs || !hasAdmin) {
      localStorage.setItem(USERS_KEY, JSON.stringify(updated))
      return updated
    }
    
    return raw
  } catch { return [] }
}

const getSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  } catch { return null }
}

const ROLE_DEFAULTS = {
  patient: {
    avatar: '🧘',
    color: '#60a5fa',
    gradient: 'from-blue-600 to-cyan-500',
    dashboardItems: ['Mood History', 'My Articles', 'Peer Connections', 'Saved Resources'],
  },
  doctor: {
    avatar: '👨‍⚕️',
    color: '#2dd4bf',
    gradient: 'from-teal-600 to-emerald-500',
    dashboardItems: ['Verified Badge', 'Published Articles', 'Patient Insights', 'Consultation Queue'],
  },
  admin: {
    avatar: '🛡️',
    color: '#f59e0b',
    gradient: 'from-amber-500 to-orange-500',
    dashboardItems: ['System Status', 'User Management', 'Moderation Queue', 'Analytics'],
  },
}

export const useAuthStore = create((set, get) => ({
  user: getSession(),
  users: getStoredUsers(),
  authModal: { open: false, mode: 'login', role: 'patient' },

  openAuth: (mode = 'login', role = 'patient') =>
    set({ authModal: { open: true, mode, role } }),

  closeAuth: () =>
    set({ authModal: { open: false, mode: 'login', role: 'patient' } }),

  switchAuthMode: (mode) =>
    set((s) => ({ authModal: { ...s.authModal, mode } })),

  setAuthRole: (role) =>
    set((s) => ({ authModal: { ...s.authModal, role } })),

  register: (data) => {
    const users = getStoredUsers()
    const exists = users.find((u) => u.email === data.email)
    if (exists) return { error: 'Email already registered' }

    const newUser = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      ...data,
      ...ROLE_DEFAULTS[data.role],
      createdAt: new Date().toISOString(),
      moodEntries: [],
      articles: [],
      points: 0,
    }
    const updated = [...users, newUser]
    localStorage.setItem(USERS_KEY, JSON.stringify(updated))
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser))
    set({ user: newUser, users: updated })
    return { success: true }
  },

  login: (email, password) => {
    const users = getStoredUsers()
    const found = users.find((u) => u.email === email && u.password === password)
    if (!found) return { error: 'Invalid email or password' }
    localStorage.setItem(SESSION_KEY, JSON.stringify(found))
    set({ user: found })
    return { success: true }
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY)
    set({ user: null })
  },

  getRoleConfig: (role) => ROLE_DEFAULTS[role] || ROLE_DEFAULTS.patient,
}))
