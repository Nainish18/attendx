import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyBkzmJflS20TdJcBdjf84XYDHblpMlbonI",
  authDomain: "attendx-54960.firebaseapp.com",
  projectId: "attendx-54960",
  storageBucket: "attendx-54960.firebasestorage.app",
  messagingSenderId: "247079529968",
  appId: "1:247079529968:web:010c25e13965e685f88135",
  measurementId: "G-D5C2WE12EF"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()