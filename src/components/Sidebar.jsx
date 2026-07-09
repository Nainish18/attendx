import { useState } from 'react'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase'
import { useNavigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  LayoutDashboard, CalendarCheck, BookOpen, Clock,
  BarChart3, Calendar, Settings, ChevronDown,
  Plus, Trash2, Sun, Moon, Menu, X ,Wand2
} from 'lucide-react'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: CalendarCheck, label: 'Attendance', path: '/attendance' },
  { icon: BookOpen, label: 'Subjects', path: '/subjects' },
  { icon: Clock, label: 'Timetable', path: '/timetable' },
  { icon: BarChart3, label: 'Analytics', path: '/analytics' },
  { icon: Calendar, label: 'Calendar', path: '/calendar' },
  { icon: Settings, label: 'Settings', path: '/settings' },
  { icon: Wand2, label: 'AI Import', path: '/timetable-import' },
]

export default function Sidebar({ user }) {
  const { state, dispatch, activeSemester } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [semesterOpen, setSemesterOpen] = useState(false)
  const [addingSemester, setAddingSemester] = useState(false)
  const [newSemName, setNewSemName] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggleTheme = () => {
    dispatch({ type: 'SET_THEME', payload: state.theme === 'dark' ? 'light' : 'dark' })
  }

  const addSemester = () => {
    if (!newSemName.trim()) return
    const sem = {
      id: Date.now().toString(),
      name: newSemName.trim(),
      subjects: [],
      timetable: {},
      attendance: {},
      holidays: {},
      extraClasses: [],
      createdAt: new Date().toISOString(),
    }
    dispatch({ type: 'ADD_SEMESTER', payload: sem })
    setNewSemName('')
    setAddingSemester(false)
  }

  const deleteSemester = (e, id) => {
    e.stopPropagation()
    if (window.confirm('Delete this semester? All data will be lost.')) {
      dispatch({ type: 'DELETE_SEMESTER', payload: id })
    }
  }

  const SidebarContent = () => (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      padding: '20px 12px', gap: '4px'
    }}>
      {/* Logo */}
      <div style={{ padding: '8px 12px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <h1 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--accent-primary)' }}>AttendX</h1>
          <button onClick={toggleTheme} style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', padding: '6px', color: 'var(--text-secondary)',
            display: 'flex', alignItems: 'center'
          }}>
            {state.theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)' }}>
            <img src={user.photoURL} alt="" style={{ width: '28px', height: '28px', borderRadius: '50%' }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: '12px', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.displayName}</p>
              <p style={{ fontSize: '10px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</p>
            </div>
          </div>
        )}
      </div>

      {/* Semester Selector */}
      <div style={{ marginBottom: '16px', padding: '0 4px' }}>
        <p style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px', padding: '0 8px' }}>Semester</p>
        <button onClick={() => setSemesterOpen(!semesterOpen)} style={{
          width: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)', padding: '10px 12px', color: 'var(--text-primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px'
        }}>
          <span>{activeSemester ? activeSemester.name : 'No Semester'}</span>
          <ChevronDown size={14} style={{ transform: semesterOpen ? 'rotate(180deg)' : 'none', transition: 'var(--transition)' }} />
        </button>

        {semesterOpen && (
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', marginTop: '4px', overflow: 'hidden'
          }}>
            {state.semesters.map(sem => (
              <div key={sem.id} onClick={() => { dispatch({ type: 'SET_ACTIVE_SEMESTER', payload: sem.id }); setSemesterOpen(false) }}
                style={{
                  padding: '10px 12px', fontSize: '13px', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: sem.id === state.activeSemesterId ? 'var(--bg-card-hover)' : 'transparent',
                  color: sem.id === state.activeSemesterId ? 'var(--accent-primary)' : 'var(--text-primary)',
                  transition: 'var(--transition)'
                }}>
                <span>{sem.name}</span>
                <button onClick={(e) => deleteSemester(e, sem.id)} style={{
                  background: 'none', color: 'var(--accent-red)', padding: '2px', borderRadius: '4px'
                }}>
                  <Trash2 size={12} />
                </button>
              </div>
            ))}

            {addingSemester ? (
              <div style={{ padding: '8px' }}>
                <input value={newSemName} onChange={e => setNewSemName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addSemester()}
                  placeholder="Semester name..." autoFocus
                  style={{
                    width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)', padding: '8px', color: 'var(--text-primary)',
                    fontSize: '13px', marginBottom: '6px'
                  }} />
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={addSemester} style={{
                    flex: 1, background: 'var(--accent-primary)', color: 'white',
                    borderRadius: 'var(--radius-sm)', padding: '6px', fontSize: '12px'
                  }}>Add</button>
                  <button onClick={() => setAddingSemester(false)} style={{
                    flex: 1, background: 'var(--bg-secondary)', color: 'var(--text-secondary)',
                    borderRadius: 'var(--radius-sm)', padding: '6px', fontSize: '12px',
                    border: '1px solid var(--border)'
                  }}>Cancel</button>
                </div>
              </div>
            ) : (
              <button onClick={() => setAddingSemester(true)} style={{
                width: '100%', padding: '10px 12px', fontSize: '13px', color: 'var(--accent-primary)',
                background: 'none', display: 'flex', alignItems: 'center', gap: '6px',
                borderTop: '1px solid var(--border)'
              }}>
                <Plus size={14} /> Add Semester
              </button>
            )}
          </div>
        )}
      </div>

      {/* Nav Items */}
      <p style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', padding: '0 12px', marginBottom: '4px' }}>Menu</p>
      {navItems.map(({ icon: Icon, label, path }) => {
        const active = location.pathname === path
        return (
          <button key={path} onClick={() => { navigate(path); setMobileOpen(false) }} style={{
            display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px',
            borderRadius: 'var(--radius-sm)', fontSize: '14px', width: '100%', textAlign: 'left',
            background: active ? 'var(--accent-primary)' : 'transparent',
            color: active ? 'white' : 'var(--text-secondary)',
            transition: 'var(--transition)', fontWeight: active ? '500' : '400'
          }}>
            <Icon size={18} />
            {label}
          </button>
        )
      })}
      {/* yaha logout button hai */}
      <button onClick={() => signOut(auth)} style={{
        display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px',
        borderRadius: 'var(--radius-sm)', fontSize: '14px', width: '100%', textAlign: 'left',
        background: 'transparent', color: 'var(--accent-red)', marginTop: 'auto',
        transition: 'var(--transition)'
      }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Logout
      </button>

    </div>
  )

  return (
    <>
      {/* Mobile Toggle */}
      <button onClick={() => setMobileOpen(!mobileOpen)} style={{
        display: 'none', position: 'fixed', top: '16px', left: '16px', zIndex: 1000,
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)', padding: '8px', color: 'var(--text-primary)'
      }} className="mobile-menu-btn">
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Desktop Sidebar */}
      <aside style={{
        width: '220px', minHeight: '100vh', background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)', position: 'sticky', top: 0,
        height: '100vh', overflowY: 'auto', flexShrink: 0
      }} className="desktop-sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 999, display: 'flex'
        }}>
          <div style={{
            width: '220px', background: 'var(--bg-secondary)',
            borderRight: '1px solid var(--border)', height: '100%', overflowY: 'auto'
          }}>
            <SidebarContent />
          </div>
          <div onClick={() => setMobileOpen(false)} style={{ flex: 1, background: 'rgba(0,0,0,0.5)' }} />
        </div>
      )}

      <style>{`
        .app-layout { display: flex; min-height: 100vh; }
        .main-content { flex: 1; overflow-x: hidden; }
        @media (max-width: 768px) {
          .desktop-sidebar { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
          .main-content { padding-top: 60px; }
        }
      `}</style>
    </>
  )
}