import { useState } from 'react'
import { signInWithPopup } from 'firebase/auth'
import { auth, googleProvider } from '../firebase'

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleGoogleLogin = async () => {
    setLoading(true)
    setError('')
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      setError('Login failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-primary)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)', padding: '48px 40px',
        width: '100%', maxWidth: '420px', textAlign: 'center'
      }}>
        {/* Logo */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '800', color: 'var(--accent-primary)', marginBottom: '8px' }}>AttendX</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Track. Analyze. Succeed.</p>
        </div>

        {/* Features */}
        <div style={{ marginBottom: '36px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            '📊 Subject-wise attendance tracking',
            '🎯 Safe bunk calculator',
            '📅 Timetable management',
            '☁️ Cloud sync across devices',
          ].map(f => (
            <div key={f} style={{
              background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)',
              padding: '10px 16px', fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'left'
            }}>{f}</div>
          ))}
        </div>

        {/* Google Login Button */}
        <button onClick={handleGoogleLogin} disabled={loading} style={{
          width: '100%', padding: '14px', borderRadius: 'var(--radius-md)',
          background: loading ? 'var(--bg-secondary)' : 'white',
          color: '#1a1a1a', border: '1px solid var(--border)',
          fontSize: '15px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
          transition: 'var(--transition)'
        }}>
          {loading ? (
            <span style={{ color: 'var(--text-muted)' }}>Signing in...</span>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </>
          )}
        </button>

        {error && <p style={{ color: 'var(--accent-red)', fontSize: '13px', marginTop: '12px' }}>{error}</p>}

        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '24px' }}>
          Your data is securely stored in the cloud and synced across all your devices.
        </p>
      </div>
    </div>
  )
}