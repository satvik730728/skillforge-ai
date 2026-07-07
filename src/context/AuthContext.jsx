import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import {
  signInEmail,
  signUpEmail,
  signInGoogle,
  signOutUser,
  sendReset as sendResetEmail,
  changePassword as fbChangePassword,
  getCurrentUser,
} from '../services/authService'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../firebase/config'
import api from '../services/api'

const AuthContext = createContext(null)

const mapUser = (u) =>
  u
    ? {
        uid: u.uid,
        email: u.email,
        displayName: u.displayName || (u.email ? u.email.split('@')[0] : 'Learner'),
        photoURL: u.photoURL || null,
        provider: u.providerData?.[0]?.providerId || u.provider || 'firebase',
      }
    : null

// Push the verified Firebase user into our backend so the User collection
// stays in sync with Firebase Auth. Failures are non-fatal — the auth flow
// shouldn't break just because the API is offline.
const syncUserToBackend = async (fbUser) => {
  if (!fbUser) return
  try {
    const token = await fbUser.getIdToken(/* forceRefresh */ false)
    await api.post(
      '/api/users',
      {
        displayName: fbUser.displayName || null,
        photoURL: fbUser.photoURL || null,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    )
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[auth] backend sync failed:', err.message)
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => mapUser(getCurrentUser()))
  const [loading, setLoading] = useState(Boolean(isFirebaseConfigured && auth))

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false)
      return undefined
    }
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setUser(mapUser(fbUser))
      setLoading(false)
      // Fire-and-forget — the dashboard reads from the backend on mount.
      if (fbUser) syncUserToBackend(fbUser)
    })
    return () => unsub()
  }, [])

  const login = useCallback(async (email, password) => {
    const u = await signInEmail(email, password)
    setUser(mapUser(u))
    return u
  }, [])

  const signup = useCallback(async (email, password, displayName) => {
    const u = await signUpEmail(email, password, displayName)
    setUser(mapUser(u))
    return u
  }, [])

  const loginWithGoogle = useCallback(async () => {
    const u = await signInGoogle()
    setUser(mapUser(u))
    return u
  }, [])

  const logout = useCallback(async () => {
    await signOutUser()
    setUser(null)
  }, [])

  const resetPassword = useCallback(async (email) => {
    await sendResetEmail(email)
  }, [])

  const changePassword = useCallback(async (newPassword) => {
    await fbChangePassword(newPassword)
  }, [])

  const updateLocalProfile = useCallback((patch) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...patch }
      try {
        const raw = localStorage.getItem('skillforge:user')
        if (raw) {
          const obj = JSON.parse(raw)
          Object.assign(obj, patch)
          localStorage.setItem('skillforge:user', JSON.stringify(obj))
        }
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    signup,
    loginWithGoogle,
    logout,
    resetPassword,
    changePassword,
    updateLocalProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
