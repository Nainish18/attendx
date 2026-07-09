import { useState, useEffect } from 'react'
import TimetableImport from './pages/TimetableImport'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Attendance from './pages/Attendance'
import Subjects from './pages/Subjects'
import Timetable from './pages/Timetable'
import Analytics from './pages/Analytics'
import Calendar from './pages/Calendar'
import Settings from './pages/Settings'
import Login from './pages/Login'
import { AppProvider } from './context/AppContext'
import './index.css'

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
    return unsub
  }, [])

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: 'var(--accent-primary)', marginBottom: '12px' }}>AttendX</h1>
        <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
      </div>
    </div>
  )

  if (!user) return <Login />

  return (
    <AppProvider user={user}>
      <Router>
        <div className="app-layout">
          <Sidebar user={user} />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/timetable" element={<Timetable />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/timetable-import" element={<TimetableImport />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AppProvider>
  )
}