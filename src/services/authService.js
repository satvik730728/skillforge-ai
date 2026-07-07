import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  updatePassword,
} from 'firebase/auth'
import { auth, googleProvider, isFirebaseConfigured } from '../firebase/config'

// In offline / unconfigured mode, persist a minimal user in localStorage so the UI works.
const LOCAL_KEY = 'skillforge:user'

const isPlaceholder = (val) => !val || String(val).startsWith('your_')

export const isAuthLive = () => isFirebaseConfigured && auth && !isPlaceholder(import.meta.env.VITE_FIREBASE_API_KEY)

const readLocal = () => {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const writeLocal = (user) => {
  try {
    if (user) localStorage.setItem(LOCAL_KEY, JSON.stringify(user))
    else localStorage.removeItem(LOCAL_KEY)
  } catch {
    /* ignore */
  }
}

const localUser = (email, displayName) => ({
  uid: 'local-' + (email || 'guest'),
  email,
  displayName: displayName || (email ? email.split('@')[0] : 'Learner'),
  photoURL: null,
  provider: 'local',
})

export const signUpEmail = async (email, password, displayName) => {
  if (isAuthLive()) {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    if (displayName) {
      await updateProfile(cred.user, { displayName })
    }
    return mapUser(cred.user)
  }
  // Fallback mode
  const user = localUser(email, displayName)
  writeLocal(user)
  return user
}

export const signInEmail = async (email, password) => {
  if (isAuthLive()) {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    return mapUser(cred.user)
  }
  const user = localUser(email)
  writeLocal(user)
  return user
}

export const signInGoogle = async () => {
  if (isAuthLive()) {
    const cred = await signInWithPopup(auth, googleProvider)
    return mapUser(cred.user)
  }
  const user = localUser('guest@skillforge.ai', 'Guest Learner')
  writeLocal(user)
  return user
}

export const signOutUser = async () => {
  if (isAuthLive()) {
    await signOut(auth)
    return
  }
  writeLocal(null)
}

export const sendReset = async (email) => {
  if (isAuthLive()) {
    await sendPasswordResetEmail(auth, email)
    return
  }
  // In fallback, simply return success.
}

export const changePassword = async (newPassword) => {
  if (!auth?.currentUser) throw new Error('Not signed in.')
  await updatePassword(auth.currentUser, newPassword)
}

export const getCurrentUser = () => readLocal()

const mapUser = (u) => ({
  uid: u.uid,
  email: u.email,
  displayName: u.displayName || (u.email ? u.email.split('@')[0] : 'Learner'),
  photoURL: u.photoURL,
  provider: u.providerData?.[0]?.providerId || 'firebase',
})
