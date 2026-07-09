import { useApp } from '../context/AppContext'
import { TrendingUp, TrendingDown, Award, AlertTriangle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export default function Analytics() {
  const { activeSemester, getSubjectAttendance, getOverallAttendance, state } = useApp()
  const overall = getOverallAttendance()
  const barrier = state.attendanceBarrier
  const subjects = activeSemester?.subjects || []

  const subjectStats = subjects.map(sub => ({
    ...sub,
    ...getSubjectAttendance(sub.id)
  })).sort((a, b) => b.percentage - a.percentage)

  const highest = subjectStats[0]
  const lowest = subjectStats[subjectStats.length - 1]

  const typeStats = ['Theory', 'Tutorial', 'Lab'].map(type => {
    const filtered = subjects.filter(s => s.type === type)
    if (filtered.length === 0) return null
    let present = 0, total = 0
    filtered.forEach(s => {
      const att = getSubjectAttendance(s.id)
      present += att.present
      total += att.total
    })
    return { type, percentage: total === 0 ? 0 : Math.round((present / total) * 100), present, total }
  }).filter(Boolean)

  const chartData = subjectStats.map(s => ({ name: s.name.length > 10 ? s.name.slice(0, 10) + '…' : s.name, attendance: s.percentage }))

  const getColor = (pct) => pct >= barrier ? '#10b981' : pct >= barrier - 10 ? '#f59e0b' : '#ef4444'

  if (!activeSemester) return (
    <div style={{ padding: '32px 28px' }}>
      <h2 style={{ fontSize: '26px', fontWeight: '700', marginBottom: '24px' }}>Analytics</h2>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '60px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Create a semester first.</p>
      </div>
    </div>
  )

  return (
    <div style={{ padding: '32px 28px', maxWidth: '1000px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '700', marginBottom: '4px' }}>Analytics</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{activeSemester.name}</p>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Overall', value: `${overall.percentage}%`, sub: `${overall.present}/${overall.total} classes`, color: getColor(overall.percentage) },
          { label: 'Present', value: overall.present, sub: 'Total classes attended', color: 'var(--accent-green)' },
          { label: 'Absent', value: overall.absent, sub: 'Total classes missed', color: 'var(--accent-red)' },
          { label: 'Subjects', value: subjects.length, sub: 'This semester', color: 'var(--accent-blue)' },
        ].map(card => (
          <div key={card.label} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>{card.label}</p>
            <p style={{ fontSize: '28px', fontWeight: '700', color: card.color, marginBottom: '4px' }}>{card.value}</p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Highest / Lowest */}
      {subjectStats.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Award size={16} color="var(--accent-green)" />
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Highest Attendance</p>
            </div>
            <p style={{ fontSize: '15px', fontWeight: '600', marginBottom: '4px' }}>{highest?.name}</p>
            <p style={{ fontSize: '24px', fontWeight: '700', color: 'var(--accent-green)' }}>{highest?.percentage}%</p>
          </div>
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <AlertTriangle size={16} color="var(--accent-red)" />
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Lowest Attendance</p>
            </div>
            <p style={{ fontSize: '15px', fontWeight: '600', marginBottom: '4px' }}>{lowest?.name}</p>
            <p style={{ fontSize: '24px', fontWeight: '700', color: 'var(--accent-red)' }}>{lowest?.percentage}%</p>
          </div>
        </div>
      )}

      {/* Bar Chart */}
      {chartData.length > 0 && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px' }}>Subject-wise Attendance</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barSize={32}>
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '13px' }}
                formatter={(val) => [`${val}%`, 'Attendance']}
              />
              <Bar dataKey="attendance" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, i) => <Cell key={i} fill={getColor(entry.attendance)} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Type wise */}
      {typeStats.length > 0 && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>Type-wise Breakdown</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {typeStats.map(t => (
              <div key={t.type}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '14px' }}>{t.type}</span>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: getColor(t.percentage) }}>{t.percentage}%</span>
                </div>
                <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px' }}>
                  <div style={{ height: '100%', width: `${t.percentage}%`, background: getColor(t.percentage), borderRadius: '3px', transition: 'width 0.6s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}