import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Plus, Trash2, Clock } from 'lucide-react'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function Timetable() {
  const { activeSemester, dispatch } = useApp()
  const [selectedDay, setSelectedDay] = useState('Monday')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ subjectId: '', startTime: '', endTime: '' })

  const timetable = activeSemester?.timetable || {}
  const subjects = activeSemester?.subjects || []
  const dayClasses = timetable[selectedDay] || []

  const handleAdd = () => {
    if (!form.subjectId || !form.startTime || !form.endTime) return
    const subject = subjects.find(s => s.id === form.subjectId)
    const newClass = {
      id: Date.now().toString(),
      subjectId: form.subjectId,
      subjectName: subject?.name || '',
      type: subject?.type || 'Theory',
      startTime: form.startTime,
      endTime: form.endTime,
    }
    const updated = { ...timetable, [selectedDay]: [...dayClasses, newClass].sort((a, b) => a.startTime.localeCompare(b.startTime)) }
    dispatch({ type: 'SET_TIMETABLE', payload: { semesterId: activeSemester.id, timetable: updated } })
    setForm({ subjectId: '', startTime: '', endTime: '' })
    setModal(false)
  }

  const handleDelete = (classId) => {
    const updated = { ...timetable, [selectedDay]: dayClasses.filter(c => c.id !== classId) }
    dispatch({ type: 'SET_TIMETABLE', payload: { semesterId: activeSemester.id, timetable: updated } })
  }

  const inputStyle = {
    width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', padding: '10px 12px', color: 'var(--text-primary)', fontSize: '14px'
  }

  return (
    <div style={{ padding: '32px 28px', maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '26px', fontWeight: '700', marginBottom: '4px' }}>Timetable</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{activeSemester?.name || 'No semester selected'}</p>
        </div>
        {activeSemester && subjects.length > 0 && (
          <button onClick={() => setModal(true)} style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px',
            background: 'var(--accent-primary)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '14px'
          }}>
            <Plus size={16} /> Add Class
          </button>
        )}
      </div>

      {!activeSemester ? (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '60px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>Create a semester first.</p>
        </div>
      ) : subjects.length === 0 ? (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '60px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>Add subjects first before creating timetable.</p>
        </div>
      ) : (
        <>
          {/* Day Tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {DAYS.map(day => (
              <button key={day} onClick={() => setSelectedDay(day)} style={{
                padding: '8px 16px', borderRadius: 'var(--radius-sm)', fontSize: '13px',
                background: selectedDay === day ? 'var(--accent-primary)' : 'var(--bg-card)',
                color: selectedDay === day ? 'white' : 'var(--text-secondary)',
                border: `1px solid ${selectedDay === day ? 'var(--accent-primary)' : 'var(--border)'}`,
                cursor: 'pointer', fontWeight: selectedDay === day ? '500' : '400'
              }}>{day}</button>
            ))}
          </div>

          {/* Classes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {dayClasses.length === 0 ? (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '40px', textAlign: 'center' }}>
                <Clock size={32} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No classes on {selectedDay}. Click "Add Class" to add one.</p>
              </div>
            ) : (
              dayClasses.map(cls => (
                <div key={cls.id} style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)', padding: '16px 20px',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ textAlign: 'center', minWidth: '80px' }}>
                      <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--accent-primary)' }}>{cls.startTime}</p>
                      <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>to {cls.endTime}</p>
                    </div>
                    <div style={{ width: '1px', height: '36px', background: 'var(--border)' }} />
                    <div>
                      <p style={{ fontSize: '15px', fontWeight: '500' }}>{cls.subjectName}</p>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'var(--bg-secondary)', padding: '2px 8px', borderRadius: '20px' }}>{cls.type}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginRight: '8px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Count:</span>
                    {[1, 2].map(w => (
                        <button key={w} onClick={() => dispatch({
                        type: 'UPDATE_CLASS_WEIGHT',
                        payload: { semesterId: activeSemester.id, day: selectedDay, classId: cls.id, weight: w }
                        })} style={{
                        width: '28px', height: '28px', borderRadius: 'var(--radius-sm)', fontSize: '13px',
                        fontWeight: '600', cursor: 'pointer',
                        background: (cls.weight || 1) === w ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                        color: (cls.weight || 1) === w ? 'white' : 'var(--text-muted)',
                        border: `1px solid ${(cls.weight || 1) === w ? 'var(--accent-primary)' : 'var(--border)'}`
                        }}>{w}</button>
                    ))}
                    </div>

                    
                  <button onClick={() => handleDelete(cls.id)} style={{
                    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                    borderRadius: 'var(--radius-sm)', padding: '6px', color: 'var(--accent-red)'
                  }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {/* Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', padding: '28px', width: '100%', maxWidth: '400px', border: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px' }}>Add Class — {selectedDay}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Subject</label>
                <select value={form.subjectId} onChange={e => setForm({ ...form, subjectId: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="">Select subject...</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.type})</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Start Time</label>
                  <input type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>End Time</label>
                  <input type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} style={inputStyle} />
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button onClick={() => setModal(false)} style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)', fontSize: '14px' }}>Cancel</button>
              <button onClick={handleAdd} style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)', background: 'var(--accent-primary)', color: 'white', fontSize: '14px', fontWeight: '500' }}>Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}