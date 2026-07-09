import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { CheckCircle, XCircle, MinusCircle, Plus, Calendar, Sun } from 'lucide-react'

const ABSENT_REASONS = [
  'Sick', 'Personal Work', 'Family Function', 'Medical Emergency',
  'College Event', 'Competition', 'Placement Preparation',
  'Internship', 'Forgot to Attend', 'Other'
]

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function getDateClasses(activeSemester, dateStr) {
  const date = new Date(dateStr)
  const dayName = DAYS[date.getDay()]
  const timetable = activeSemester?.timetable || {}
  const regular = (timetable[dayName] || []).map(c => ({ ...c, isExtra: false }))
  const extra = (activeSemester?.extraClasses || []).filter(c => c.date === dateStr).map(c => ({ ...c, isExtra: true }))
  return [...regular, ...extra].sort((a, b) => a.startTime.localeCompare(b.startTime))
}

export default function Attendance() {
  const { state, activeSemester, dispatch } = useApp()
  const today = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]
  const [selectedDate, setSelectedDate] = useState(today)
  const [reasonModal, setReasonModal] = useState(null)
  const [customReason, setCustomReason] = useState('')
  const [extraModal, setExtraModal] = useState(false)
  const [extraForm, setExtraForm] = useState({ subjectId: '', startTime: '', endTime: '' })
  const [holidayModal, setHolidayModal] = useState(false)
  const [holidayReason, setHolidayReason] = useState('')

  const classes = activeSemester ? getDateClasses(activeSemester, selectedDate) : []
  const attendance = activeSemester?.attendance?.[selectedDate] || {}
  const holidays = activeSemester?.holidays || {}
  const isHoliday = !!holidays[selectedDate]
  const subjects = activeSemester?.subjects || []

  const markAttendance = (classId, status, reason = '') => {
    if (!activeSemester) return
    dispatch({
      type: 'MARK_ATTENDANCE',
      payload: { semesterId: activeSemester.id, date: selectedDate, classId, status, reason }
    })
  }

  const handleAbsent = (cls) => {
    setReasonModal(cls)
    setCustomReason('')
  }

  const confirmAbsent = (reason) => {
    markAttendance(reasonModal.id, 'absent', reason)
    setReasonModal(null)
  }

  const markHoliday = () => {
    dispatch({
      type: 'MARK_HOLIDAY',
      payload: { semesterId: activeSemester.id, date: selectedDate, isHoliday: true, reason: holidayReason || 'Holiday' }
    })
    setHolidayModal(false)
    setHolidayReason('')
  }

  const removeHoliday = () => {
    dispatch({
      type: 'MARK_HOLIDAY',
      payload: { semesterId: activeSemester.id, date: selectedDate, isHoliday: false }
    })
  }

  const addExtraClass = () => {
    if (!extraForm.subjectId || !extraForm.startTime || !extraForm.endTime) return
    const subject = subjects.find(s => s.id === extraForm.subjectId)
    const extraClass = {
      id: `extra-${Date.now()}`,
      subjectId: extraForm.subjectId,
      subjectName: subject?.name || '',
      type: subject?.type || 'Theory',
      startTime: extraForm.startTime,
      endTime: extraForm.endTime,
      date: selectedDate,
    }
    dispatch({ type: 'ADD_EXTRA_CLASS', payload: { semesterId: activeSemester.id, extraClass } })
    setExtraForm({ subjectId: '', startTime: '', endTime: '' })
    setExtraModal(false)
  }

  const inputStyle = {
    width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', padding: '10px 12px', color: 'var(--text-primary)', fontSize: '14px'
  }

  return (
    <div style={{ padding: '32px 28px', maxWidth: '800px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '700', marginBottom: '4px' }}>Attendance</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{activeSemester?.name || 'No semester selected'}</p>
      </div>

      {!activeSemester ? (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '60px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>Create a semester first from the sidebar.</p>
        </div>
      ) : (
        <>
          {/* Date Picker + Actions */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} style={{ ...inputStyle, width: 'auto' }} />
            <button onClick={() => setSelectedDate(today)} style={{
              padding: '10px 16px', background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', fontSize: '13px', cursor: 'pointer'
            }}>Today</button>
            {!isHoliday ? (
              <button onClick={() => setHolidayModal(true)} style={{
                display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px',
                background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
                borderRadius: 'var(--radius-sm)', color: 'var(--accent-yellow)', fontSize: '13px', cursor: 'pointer'
              }}>
                <Sun size={14} /> Mark Holiday
              </button>
            ) : (
              <button onClick={removeHoliday} style={{
                display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px',
                background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.4)',
                borderRadius: 'var(--radius-sm)', color: 'var(--accent-yellow)', fontSize: '13px', cursor: 'pointer'
              }}>
                <Sun size={14} /> Holiday: {holidays[selectedDate]} (Remove)
              </button>
            )}
            {subjects.length > 0 && (
              <button onClick={() => setExtraModal(true)} style={{
                display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px',
                background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.3)',
                borderRadius: 'var(--radius-sm)', color: 'var(--accent-primary)', fontSize: '13px', cursor: 'pointer'
              }}>
                <Plus size={14} /> Extra Class
              </button>
            )}
          </div>

          {/* Holiday Banner */}
          {isHoliday && (
            <div style={{
              background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
              borderRadius: 'var(--radius-md)', padding: '16px 20px', marginBottom: '20px',
              display: 'flex', alignItems: 'center', gap: '10px'
            }}>
              <Sun size={18} color="var(--accent-yellow)" />
              <div>
                <p style={{ fontWeight: '500', color: 'var(--accent-yellow)' }}>Holiday — {holidays[selectedDate]}</p>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>No attendance counted for this day</p>
              </div>
            </div>
          )}

          {/* Classes */}
          {classes.length === 0 ? (
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '60px', textAlign: 'center' }}>
              <Calendar size={40} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No classes scheduled for this day.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {classes.map(cls => {
                const record = attendance[cls.id]
                const status = record?.status
                return (
                  <div key={cls.id} style={{
                    background: 'var(--bg-card)', border: `1px solid ${
                      status === 'present' ? 'rgba(16,185,129,0.3)' :
                      status === 'absent' ? 'rgba(239,68,68,0.3)' :
                      status === 'cancelled' ? 'rgba(107,107,133,0.3)' : 'var(--border)'
                    }`,
                    borderRadius: 'var(--radius-md)', padding: '18px 20px',
                    opacity: isHoliday ? 0.5 : 1
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <p style={{ fontSize: '15px', fontWeight: '600' }}>{cls.subjectName}</p>
                          {cls.isExtra && <span style={{ fontSize: '10px', background: 'rgba(108,99,255,0.15)', color: 'var(--accent-primary)', padding: '2px 8px', borderRadius: '20px' }}>Extra</span>}
                        </div>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{cls.startTime} – {cls.endTime} · {cls.type}</p>
                        {record?.reason && <p style={{ fontSize: '12px', color: 'var(--accent-yellow)', marginTop: '4px' }}>Reason: {record.reason}</p>}
                      </div>

                      {!isHoliday && (
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => markAttendance(cls.id, 'present')} style={{
                            display: 'flex', alignItems: 'center', gap: '5px', padding: '7px 14px',
                            borderRadius: 'var(--radius-sm)', fontSize: '13px', cursor: 'pointer',
                            background: status === 'present' ? 'var(--accent-green)' : 'rgba(16,185,129,0.08)',
                            color: status === 'present' ? 'white' : 'var(--accent-green)',
                            border: `1px solid ${status === 'present' ? 'var(--accent-green)' : 'rgba(16,185,129,0.3)'}`
                          }}>
                            <CheckCircle size={14} /> Present
                          </button>
                          <button onClick={() => handleAbsent(cls)} style={{
                            display: 'flex', alignItems: 'center', gap: '5px', padding: '7px 14px',
                            borderRadius: 'var(--radius-sm)', fontSize: '13px', cursor: 'pointer',
                            background: status === 'absent' ? 'var(--accent-red)' : 'rgba(239,68,68,0.08)',
                            color: status === 'absent' ? 'white' : 'var(--accent-red)',
                            border: `1px solid ${status === 'absent' ? 'var(--accent-red)' : 'rgba(239,68,68,0.3)'}`
                          }}>
                            <XCircle size={14} /> Absent
                          </button>
                          <button onClick={() => markAttendance(cls.id, 'cancelled')} style={{
                            display: 'flex', alignItems: 'center', gap: '5px', padding: '7px 14px',
                            borderRadius: 'var(--radius-sm)', fontSize: '13px', cursor: 'pointer',
                            background: status === 'cancelled' ? 'var(--bg-card-hover)' : 'transparent',
                            color: 'var(--text-muted)',
                            border: `1px solid ${status === 'cancelled' ? 'var(--border-light)' : 'var(--border)'}`
                          }}>
                            <MinusCircle size={14} /> Cancelled
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* Reason Modal */}
      {reasonModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', padding: '28px', width: '100%', maxWidth: '420px', border: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '6px' }}>Reason for Absence</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>{reasonModal.subjectName}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
              {ABSENT_REASONS.map(r => (
                <button key={r} onClick={() => confirmAbsent(r)} style={{
                  padding: '7px 14px', borderRadius: '20px', fontSize: '13px', cursor: 'pointer',
                  background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)'
                }}>{r}</button>
              ))}
            </div>
            <input value={customReason} onChange={e => setCustomReason(e.target.value)}
              placeholder="Custom reason..." style={{ ...inputStyle, marginBottom: '12px' }} />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setReasonModal(null)} style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)', fontSize: '14px', cursor: 'pointer' }}>Cancel</button>
              {customReason && <button onClick={() => confirmAbsent(customReason)} style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)', background: 'var(--accent-red)', color: 'white', fontSize: '14px', cursor: 'pointer' }}>Confirm</button>}
            </div>
          </div>
        </div>
      )}

      {/* Holiday Modal */}
      {holidayModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', padding: '28px', width: '100%', maxWidth: '380px', border: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Mark as Holiday</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
              {['Festival', 'College Holiday', 'Strike', 'Vacation', 'Emergency'].map(r => (
                <button key={r} onClick={() => setHolidayReason(r)} style={{
                  padding: '6px 12px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer',
                  background: holidayReason === r ? 'var(--accent-yellow)' : 'var(--bg-secondary)',
                  color: holidayReason === r ? 'white' : 'var(--text-secondary)',
                  border: `1px solid ${holidayReason === r ? 'var(--accent-yellow)' : 'var(--border)'}`
                }}>{r}</button>
              ))}
            </div>
            <input value={holidayReason} onChange={e => setHolidayReason(e.target.value)}
              placeholder="Custom reason..." style={{ ...inputStyle, marginBottom: '16px' }} />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setHolidayModal(false)} style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)', fontSize: '14px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={markHoliday} style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)', background: 'var(--accent-yellow)', color: 'white', fontSize: '14px', cursor: 'pointer' }}>Mark Holiday</button>
            </div>
          </div>
        </div>
      )}

      {/* Extra Class Modal */}
      {extraModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', padding: '28px', width: '100%', maxWidth: '400px', border: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px' }}>Add Extra Class</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <select value={extraForm.subjectId} onChange={e => setExtraForm({ ...extraForm, subjectId: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
                <option value="">Select subject...</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <div style={{ display: 'flex', gap: '12px' }}>
                <input type="time" value={extraForm.startTime} onChange={e => setExtraForm({ ...extraForm, startTime: e.target.value })} style={{ ...inputStyle }} />
                <input type="time" value={extraForm.endTime} onChange={e => setExtraForm({ ...extraForm, endTime: e.target.value })} style={{ ...inputStyle }} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button onClick={() => setExtraModal(false)} style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)', fontSize: '14px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={addExtraClass} style={{ flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)', background: 'var(--accent-primary)', color: 'white', fontSize: '14px', cursor: 'pointer' }}>Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}