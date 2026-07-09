import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Plus, Edit2, Trash2, BookOpen, FlaskConical, GraduationCap } from 'lucide-react'

const DEFAULT_TYPES = ['Theory', 'Tutorial', 'Lab']

const typeIcons = {
  Theory: BookOpen,
  Tutorial: GraduationCap,
  Lab: FlaskConical,
}

const typeColors = {
  Theory: 'var(--accent-blue)',
  Tutorial: 'var(--accent-primary)',
  Lab: 'var(--accent-green)',
}

function SubjectModal({ subject, onSave, onClose }) {
  const [name, setName] = useState(subject?.name || '')
  const [faculty, setFaculty] = useState(subject?.faculty || '')
  const [code, setCode] = useState(subject?.code || '')
  const [type, setType] = useState(subject?.type || 'Theory')
  const [customType, setCustomType] = useState('')
  const [useCustom, setUseCustom] = useState(false)

  const handleSave = () => {
    if (!name.trim()) return
    onSave({
      id: subject?.id || Date.now().toString(),
      name: name.trim(),
      faculty: faculty.trim(),
      code: code.trim(),
      type: useCustom ? customType.trim() : type,
    })
  }

  const inputStyle = {
    width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', padding: '10px 12px', color: 'var(--text-primary)',
    fontSize: '14px'
  }

  const labelStyle = { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
      <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', padding: '28px', width: '100%', maxWidth: '440px', border: '1px solid var(--border)' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '24px' }}>{subject ? 'Edit Subject' : 'Add Subject'}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Subject Name *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Mathematics" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Faculty Name (optional)</label>
            <input value={faculty} onChange={e => setFaculty(e.target.value)} placeholder="e.g. Dr. Sharma" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Subject Code (optional)</label>
            <input value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. MA101" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Subject Type</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
              {DEFAULT_TYPES.map(t => (
                <button key={t} onClick={() => { setType(t); setUseCustom(false) }} style={{
                  padding: '6px 14px', borderRadius: '20px', fontSize: '13px',
                  background: !useCustom && type === t ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                  color: !useCustom && type === t ? 'white' : 'var(--text-secondary)',
                  border: `1px solid ${!useCustom && type === t ? 'var(--accent-primary)' : 'var(--border)'}`,
                  cursor: 'pointer'
                }}>{t}</button>
              ))}
              <button onClick={() => setUseCustom(true)} style={{
                padding: '6px 14px', borderRadius: '20px', fontSize: '13px',
                background: useCustom ? 'var(--accent-secondary)' : 'var(--bg-secondary)',
                color: useCustom ? 'white' : 'var(--text-secondary)',
                border: `1px solid ${useCustom ? 'var(--accent-secondary)' : 'var(--border)'}`,
                cursor: 'pointer'
              }}>+ Custom</button>
            </div>
            {useCustom && (
              <input value={customType} onChange={e => setCustomType(e.target.value)} placeholder="Enter custom type..." style={inputStyle} />
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
          <button onClick={onClose} style={{
            flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)', fontSize: '14px',
            background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)'
          }}>Cancel</button>
          <button onClick={handleSave} style={{
            flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)', fontSize: '14px',
            background: 'var(--accent-primary)', color: 'white', fontWeight: '500'
          }}>Save</button>
        </div>
      </div>
    </div>
  )
}

export default function Subjects() {
  const { activeSemester, dispatch, state } = useApp()
  const [modal, setModal] = useState(null)

  const subjects = activeSemester?.subjects || []

  const handleSave = (subject) => {
    if (modal === 'add') {
      dispatch({ type: 'ADD_SUBJECT', payload: { semesterId: activeSemester.id, subject } })
    } else {
      dispatch({ type: 'EDIT_SUBJECT', payload: { semesterId: activeSemester.id, subject } })
    }
    setModal(null)
  }

  const handleDelete = (id) => {
    if (window.confirm('Delete this subject?')) {
      dispatch({ type: 'DELETE_SUBJECT', payload: { semesterId: activeSemester.id, subjectId: id } })
    }
  }

  return (
    <div style={{ padding: '32px 28px', maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '26px', fontWeight: '700', marginBottom: '4px' }}>Subjects</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{activeSemester?.name || 'No semester selected'}</p>
        </div>
        {activeSemester && (
          <button onClick={() => setModal('add')} style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px',
            background: 'var(--accent-primary)', color: 'white', borderRadius: 'var(--radius-sm)',
            fontSize: '14px', fontWeight: '500'
          }}>
            <Plus size={16} /> Add Subject
          </button>
        )}
      </div>

      {!activeSemester ? (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '60px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>Create a semester first from the sidebar.</p>
        </div>
      ) : subjects.length === 0 ? (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '60px', textAlign: 'center' }}>
          <BookOpen size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 16px' }} />
          <h3 style={{ marginBottom: '8px' }}>No Subjects Yet</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>Add your first subject to get started.</p>
          <button onClick={() => setModal('add')} style={{
            padding: '10px 20px', background: 'var(--accent-primary)', color: 'white',
            borderRadius: 'var(--radius-sm)', fontSize: '14px'
          }}>Add Subject</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
          {subjects.map(sub => {
            const Icon = typeIcons[sub.type] || BookOpen
            const color = typeColors[sub.type] || 'var(--accent-primary)'
            return (
              <div key={sub.id} style={{
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', padding: '20px',
                transition: 'var(--transition)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                  <div style={{ background: `${color}18`, borderRadius: 'var(--radius-sm)', padding: '8px' }}>
                    <Icon size={20} color={color} />
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => setModal(sub)} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '6px', color: 'var(--text-secondary)' }}>
                      <Edit2 size={13} />
                    </button>
                    <button onClick={() => handleDelete(sub.id)} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-sm)', padding: '6px', color: 'var(--accent-red)' }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <h4 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '4px' }}>{sub.name}</h4>
                {sub.code && <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>{sub.code}</p>}
                {sub.faculty && <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>{sub.faculty}</p>}
                <span style={{ fontSize: '11px', padding: '3px 10px', borderRadius: '20px', background: `${color}18`, color }}>{sub.type}</span>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
                {sub.type === 'Lab' ? 'Weight: 1 per class' : 'Weight: 1hr=1 · 2hr=2'}
                </p>
              </div>
            )
          })}
        </div>
      )}

      {modal && (
        <SubjectModal
          subject={modal === 'add' ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  )
}