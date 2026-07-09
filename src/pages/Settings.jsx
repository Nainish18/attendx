import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Save, Download, Upload, Trash2, Sun, Moon } from 'lucide-react'

export default function Settings() {
  const { state, dispatch } = useApp()
  const [barrier, setBarrier] = useState(state.attendanceBarrier)
  const [saved, setSaved] = useState(false)

  const handleSaveBarrier = () => {
    dispatch({ type: 'SET_BARRIER', payload: Number(barrier) })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleExport = () => {
    const data = JSON.stringify(state, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `attendance-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result)
        if (window.confirm('This will replace all current data. Continue?')) {
          dispatch({ type: 'LOAD_STATE', payload: parsed })
        }
      } catch {
        alert('Invalid backup file.')
      }
    }
    reader.readAsText(file)
  }

  const handleClearAll = () => {
    if (window.confirm('Delete ALL data permanently? This cannot be undone.')) {
      localStorage.removeItem('attendance-tracker-data')
      window.location.reload()
    }
  }

  const cardStyle = {
    background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '16px'
  }

  const inputStyle = {
    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', padding: '10px 12px', color: 'var(--text-primary)',
    fontSize: '14px', width: '120px'
  }

  return (
    <div style={{ padding: '32px 28px', maxWidth: '700px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '700', marginBottom: '4px' }}>Settings</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Customize your attendance tracker</p>
      </div>

      {/* Theme */}
      <div style={cardStyle}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>Theme</h3>
        <div style={{ display: 'flex', gap: '10px' }}>
          {['dark', 'light'].map(t => (
            <button key={t} onClick={() => dispatch({ type: 'SET_THEME', payload: t })} style={{
              display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px',
              borderRadius: 'var(--radius-sm)', fontSize: '14px', cursor: 'pointer',
              background: state.theme === t ? 'var(--accent-primary)' : 'var(--bg-secondary)',
              color: state.theme === t ? 'white' : 'var(--text-secondary)',
              border: `1px solid ${state.theme === t ? 'var(--accent-primary)' : 'var(--border)'}`
            }}>
              {t === 'dark' ? <Moon size={15} /> : <Sun size={15} />}
              {t.charAt(0).toUpperCase() + t.slice(1)} Mode
            </button>
          ))}
        </div>
      </div>

      {/* Attendance Barrier */}
      <div style={cardStyle}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '6px' }}>Attendance Barrier</h3>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>Minimum attendance percentage required</p>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {[75, 80, 85, 90].map(val => (
            <button key={val} onClick={() => setBarrier(val)} style={{
              padding: '8px 16px', borderRadius: 'var(--radius-sm)', fontSize: '14px',
              background: barrier === val ? 'var(--accent-primary)' : 'var(--bg-secondary)',
              color: barrier === val ? 'white' : 'var(--text-secondary)',
              border: `1px solid ${barrier === val ? 'var(--accent-primary)' : 'var(--border)'}`,
              cursor: 'pointer'
            }}>{val}%</button>
          ))}
          <input type="number" value={barrier} onChange={e => setBarrier(e.target.value)} min="1" max="100" style={inputStyle} />
          <button onClick={handleSaveBarrier} style={{
            display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 18px',
            background: saved ? 'var(--accent-green)' : 'var(--accent-primary)',
            color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '14px', cursor: 'pointer'
          }}>
            <Save size={14} /> {saved ? 'Saved!' : 'Save'}
          </button>
        </div>
      </div>

      {/* Export / Import */}
      <div style={cardStyle}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '6px' }}>Data Backup</h3>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>Export or import your attendance data</p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button onClick={handleExport} style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px',
            background: 'var(--accent-green)', color: 'white', borderRadius: 'var(--radius-sm)',
            fontSize: '14px', cursor: 'pointer'
          }}>
            <Download size={15} /> Export Backup
          </button>
          <label style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px',
            background: 'var(--accent-blue)', color: 'white', borderRadius: 'var(--radius-sm)',
            fontSize: '14px', cursor: 'pointer'
          }}>
            <Upload size={15} /> Import Backup
            <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      {/* Danger Zone */}
      <div style={{ ...cardStyle, border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.04)' }}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '6px', color: 'var(--accent-red)' }}>Danger Zone</h3>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>Permanently delete all your data</p>
        <button onClick={handleClearAll} style={{
          display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px',
          background: 'var(--accent-red)', color: 'white', borderRadius: 'var(--radius-sm)',
          fontSize: '14px', cursor: 'pointer'
        }}>
          <Trash2 size={15} /> Clear All Data
        </button>
      </div>
    </div>
  )
}