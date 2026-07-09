import { useApp } from '../context/AppContext'
import { BookOpen, AlertCircle, Zap, TrendingUp } from 'lucide-react'

export default function Dashboard() {
  const { state, activeSemester, getOverallAttendance, getSafeBunks, getRecoveryClasses, getSubjectAttendance, getSubjectSafeBunks, getSubjectRecovery } = useApp()
  const overall = getOverallAttendance()
  const safeBunks = getSafeBunks()
  const recovery = getRecoveryClasses()
  const barrier = state.attendanceBarrier

  const getAttendanceColor = (pct) => {
    if (pct >= barrier) return 'var(--accent-green)'
    if (pct >= barrier - 10) return 'var(--accent-yellow)'
    return 'var(--accent-red)'
  }

  const circumference = 2 * Math.PI * 54
  const strokeDash = (overall.percentage / 100) * circumference

  return (
    <div style={{ padding: '32px 28px', maxWidth: '1100px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '700', marginBottom: '4px' }}>Dashboard</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
          {activeSemester ? activeSemester.name : 'No semester selected — create one from the sidebar'}
        </p>
      </div>

      {!activeSemester ? (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '60px', textAlign: 'center' }}>
          <BookOpen size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>No Semester Yet</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Create a semester from the sidebar to get started.</p>
        </div>
      ) : (
        <>
          {/* Top Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>

            {/* Overall Circle */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
              <svg width="120" height="120" style={{ flexShrink: 0 }}>
                <circle cx="60" cy="60" r="54" fill="none" stroke="var(--border)" strokeWidth="8" />
                <circle cx="60" cy="60" r="54" fill="none"
                  stroke={getAttendanceColor(overall.percentage)}
                  strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={`${strokeDash} ${circumference}`}
                  transform="rotate(-90 60 60)"
                  style={{ transition: 'stroke-dasharray 0.6s ease' }}
                />
                <text x="60" y="56" textAnchor="middle" fill="var(--text-primary)" fontSize="20" fontWeight="700">{overall.percentage}%</text>
                <text x="60" y="72" textAnchor="middle" fill="var(--text-muted)" fontSize="10">Overall</text>
              </svg>
              <div>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>Attendance</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '13px' }}><span style={{ color: 'var(--accent-green)' }}>✓</span> {overall.present} Present</span>
                  <span style={{ fontSize: '13px' }}><span style={{ color: 'var(--accent-red)' }}>✗</span> {overall.absent} Absent</span>
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Total: {overall.total}</span>
                </div>
              </div>
            </div>

            {/* Overall Safe Bunks */}
            <div style={{ background: safeBunks > 0 ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${safeBunks > 0 ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`, borderRadius: 'var(--radius-lg)', padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <Zap size={18} color={safeBunks > 0 ? 'var(--accent-green)' : 'var(--accent-red)'} />
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Overall Safe Bunks</p>
              </div>
              <p style={{ fontSize: '36px', fontWeight: '700', color: safeBunks > 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>{safeBunks}</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                {safeBunks > 0 ? `${safeBunks} attendance units safely missable` : 'Cannot miss any more classes!'}
              </p>
            </div>

            {/* Recovery */}
            <div style={{ background: recovery > 0 ? 'rgba(245,158,11,0.08)' : 'rgba(16,185,129,0.08)', border: `1px solid ${recovery > 0 ? 'rgba(245,158,11,0.3)' : 'rgba(16,185,129,0.3)'}`, borderRadius: 'var(--radius-lg)', padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <TrendingUp size={18} color={recovery > 0 ? 'var(--accent-yellow)' : 'var(--accent-green)'} />
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Recovery</p>
              </div>
              <p style={{ fontSize: '36px', fontWeight: '700', color: recovery > 0 ? 'var(--accent-yellow)' : 'var(--accent-green)' }}>{recovery}</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                {recovery > 0 ? `Attend ${recovery} consecutive classes` : 'You are above the barrier!'}
              </p>
            </div>

            {/* Barrier */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <AlertCircle size={18} color="var(--accent-blue)" />
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Required</p>
              </div>
              <p style={{ fontSize: '36px', fontWeight: '700', color: 'var(--accent-blue)' }}>{barrier}%</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>Minimum attendance barrier</p>
            </div>
          </div>

          {/* Subject wise */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px' }}>Subject-wise Attendance</h3>

            {(!activeSemester.subjects || activeSemester.subjects.length === 0) ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', padding: '32px 0' }}>
                No subjects added yet. Go to Subjects page to add subjects.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {activeSemester.subjects.map(sub => {
                  const att = getSubjectAttendance(sub.id)
                  const subSafeBunks = getSubjectSafeBunks(sub.id)
                  const subRecovery = getSubjectRecovery(sub.id)
                  const color = getAttendanceColor(att.percentage)

                  return (
                    <div key={sub.id} style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', padding: '16px' }}>

                      {/* Subject name + percentage */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '15px', fontWeight: '600' }}>{sub.name}</span>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'var(--bg-card)', padding: '2px 8px', borderRadius: '20px' }}>{sub.type}</span>
                        </div>
                        <span style={{ fontSize: '16px', fontWeight: '700', color }}>{att.percentage}%</span>
                      </div>

                      {/* Progress bar */}
                      <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden', marginBottom: '12px' }}>
                        <div style={{ height: '100%', width: `${att.percentage}%`, background: color, borderRadius: '3px', transition: 'width 0.6s ease' }} />
                      </div>

                      {/* Stats row */}
                      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', color: 'var(--accent-green)' }}>✓ {att.present} present</span>
                        <span style={{ fontSize: '12px', color: 'var(--accent-red)' }}>✗ {att.absent} absent</span>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Total: {att.total}</span>

                        {/* Safe bunks / recovery badge */}
                        {subSafeBunks > 0 ? (
                          <span style={{
                            marginLeft: 'auto', fontSize: '12px', fontWeight: '500',
                            color: 'var(--accent-green)', background: 'rgba(16,185,129,0.1)',
                            border: '1px solid rgba(16,185,129,0.25)',
                            padding: '3px 10px', borderRadius: '20px'
                          }}>
                            🟢 Can bunk {subSafeBunks} attendance
                            {subSafeBunks >= 2 && (
                              <span style={{ color: 'var(--text-muted)', fontWeight: '400' }}>
                                {' '}({subSafeBunks} × 1hr or {Math.floor(subSafeBunks / 2)} × 2hr)
                              </span>
                            )}
                          </span>
                        ) : subRecovery > 0 ? (
                          <span style={{
                            marginLeft: 'auto', fontSize: '12px', fontWeight: '500',
                            color: 'var(--accent-red)', background: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(239,68,68,0.25)',
                            padding: '3px 10px', borderRadius: '20px'
                          }}>
                            🔴 Attend {subRecovery} more attendance units
                          </span>
                        ) : (
                          <span style={{
                            marginLeft: 'auto', fontSize: '12px',
                            color: 'var(--accent-yellow)', background: 'rgba(245,158,11,0.1)',
                            border: '1px solid rgba(245,158,11,0.25)',
                            padding: '3px 10px', borderRadius: '20px'
                          }}>
                            ⚠️ At limit — don't miss any
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}