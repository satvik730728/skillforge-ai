// MongoDB-backed data service.
//
// We keep the same exported function names and shapes the rest of the app
// already uses (the old Firestore version of this file had the exact same
// surface). Internally we now call our own Express + MongoDB Atlas backend
// via Axios. Firebase Auth is still the source of truth for *who* the user
// is — the api.js client attaches the ID token to every request.

import api from './api'

// --- local fallback helpers (offline mode) -------------------------------
// When the backend is unreachable, fall back to localStorage so the UI
// doesn't go blank. The local copy is best-effort and never authoritative.

const LOCAL_PREFIX = 'skillforge:store:'

const localGet = (key, fallback) => {
  try {
    const raw = localStorage.getItem(LOCAL_PREFIX + key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
const localSet = (key, value) => {
  try {
    localStorage.setItem(LOCAL_PREFIX + key, JSON.stringify(value))
  } catch {
    /* ignore */
  }
}

// Local-mode equivalent of a Firestore `onSnapshot`. We poll localStorage
// so the same component code path can be used in both online and offline
// modes. The interval is short enough that saves feel "instant" but long
// enough to be cheap.
const subscribeLocal = (key, fallback, onData) => {
  let last = JSON.stringify(localGet(key, fallback))
  onData(localGet(key, fallback))
  const handle = setInterval(() => {
    const current = JSON.stringify(localGet(key, fallback))
    if (current !== last) {
      last = current
      onData(localGet(key, fallback))
    }
  }, 600)
  return () => clearInterval(handle)
}

const safeId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

const tryServer = async (fn) => {
  try {
    return await fn()
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[dataService] server call failed, using local fallback:', err.message)
    return null
  }
}

// --- Profile -------------------------------------------------------------

export const saveUserProfile = async (uid, data) => {
  const ok = await tryServer(() => api.patch('/api/users/me', data))
  if (ok) return
  localSet(`profile:${uid}`, data)
}

export const getUserProfile = async (uid) => {
  const res = await tryServer(() => api.get('/api/users/me'))
  if (res) return res.data
  return localGet(`profile:${uid}`, null)
}

// Subscribe to the profile doc — returns an unsubscribe function. We
// fetch once, then poll every 6s to keep the UI live without WebSockets.
export const subscribeUserProfile = (uid, onData, onError) => {
  let cancelled = false
  let timer = null
  const tick = async () => {
    try {
      const res = await api.get('/api/users/me')
      if (!cancelled) onData(res.data)
    } catch (err) {
      if (!cancelled) {
        if (onError) onError(err)
        onData(localGet(`profile:${uid}`, null))
      }
    } finally {
      if (!cancelled) timer = setTimeout(tick, 6000)
    }
  }
  // Seed with local cache so the dashboard paints immediately.
  onData(localGet(`profile:${uid}`, null))
  tick()
  return () => {
    cancelled = true
    if (timer) clearTimeout(timer)
  }
}

// --- Chats ---------------------------------------------------------------

export const saveChat = async (uid, chat) => {
  const id = chat.id || safeId()
  const payload = { id, title: chat.title, subject: chat.subject, messages: chat.messages }

  const res = await tryServer(() => api.post('/api/chats', payload))
  if (res) return res.data.id || id

  // local fallback
  const all = localGet(`chats:${uid}`, [])
  const idx = all.findIndex((c) => c.id === id)
  const stored = { ...chat, id, uid, updatedAt: Date.now() }
  if (idx >= 0) all[idx] = stored
  else all.unshift(stored)
  localSet(`chats:${uid}`, all)
  return id
}

export const listChats = async (uid) => {
  const res = await tryServer(() => api.get('/api/chats'))
  if (res) return res.data
  return localGet(`chats:${uid}`, [])
}

export const deleteChat = async (uid, chatId) => {
  await tryServer(() => api.delete(`/api/chats/${encodeURIComponent(chatId)}`))
  const all = localGet(`chats:${uid}`, [])
  localSet(`chats:${uid}`, all.filter((c) => c.id !== chatId))
}

// Polling-based realtime subscription. We refetch every 4s and only fire
// `onData` when the payload changes (cheap reference equality).
export const subscribeChats = (uid, onData, onError) => {
  let cancelled = false
  let timer = null
  let last = null
  const tick = async () => {
    try {
      const res = await api.get('/api/chats')
      if (cancelled) return
      const json = JSON.stringify(res.data)
      if (json !== last) {
        last = json
        onData(res.data)
      }
    } catch (err) {
      if (!cancelled) {
        if (onError) onError(err)
        const local = localGet(`chats:${uid}`, [])
        onData(local)
      }
    } finally {
      if (!cancelled) timer = setTimeout(tick, 4000)
    }
  }
  tick()
  return () => {
    cancelled = true
    if (timer) clearTimeout(timer)
  }
}

// --- Roadmaps ------------------------------------------------------------

export const saveRoadmap = async (uid, roadmap) => {
  const id = roadmap.id || safeId()
  const payload = { id, from: roadmap.from, to: roadmap.to, weeks: roadmap.weeks, content: roadmap.content }

  try {
    const res = await api.post('/api/roadmaps', payload)
    if (res.data?.status === 'duplicate') {
      return { status: 'duplicate', id: res.data.id }
    }
    return { status: 'saved', id: res.data.id || id }
  } catch (err) {
    // 409 = duplicate, by design.
    if (err?.response?.status === 409) {
      return { status: 'duplicate', id: err.response.data?.id || id }
    }
    // Otherwise try local fallback.
    // eslint-disable-next-line no-console
    console.warn('[dataService] saveRoadmap failed, using local fallback:', err.message)
    const all = localGet(`roadmaps:${uid}`, [])
    const dup = all.find(
      (r) => r.from === payload.from && r.to === payload.to && r.weeks === payload.weeks
    )
    if (dup) return { status: 'duplicate', id: dup.id }
    all.unshift({ ...roadmap, id, uid, createdAt: Date.now() })
    localSet(`roadmaps:${uid}`, all)
    return { status: 'saved', id }
  }
}

export const listRoadmaps = async (uid) => {
  const res = await tryServer(() => api.get('/api/roadmaps'))
  if (res) return res.data
  return localGet(`roadmaps:${uid}`, [])
}

export const deleteRoadmap = async (uid, roadmapId) => {
  await tryServer(() => api.delete(`/api/roadmaps/${encodeURIComponent(roadmapId)}`))
  const all = localGet(`roadmaps:${uid}`, [])
  localSet(`roadmaps:${uid}`, all.filter((r) => r.id !== roadmapId))
}

export const subscribeRoadmaps = (uid, onData, onError) => {
  let cancelled = false
  let timer = null
  let last = null
  const tick = async () => {
    try {
      const res = await api.get('/api/roadmaps')
      if (cancelled) return
      const json = JSON.stringify(res.data)
      if (json !== last) {
        last = json
        onData(res.data)
      }
    } catch (err) {
      if (!cancelled) {
        if (onError) onError(err)
        onData(localGet(`roadmaps:${uid}`, []))
      }
    } finally {
      if (!cancelled) timer = setTimeout(tick, 4000)
    }
  }
  tick()
  return () => {
    cancelled = true
    if (timer) clearTimeout(timer)
  }
}

// --- Quiz results --------------------------------------------------------

export const saveQuizResult = async (uid, result) => {
  const id = result.id || safeId()
  const payload = {
    id,
    topic: result.topic,
    level: result.level,
    count: result.count,
    score: result.score,
    total: result.total,
  }
  const res = await tryServer(() => api.post('/api/quizzes', payload))
  if (res) return res.data.id || id
  const all = localGet(`quizzes:${uid}`, [])
  all.unshift({ ...result, id, uid, createdAt: Date.now() })
  localSet(`quizzes:${uid}`, all)
  return id
}

export const listQuizResults = async (uid) => {
  const res = await tryServer(() => api.get('/api/quizzes'))
  if (res) return res.data
  return localGet(`quizzes:${uid}`, [])
}

export const subscribeQuizResults = (uid, onData, onError) => {
  let cancelled = false
  let timer = null
  let last = null
  const tick = async () => {
    try {
      const res = await api.get('/api/quizzes')
      if (cancelled) return
      const json = JSON.stringify(res.data)
      if (json !== last) {
        last = json
        onData(res.data)
      }
    } catch (err) {
      if (!cancelled) {
        if (onError) onError(err)
        onData(localGet(`quizzes:${uid}`, []))
      }
    } finally {
      if (!cancelled) timer = setTimeout(tick, 4000)
    }
  }
  tick()
  return () => {
    cancelled = true
    if (timer) clearTimeout(timer)
  }
}

// --- Course progress -----------------------------------------------------

export const setCourseProgress = async (uid, courseId, progress) => {
  // Optimistic — server is the source of truth, the local store is a cache.
  const all = localGet(`progress:${uid}`, {})
  all[courseId] = progress
  localSet(`progress:${uid}`, all)

  await tryServer(() => api.put(`/api/progress/${encodeURIComponent(courseId)}`, { value: progress }))
}

export const getCourseProgress = async (uid) => {
  const res = await tryServer(() => api.get('/api/progress'))
  if (res) return res.data
  return localGet(`progress:${uid}`, {})
}

export const subscribeCourseProgress = (uid, onData, onError) => {
  let cancelled = false
  let timer = null
  let last = null
  const tick = async () => {
    try {
      const res = await api.get('/api/progress')
      if (cancelled) return
      const json = JSON.stringify(res.data)
      if (json !== last) {
        last = json
        onData(res.data)
        localSet(`progress:${uid}`, res.data)
      }
    } catch (err) {
      if (!cancelled) {
        if (onError) onError(err)
        onData(localGet(`progress:${uid}`, {}))
      }
    } finally {
      if (!cancelled) timer = setTimeout(tick, 4000)
    }
  }
  // Seed with local cache so the dashboard paints immediately.
  onData(localGet(`progress:${uid}`, {}))
  tick()
  return () => {
    cancelled = true
    if (timer) clearTimeout(timer)
  }
}

// --- Notes (AI Notes Summarizer history) ---------------------------------

export const saveNote = async (uid, note) => {
  const id = note.id || safeId()
  const payload = {
    id,
    title: note.title || 'Untitled notes',
    notes: note.notes,
    summary: note.summary,
    keyPoints: note.keyPoints || [],
    revisionNotes: note.revisionNotes || [],
  }
  const res = await tryServer(() => api.post('/api/notes', payload))
  if (res) return res.data.id || id
  const all = localGet(`notes:${uid}`, [])
  all.unshift({ ...note, id, uid, createdAt: Date.now() })
  localSet(`notes:${uid}`, all)
  return id
}

export const listNotes = async (uid) => {
  const res = await tryServer(() => api.get('/api/notes'))
  if (res) return res.data
  return localGet(`notes:${uid}`, [])
}

// --- Resume History ------------------------------------------------------

export const saveResume = async (uid, resume) => {
  const id = resume.id || safeId()
  const payload = {
    id,
    title: resume.title || resume.formData?.fullName || 'My Resume',
    formData: resume.formData,
    resume: resume.resume,
  }
  const res = await tryServer(() => api.post('/api/resumes', payload))
  if (res) return res.data.id || id
  const all = localGet(`resumes:${uid}`, [])
  all.unshift({ ...resume, id, uid, createdAt: Date.now() })
  localSet(`resumes:${uid}`, all)
  return id
}

export const listResumes = async (uid) => {
  const res = await tryServer(() => api.get('/api/resumes'))
  if (res) return res.data
  return localGet(`resumes:${uid}`, [])
}
