import { createContext, useContext, useReducer, useEffect, useState } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'

const AppContext = createContext()

const initialState = {
  theme: 'dark',
  semesters: [],
  activeSemesterId: null,
  attendanceBarrier: 75,
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_THEME': return { ...state, theme: action.payload }
    case 'SET_BARRIER': return { ...state, attendanceBarrier: action.payload }
    case 'SET_ACTIVE_SEMESTER': return { ...state, activeSemesterId: action.payload }
    case 'ADD_SEMESTER':
      return { ...state, semesters: [...state.semesters, action.payload], activeSemesterId: action.payload.id }
    case 'DELETE_SEMESTER':
      return {
        ...state,
        semesters: state.semesters.filter(s => s.id !== action.payload),
        activeSemesterId: state.activeSemesterId === action.payload
          ? (state.semesters.find(s => s.id !== action.payload)?.id || null)
          : state.activeSemesterId
      }
    case 'ADD_SUBJECT': {
      const updated = state.semesters.map(sem =>
        sem.id === action.payload.semesterId
          ? { ...sem, subjects: [...(sem.subjects || []), action.payload.subject] }
          : sem
      )
      return { ...state, semesters: updated }
    }
    case 'EDIT_SUBJECT': {
      const updated = state.semesters.map(sem =>
        sem.id === action.payload.semesterId
          ? { ...sem, subjects: sem.subjects.map(sub => sub.id === action.payload.subject.id ? action.payload.subject : sub) }
          : sem
      )
      return { ...state, semesters: updated }
    }
    case 'DELETE_SUBJECT': {
      const updated = state.semesters.map(sem =>
        sem.id === action.payload.semesterId
          ? { ...sem, subjects: sem.subjects.filter(sub => sub.id !== action.payload.subjectId) }
          : sem
      )
      return { ...state, semesters: updated }
    }
    case 'SET_TIMETABLE': {
      const updated = state.semesters.map(sem =>
        sem.id === action.payload.semesterId
          ? { ...sem, timetable: action.payload.timetable }
          : sem
      )
      return { ...state, semesters: updated }
    }
    case 'UPDATE_CLASS_WEIGHT': {
      const { semesterId, day, classId, weight } = action.payload
      const updated = state.semesters.map(sem => {
        if (sem.id !== semesterId) return sem
        const timetable = { ...sem.timetable }
        timetable[day] = (timetable[day] || []).map(cls =>
          cls.id === classId ? { ...cls, weight } : cls
        )
        return { ...sem, timetable }
      })
      return { ...state, semesters: updated }
    }
    case 'MARK_ATTENDANCE': {
      const { semesterId, date, classId, status, reason } = action.payload
      const updated = state.semesters.map(sem => {
        if (sem.id !== semesterId) return sem
        const attendance = { ...(sem.attendance || {}) }
        if (!attendance[date]) attendance[date] = {}
        attendance[date][classId] = { status, reason: reason || '' }
        return { ...sem, attendance }
      })
      return { ...state, semesters: updated }
    }
    case 'MARK_HOLIDAY': {
      const { semesterId, date, isHoliday, reason } = action.payload
      const updated = state.semesters.map(sem => {
        if (sem.id !== semesterId) return sem
        const holidays = { ...(sem.holidays || {}) }
        if (isHoliday) holidays[date] = reason || 'Holiday'
        else delete holidays[date]
        return { ...sem, holidays }
      })
      return { ...state, semesters: updated }
    }
    case 'ADD_EXTRA_CLASS': {
      const updated = state.semesters.map(sem =>
        sem.id === action.payload.semesterId
          ? { ...sem, extraClasses: [...(sem.extraClasses || []), action.payload.extraClass] }
          : sem
      )
      return { ...state, semesters: updated }
    }
    case 'LOAD_STATE': return action.payload
    default: return state
  }
}

