import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LogOut, Shield, Users, Stethoscope, Activity, 
  Settings, Database, AlertCircle, BarChart3, 
  MessageSquare, CheckCircle, XCircle
} from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import AIChatbot from '../components/AIChatbot'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
  const { user, users, logout } = useAuthStore()
  const navigate = useNavigate()
  
  // Platform Metrics
  const totalUsers = users.length
  const totalPatients = users.filter(u => u.role === 'patient').length
  const totalDoctors = users.filter(u => u.role === 'doctor').length
  
  const systemMetrics = [
    { label: 'Total Users', value: totalUsers, icon: Users, color: '#6366f1' },
    { label: 'Patients', value: totalPatients, icon: Activity, color: '#10b981' },
    { label: 'Verified Doctors', value: totalDoctors, icon: Stethoscope, color: '#0ea5e9' },
    { label: 'System Health', value: '99.9%', icon: Activity, color: '#f59e0b' },
  ]

  const recentActions = [
    { id: 1, type: 'VERIFICATION', detail: 'Dr. Ananya Sharma verified', time: '2h ago', status: 'success' },
    { id: 2, type: 'SECURITY', detail: 'New admin login detected', time: '5h ago', status: 'warning' },
    { id: 3, type: 'SYSTEM', detail: 'Database backup completed', time: '12h ago', status: 'success' },
    { id: 4, type: 'MODERATION', detail: 'User report resolved', time: '1d ago', status: 'success' },
  ]

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="p-2 bg-amber-500 text-white rounded-lg shadow-lg shadow-amber-200">
                <Shield size={20} />
              </div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Admin Control Center</h1>
            </div>
            <p className="text-slate-500 font-medium">Platform oversight & management system</p>
          </div>
          <button 
            onClick={() => { logout(); toast.success('Admin signed out'); navigate('/home'); }} 
            className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl text-slate-600 font-bold hover:bg-slate-50 transition-all shadow-sm"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {systemMetrics.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 rounded-2xl" style={{ background: `${stat.color}15` }}>
                  <stat.icon size={24} style={{ color: stat.color }} />
                </div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Live</span>
              </div>
              <div className="text-3xl font-black text-slate-900 mb-1">{stat.value}</div>
              <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Controls */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
              <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
                <Settings size={20} className="text-indigo-500" /> Administrative Tools
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'User Management', icon: Users, desc: 'Manage all accounts' },
                  { label: 'Doctor Verification', icon: CheckCircle, desc: 'Review credentials' },
                  { label: 'Platform Analytics', icon: BarChart3, desc: 'View usage data' },
                  { label: 'System Settings', icon: Database, desc: 'Configure core API' },
                ].map((tool, i) => (
                  <button key={i} className="flex items-center gap-4 p-5 rounded-2xl bg-slate-50 border border-transparent hover:border-indigo-200 hover:bg-indigo-50/30 transition-all group text-left">
                    <div className="p-3 bg-white rounded-xl shadow-sm text-indigo-500 group-hover:scale-110 transition-transform">
                      <tool.icon size={20} />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">{tool.label}</div>
                      <div className="text-xs text-slate-500">{tool.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
              <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
                <Activity size={20} className="text-emerald-500" /> User List
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                      <th className="pb-4">Name</th>
                      <th className="pb-4">Email</th>
                      <th className="pb-4">Role</th>
                      <th className="pb-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {users.slice(0, 5).map((u, i) => (
                      <tr key={i} className="group">
                        <td className="py-4 font-bold text-slate-900">{u.name}</td>
                        <td className="py-4 text-slate-500 text-sm">{u.email}</td>
                        <td className="py-4">
                          <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${
                            u.role === 'admin' ? 'bg-amber-100 text-amber-600' :
                            u.role === 'doctor' ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-4">
                          <button className="text-slate-300 hover:text-slate-900 transition-colors uppercase text-[10px] font-bold">Edit</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Activity Sidebar */}
          <div className="space-y-8">
            <section className="bg-slate-900 text-white p-8 rounded-[2rem] shadow-xl shadow-slate-200">
              <h2 className="text-xl font-black mb-6 flex items-center gap-2">
                <BarChart3 size={20} className="text-amber-400" /> Platform Pulse
              </h2>
              <div className="space-y-6">
                <div className="flex justify-between items-end">
                  <span className="text-slate-400 text-sm font-bold uppercase tracking-widest">Server Uptime</span>
                  <span className="text-2xl font-black text-emerald-400">99.9%</span>
                </div>
                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div className="w-[99%] h-full bg-emerald-400" />
                </div>
                
                <div className="flex justify-between items-end">
                  <span className="text-slate-400 text-sm font-bold uppercase tracking-widest">DB Load</span>
                  <span className="text-2xl font-black text-amber-400">12ms</span>
                </div>
                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div className="w-[12%] h-full bg-amber-400" />
                </div>

                <div className="bg-slate-800/50 p-4 rounded-2xl mt-4">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">System Alert</div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <AlertCircle size={14} className="text-emerald-400" />
                    All systems operational
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
              <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
                <MessageSquare size={20} className="text-indigo-500" /> Audit Log
              </h2>
              <div className="space-y-6">
                {recentActions.map((action) => (
                  <div key={action.id} className="flex gap-4">
                    <div className="mt-1 w-2 h-2 rounded-full bg-slate-200 ring-4 ring-slate-50 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-slate-900 leading-none mb-1">{action.detail}</div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{action.time} • {action.type}</div>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-8 py-3 rounded-xl border border-slate-100 text-slate-400 text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-colors">
                View Full Audit
              </button>
            </section>
          </div>
        </div>
      </div>
      <AIChatbot />
    </div>
  )
}
