import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import PatientDashboard from './PatientDashboard'
import DoctorDashboard from './DoctorDashboard'
import AdminDashboard from './AdminDashboard'

export default function RoleDashboard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()

  if (!user) {
    navigate('/home')
    return null
  }

  switch (user.role) {
    case 'doctor':
      return <DoctorDashboard />
    case 'admin':
      return <AdminDashboard />
    case 'patient':
    default:
      return <PatientDashboard />
  }
}

/* Export the nav items getter for Navbar */
export function getRoleNavItems(role) {
  const configs = {
    patient: [
      { path: '/articles', label: 'Articles' },
      { path: '/mood', label: 'Mood' },
      { path: '/peer-match', label: 'Peers' },
      { path: '/groups', label: 'Groups' },
      { path: '/doctors', label: 'Doctors' },
    ],
    doctor: [
      { path: '/contribute', label: 'Write' },
      { path: '/articles', label: 'Articles' },
      { path: '/verify-doctor', label: 'Verify' },
      { path: '/groups', label: 'Groups' },
    ],
    admin: [
      { path: '/articles', label: 'Resources' },
      { path: '/mood', label: 'Monitor' },
      { path: '/groups', label: 'Groups' },
    ],
  }
  return configs[role] || configs.patient
}
