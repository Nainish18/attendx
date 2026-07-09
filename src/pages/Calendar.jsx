import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function Calendar() {
  const { activeSemester, state } = useApp()
  const today = new Date()
  const [current, setCurrent] = useState({ month: today.getMonth(), year: today.getFullYear() })
  const [selected, setSelected] = useState(null)

  const attendance = activeSemester?.attendance || {}
  const holidays = activeSemester?.holidays || {}
  const timetable = activeSemester?.timetable || {}
  const extraClasses = activeSemester?.extraClasses || []

  const getDayInfo = (dateStr) => {
    if (holidays[dateStr]) return { type: 'holiday' }
    const dayAtt = attendance[dateStr]
    if (!dayAtt) return { type: 'none' }
    const records = Object.values(dayAtt)
    const present = records.filter(r => r.status === 'present').length
    const absent = records.filter(r => r.status === 'absent').length
    const cancelled = records.filter(r => r.status === 'cancelled').length
    if (absent > 0 && present === 0) return { type: 'absent', present, absent, cancelled }
    if (present > 0 && absent === 0) return { type: 'present', present, absent, cancelled }
    if (present > 0 && absent > 0) return { type: 'mixed', present, absent, cancelled }
    return { type: 'cancelled', present, absent, cancelled }
  }

  const getDotColor = (type) => {
    if (type === 'present') return 'var(--accent-green)'
    if (type === 'absent') return 'var(--accent-red)'
    if (type === 'mixed') return 'var(--accent-yellow)'
    if (type === 'holiday') return 'var(--accent-blue)'
    if (type === 'cancelled') return 'var(--text-muted)'
    return 'transparent'
  }

  const firstDay = new Date(current.year, current.month, 1).getDay()
  const daysInMonth = new Date(current.year, current.month + 1, 0).getDate()

  const prevMonth = () => setCurrent(c => c.month === 0 ? { month: 11, year: c.year - 1 } : { ...c, month: c.month - 1 })
  const nextMonth = () => setCurrent(c => c.month === 11 ? { month: 0, year: c.year + 1 } : { ...c, month: c.month + 1 })

  const getSelectedDetails = () => {
    if (!selected) return null
    const dateStr = selected
    const dayAtt = attendance[dateStr] || {}
    const dayName = WEEK_DAYS[new Date(dateStr).getDay()]
    const dayClasses = [...(timetable[dayName] || []), ...extraClasses.filter(e => e.date === dateStr)]
    return { dayAtt, dayClasses, isHoliday: !!holidays[dateStr], holidayReason: holidays[dateStr] }
  }

  const details = getSelectedDetails()

  return (
    <div style={{ padding: '32px 28px', maxWidth: '900px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '700', marginBottom: '4px' }}>Calendar</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{activeSemester?.name || 'No semester selected'}</p>
      </div>

      {!activeSemester ? (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '60px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>Create a semester first.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 320px' : '1fr', gap: '20px', alignItems: 'start' }}>
          {/* Calendar */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <button onClick={prevMonth} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '6px', cursor: 'pointer', color: 'var(--text-primary)' }}><ChevronLeft size={16} /></button>
              <h3 style={{ fontSize: '16px', fontWeight: '600' }}>{MONTHS[current.month]} {current.year}</h3>
              <button onClick={nextMonth} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '6px', cursor: 'pointer', color: 'var(--text-primary)' }}><ChevronRight size={16} /></button>
            </div>

            {/* Day Headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '8px' }}>
              {DAYS_SHORT.map(d => <div key={d} style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', padding: '4px' }}>{d}</div>)}
            </div>

            {/* Days */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
              {Array(firstDay).fill(null).map((_, i) => <div key={`empty-${i}`} />)}
              {Array(daysInMonth).fill(null).map((_, i) => {
                const day = i + 1
                const dateStr = `${current.year}-${String(current.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                const info = getDayInfo(dateStr)
                const isToday = dateStr === today.toISOString().split('T')[0]
                const isSelected = dateStr === selected

                return (
                  <button key={day} onClick={() => setSelected(isSelected ? null : dateStr)} style={{
                    aspectRatio: '1', display: 'flex', flexDirection: 'column', alignItems: 'center',
                    justifyContent: 'center', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                    background: isSelected ? 'var(--accent-primary)' : isToday ? 'var(--bg-card-hover)' : 'transparent',
                    border: `1px solid ${isSelected ? 'var(--accent-primary)' : isToday ? 'var(--border-light)' : 'transparent'}`,
                    color: isSelected ? 'white' : 'var(--text-primary)',
                    fontSize: '13px', fontWeight: isToday ? '600' : '400',
                    gap: '2px', transition: 'var(--transition)'
                  }}>
                    {day}
                    {info.type !== 'none' && (
                      <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: isSelected ? 'white' : getDotColor(info.type) }} />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: '16px', marginTop: '20px', flexWrap: 'wrap' }}>
              {[['present', 'Present'], ['absent', 'Absent'], ['mixed', 'Mixed'], ['holiday', 'Holiday'], ['cancelled', 'Cancelled']].map(([type, label]) => (
                <div key={type} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: getDotColor(type) }} />
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Detail Panel */}
          {selected && details && (
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '4px' }}>
                {new Date(selected + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
              </h4>
              {details.isHoliday && (
                <p style={{ fontSize: '12px', color: 'var(--accent-yellow)', marginBottom: '12px' }}>Holiday — {details.holidayReason}</p>
              )}
              {details.dayClasses.length === 0 ? (
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '12px' }}>No classes scheduled</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
                  {details.dayClasses.map(cls => {
                    const record = details.dayAtt[cls.id]
                    const status = record?.status || 'unmarked'
                    const statusColor = status === 'present' ? 'var(--accent-green)' : status === 'absent' ? 'var(--accent-red)' : status === 'cancelled' ? 'var(--text-muted)' : 'var(--border-light)'
                    return (
                      <div key={cls.id} style={{ padding: '10px 12px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', borderLeft: `3px solid ${statusColor}` }}>
                        <p style={{ fontSize: '13px', fontWeight: '500' }}>{cls.subjectName}</p>
                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{cls.startTime}–{cls.endTime}</p>
                        <p style={{ fontSize: '11px', color: statusColor, marginTop: '4px', textTransform: 'capitalize' }}>{status}</p>
                        {record?.reason && <p style={{ fontSize: '11px', color: 'var(--accent-yellow)', marginTop: '2px' }}>{record.reason}</p>}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}