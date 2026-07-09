import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Upload, Loader, CheckCircle, AlertCircle, Wand2 } from 'lucide-react'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function TimetableImport() {
  const { activeSemester, dispatch } = useApp()
  const [image, setImage] = useState(null)
  const [imageBase64, setImageBase64] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [importing, setImporting] = useState(false)

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImage(URL.createObjectURL(file))
    setResult(null)
    setError('')
    const reader = new FileReader()
    reader.onload = (ev) => {
      const base64 = ev.target.result.split(',')[1]
      setImageBase64(base64)
    }
    reader.readAsDataURL(file)
  }

  const analyzeImage = async () => {
    if (!imageBase64) return
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const prompt = `Analyze this college timetable image and extract the schedule. Return ONLY a valid JSON object with this exact structure:
{
  "subjects": [
    {
      "code": "CS102",
      "name": "DISCRETE STRUCTURE",
      "type": "Theory",
      "faculty": "Col R Sreejeth"
    }
  ],
  "timetable": {
    "Monday": [
      {
        "subjectCode": "CS104",
        "startTime": "08:00",
        "endTime": "10:00",
        "type": "Lab",
        "room": "PB-GF5"
      }
    ],
    "Tuesday": [],
    "Wednesday": [],
    "Thursday": [],
    "Friday": [],
    "Saturday": []
  }
}

Rules:
- Use 24hr time format (08:00, 09:00, 10:00 etc)
- Time slots: 8-9, 9-10, 10-11, 11-12, 12-1, 1-2, 2-3, 3-4, 4-5, 5-6 means 08:00-09:00, 09:00-10:00 etc
- If a class spans multiple slots (like 8-9 and 9-10), merge them into one entry with correct start and end time
- Lab classes usually span 2 hours
- Extract room numbers like PB-GF5, SPS7, FF4 etc
- Subject type: if code ends with Lab or has (L) or (P) it's Lab, (T) is Tutorial, otherwise Theory
- Extract faculty names from the subject table if available
- Return ONLY the JSON, no explanation, no markdown`

        const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AQ.Ab8RN6L-V4lv7T7PUs-7cP-Ijq4GxGfJxM5dcl-OvP-mjAI9ow`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: prompt },
                { inline_data: { mime_type: 'image/jpeg', data: imageBase64 } }
              ]
            }]
          })
        }
      )

      const data = await response.json()
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
      const clean = text.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(clean)
      setResult(parsed)
    } catch (e) {
      setError('Failed to analyze image. Please try again or check your API key.')
      console.error(e)
    }
    setLoading(false)
  }

  const importTimetable = async () => {
    if (!result || !activeSemester) return
    setImporting(true)

    // Add subjects first
    const existingSubjects = activeSemester.subjects || []
    const newSubjects = []

    result.subjects.forEach(sub => {
      const exists = existingSubjects.find(s => s.name.toLowerCase() === sub.name.toLowerCase())
      if (!exists) {
        const newSub = {
          id: `sub-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: sub.name,
          code: sub.code || '',
          faculty: sub.faculty || '',
          type: sub.type || 'Theory',
        }
        newSubjects.push(newSub)
        dispatch({ type: 'ADD_SUBJECT', payload: { semesterId: activeSemester.id, subject: newSub } })
      }
    })

    // Wait a tick for state to update
    await new Promise(r => setTimeout(r, 100))

    // Build timetable
    const allSubjects = [...existingSubjects, ...newSubjects]
    const timetable = {}

    DAYS.forEach(day => {
      const dayClasses = result.timetable[day] || []
      timetable[day] = dayClasses.map(cls => {
        const subject = allSubjects.find(s =>
          s.name.toLowerCase().includes(cls.subjectCode?.toLowerCase()) ||
          s.code?.toLowerCase() === cls.subjectCode?.toLowerCase()
        ) || allSubjects[0]

        return {
          id: `cls-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          subjectId: subject?.id || '',
          subjectName: subject?.name || cls.subjectCode,
          type: cls.type || 'Theory',
          startTime: cls.startTime,
          endTime: cls.endTime,
          room: cls.room || '',
          weight: cls.type === 'Lab' ? 1 : (
            (() => {
              const [sh, sm] = cls.startTime.split(':').map(Number)
              const [eh, em] = cls.endTime.split(':').map(Number)
              const duration = (eh * 60 + em - sh * 60 - sm) / 60
              return duration >= 2 ? 2 : 1
            })()
          ),
        }
      })
    })

    dispatch({ type: 'SET_TIMETABLE', payload: { semesterId: activeSemester.id, timetable } })
    setImporting(false)
    alert('Timetable imported successfully! Go to Timetable page to verify.')
  }

  const inputStyle = {
    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', padding: '10px 12px',
    color: 'var(--text-primary)', fontSize: '14px', width: '100%'
  }

  return (
    <div style={{ padding: '32px 28px', maxWidth: '900px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '700', marginBottom: '4px' }}>AI Timetable Import</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Upload your timetable image — AI will extract the schedule automatically</p>
      </div>

      {!activeSemester ? (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '60px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>Create a semester first.</p>
        </div>
      ) : (
        <>
          {/* Upload Area */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '20px' }}>
            <label style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              border: '2px dashed var(--border-light)', borderRadius: 'var(--radius-md)',
              padding: '40px', cursor: 'pointer', transition: 'var(--transition)',
              background: 'var(--bg-secondary)'
            }}>
              <Upload size={32} style={{ color: 'var(--accent-primary)', marginBottom: '12px' }} />
              <p style={{ fontSize: '15px', fontWeight: '500', marginBottom: '4px' }}>Click to upload timetable image</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>JPG, PNG supported</p>
              <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
            </label>

            {image && (
              <div style={{ marginTop: '16px' }}>
                <img src={image} alt="Timetable" style={{ width: '100%', borderRadius: 'var(--radius-md)', maxHeight: '400px', objectFit: 'contain' }} />
              </div>
            )}

            {image && !loading && (
              <button onClick={analyzeImage} style={{
                width: '100%', marginTop: '16px', padding: '12px',
                background: 'var(--accent-primary)', color: 'white',
                borderRadius: 'var(--radius-md)', fontSize: '15px', fontWeight: '600',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}>
                <Wand2 size={18} /> Analyze with AI
              </button>
            )}

            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginTop: '16px', padding: '16px' }}>
                <Loader size={20} style={{ color: 'var(--accent-primary)', animation: 'spin 1s linear infinite' }} />
                <p style={{ color: 'var(--text-muted)' }}>AI is analyzing your timetable...</p>
              </div>
            )}

            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px', padding: '12px', background: 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius-sm)', color: 'var(--accent-red)' }}>
                <AlertCircle size={16} /> {error}
              </div>
            )}
          </div>

          {/* Result Preview */}
          {result && (
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <CheckCircle size={20} color="var(--accent-green)" />
                <h3 style={{ fontSize: '16px', fontWeight: '600' }}>AI Detection Result — Verify before importing</h3>
              </div>

              {/* Subjects */}
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: 'var(--text-muted)' }}>DETECTED SUBJECTS</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '10px' }}>
                  {result.subjects.map((sub, i) => (
                    <div key={i} style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', padding: '12px' }}>
                      <p style={{ fontSize: '13px', fontWeight: '600', marginBottom: '2px' }}>{sub.name}</p>
                      <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{sub.code} · {sub.type}</p>
                      {sub.faculty && <p style={{ fontSize: '11px', color: 'var(--accent-secondary)', marginTop: '2px' }}>{sub.faculty}</p>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Timetable */}
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: 'var(--text-muted)' }}>DETECTED SCHEDULE</h4>
                {DAYS.map(day => {
                  const classes = result.timetable[day] || []
                  if (classes.length === 0) return null
                  return (
                    <div key={day} style={{ marginBottom: '12px' }}>
                      <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--accent-primary)', marginBottom: '6px' }}>{day}</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {classes.map((cls, i) => (
                          <div key={i} style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <span style={{ fontSize: '13px', fontWeight: '500' }}>{cls.subjectCode}</span>
                              <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '8px' }}>{cls.type}</span>
                              {cls.room && <span style={{ fontSize: '11px', color: 'var(--accent-secondary)', marginLeft: '8px' }}>📍 {cls.room}</span>}
                            </div>
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{cls.startTime} – {cls.endTime}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>

              <button onClick={importTimetable} disabled={importing} style={{
                width: '100%', padding: '12px',
                background: importing ? 'var(--bg-secondary)' : 'var(--accent-green)',
                color: importing ? 'var(--text-muted)' : 'white',
                borderRadius: 'var(--radius-md)', fontSize: '15px', fontWeight: '600',
                cursor: importing ? 'not-allowed' : 'pointer'
              }}>
                {importing ? 'Importing...' : '✅ Import Timetable'}
              </button>
            </div>
          )}
        </>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}