export function AppProvider({ children, user }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [syncing, setSyncing] = useState(false)

  // Load from Firestore on mount
  useEffect(() => {
    if (!user) return
    const load = async () => {
      try {
        const ref = doc(db, 'users', user.uid)
        const snap = await getDoc(ref)
        if (snap.exists()) {
          dispatch({ type: 'LOAD_STATE', payload: snap.data() })
        }
      } catch (e) {
        console.error('Failed to load from Firestore', e)
        // Fallback to localStorage
        const saved = localStorage.getItem('attendance-tracker-data')
        if (saved) dispatch({ type: 'LOAD_STATE', payload: JSON.parse(saved) })
      }
    }
    load()
  }, [user])

  // Save to Firestore + localStorage on state change
  useEffect(() => {
    if (!user) return
    document.documentElement.setAttribute('data-theme', state.theme)
    localStorage.setItem('attendance-tracker-data', JSON.stringify(state))

    const save = async () => {
      try {
        await setDoc(doc(db, 'users', user.uid), state)
      } catch (e) {
        console.error('Failed to save to Firestore', e)
      }
    }

    const timeout = setTimeout(save, 1000)
    return () => clearTimeout(timeout)
  }, [state, user])

  const activeSemester = state.semesters.find(s => s.id === state.activeSemesterId) || null

  const getSubjectAttendance = (subjectId) => {
    if (!activeSemester) return { present: 0, absent: 0, cancelled: 0, total: 0, percentage: 0 }
    const attendance = activeSemester.attendance || {}
    const holidays = activeSemester.holidays || {}
    const timetable = activeSemester.timetable || {}
    const extraClasses = activeSemester.extraClasses || []
    let present = 0, absent = 0, cancelled = 0

    const allClasses = []
    Object.values(timetable).forEach(dayCls => {
      dayCls.forEach(cls => { if (cls.subjectId === subjectId) allClasses.push(cls) })
    })
    extraClasses.forEach(cls => { if (cls.subjectId === subjectId) allClasses.push(cls) })

    Object.entries(attendance).forEach(([date, classes]) => {
      if (holidays[date]) return
      Object.entries(classes).forEach(([classId, record]) => {
        const cls = allClasses.find(c => c.id === classId)
        if (!cls || cls.subjectId !== subjectId) return
        const w = cls.weight || 1
        if (record.status === 'present') present += w
        else if (record.status === 'absent') absent += w
        else if (record.status === 'cancelled') cancelled += w
      })
    })

    const total = present + absent
    const percentage = total === 0 ? 0 : Math.round((present / total) * 100)
    return { present, absent, cancelled, total, percentage }
  }

  const getOverallAttendance = () => {
    if (!activeSemester) return { present: 0, absent: 0, total: 0, percentage: 0 }
    const subjects = activeSemester.subjects || []
    let present = 0, absent = 0
    subjects.forEach(sub => {
      const att = getSubjectAttendance(sub.id)
      present += att.present
      absent += att.absent
    })
    const total = present + absent
    const percentage = total === 0 ? 0 : Math.round((present / total) * 100)
    return { present, absent, total, percentage }
  }

  const getSafeBunks = () => {
    const { present, total } = getOverallAttendance()
    const barrier = state.attendanceBarrier / 100
    return Math.max(0, Math.floor((present - barrier * total) / barrier))
  }

  const getRecoveryClasses = () => {
    const { present, total } = getOverallAttendance()
    const barrier = state.attendanceBarrier / 100
    if (total === 0 || present / total >= barrier) return 0
    let needed = 0
    while (needed <= 200) {
      needed++
      if ((present + needed) / (total + needed) >= barrier) break
    }
    return needed
  }

  const getSubjectSafeBunks = (subjectId) => {
    const { present, total } = getSubjectAttendance(subjectId)
    const barrier = state.attendanceBarrier / 100
    return Math.max(0, Math.floor((present - barrier * total) / barrier))
  }

  const getSubjectRecovery = (subjectId) => {
    const { present, total } = getSubjectAttendance(subjectId)
    const barrier = state.attendanceBarrier / 100
    if (total === 0 || present / total >= barrier) return 0
    let needed = 0
    while (needed <= 200) {
      needed++
      if ((present + needed) / (total + needed) >= barrier) break
    }
    return needed
  }

  return (
    <AppContext.Provider value={{
      state, dispatch, activeSemester,
      getSubjectAttendance, getOverallAttendance,
      getSafeBunks, getRecoveryClasses,
      getSubjectSafeBunks, getSubjectRecovery,
      user,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}