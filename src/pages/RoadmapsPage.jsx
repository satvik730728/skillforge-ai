import { useEffect, useMemo, useRef, useState } from 'react'
import { generateRoadmap } from '../services/groqService'
import { useAuth } from '../context/AuthContext'
import { saveRoadmap, subscribeRoadmaps } from '../services/dataService'
import Markdown from '../components/Markdown'
import Spinner from '../components/Spinner'
import { useToast } from '../components/Toast'
import { formatRelative, truncate } from '../utils/format'

const SKILLS = ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Python', 'C++', 'DSA', 'AI/ML', 'Web Development']

// Local button-state machine. The button itself drives this; the save
// flow is intentionally synchronous from the user's perspective so
// double-clicks can't slip through (BUG 1 + BUG 7).
const SAVE_STATE = {
  IDLE: 'idle',
  SAVING: 'saving',
  SAVED: 'saved',
}

export default function RoadmapsPage() {
  const { user, isAuthenticated } = useAuth()
  const toast = useToast()

  const [current, setCurrent] = useState('HTML')
  const [target, setTarget] = useState('React')
  const [weeks, setWeeks] = useState(6)
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState([])

  // BUG 1: lock the save button while a save is in flight. The ref is
  // the source of truth for the "is the request currently running"
  // check; the state drives the visual style. We need the ref because
  // setState is async and a fast double-click would otherwise see the
  // same `false` value twice.
  const [saveState, setSaveState] = useState(SAVE_STATE.IDLE)
  const inFlightRef = useRef(false)

  // BUG 5: subscribe to roadmaps with onSnapshot so the sidebar updates
  // the moment Firestore (or the local fallback) reports a change.
  useEffect(() => {
    if (!isAuthenticated || !user) {
      setSaved([])
      return undefined
    }
    const unsub = subscribeRoadmaps(
      user.uid,
      (rows) => setSaved(rows),
      (err) => {
        // eslint-disable-next-line no-console
        console.warn('Roadmaps subscription failed:', err)
      }
    )
    return () => unsub && unsub()
  }, [isAuthenticated, user])

  // The Save button stays in its success state until the user changes
  // the form (different skills / weeks / weeks / new content). At that
  // point the previous save no longer matches the current inputs and we
  // re-arm the button.
  const generatedKey = useMemo(
    () => `${current}__${target}__${weeks}`,
    [current, target, weeks]
  )
  useEffect(() => {
    setSaveState(SAVE_STATE.IDLE)
  }, [generatedKey, result])

  // Has this exact roadmap already been saved? We use the same key the
  // server-side duplicate check uses so the UI agrees with the backend.
  const alreadySaved = useMemo(
    () => saved.some((r) => r.from === current && r.to === target && r.weeks === weeks),
    [saved, current, target, weeks]
  )

  const generate = async (e) => {
    e?.preventDefault?.()
    if (!current || !target) {
      setError('Please select both current and target skills.')
      return
    }
    setError('')
    setResult('')
    setLoading(true)
    try {
      const text = await generateRoadmap({ current, target, weeks })
      setResult(text)
    } catch (err) {
      setError(err.message || 'Failed to generate roadmap.')
    } finally {
      setLoading(false)
    }
  }

  // BUG 1 + BUG 2 + BUG 3 + BUG 7 in one flow:
  //   - the inFlightRef + saveState combo disables the button before
  //     setState even commits, killing double-clicks;
  //   - try/finally re-arms the button on error (so a failure doesn't
  //     leave the user stuck);
  //   - a Firestore duplicate check runs before the write;
  //   - the success state is reflected in the button label;
  //   - the sidebar updates instantly via the onSnapshot subscription
  //     above — no manual refresh needed here.
  const save = async () => {
    if (!isAuthenticated || !user || !result) return
    if (inFlightRef.current) return // belt-and-braces: ignore re-entrant clicks
    if (alreadySaved) {
      toast.info('This roadmap is already saved.')
      return
    }
    inFlightRef.current = true
    setSaveState(SAVE_STATE.SAVING)
    try {
      const outcome = await saveRoadmap(user.uid, { from: current, to: target, weeks, content: result })
      if (outcome.status === 'duplicate') {
        toast.info('This roadmap is already saved.')
        setSaveState(SAVE_STATE.SAVED)
      } else if (outcome.status === 'saved') {
        toast.success('Roadmap saved successfully.')
        setSaveState(SAVE_STATE.SAVED)
      } else {
        toast.error('Save failed. Please try again.')
        setSaveState(SAVE_STATE.IDLE)
      }
    } catch (err) {
      toast.error(err?.message || 'Save failed. Please try again.')
      setSaveState(SAVE_STATE.IDLE)
    } finally {
      inFlightRef.current = false
    }
  }

  const open = (r) => {
    setCurrent(r.from)
    setTarget(r.to)
    setWeeks(r.weeks || 6)
    setResult(r.content)
  }

  const saving = saveState === SAVE_STATE.SAVING
  const buttonDisabled = !result || saving || !isAuthenticated

  return (
    <section className="section">
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div>
          <form onSubmit={generate} className="glass-card p-6">
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">AI Roadmap Generator</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Tell us where you are and where you want to go.</p>
            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Current skill</label>
                <select className="input-field mt-1" value={current} onChange={(e) => setCurrent(e.target.value)}>
                  {SKILLS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Target skill</label>
                <select className="input-field mt-1" value={target} onChange={(e) => setTarget(e.target.value)}>
                  {SKILLS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Weeks</label>
                <input type="number" min={2} max={24} className="input-field mt-1" value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} />
              </div>
              <div className="flex items-end">
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? <><Spinner size="sm" /> Generating…</> : '✨ Generate Roadmap'}
                </button>
              </div>
            </div>
            {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}
          </form>

          {result && (
            <div className="glass-card p-6 mt-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">{current} → {target}</h2>
                {isAuthenticated && (
                  // BUG 7: button label cycles Save → Saving... → Saved
                  <button
                    onClick={save}
                    disabled={buttonDisabled}
                    aria-live="polite"
                    className={
                      'btn-secondary text-sm transition-all duration-200 ' +
                      (saveState === SAVE_STATE.SAVED
                        ? '!bg-emerald-50 dark:!bg-emerald-900/30 !text-emerald-700 dark:!text-emerald-200 !border-emerald-300'
                        : '')
                    }
                  >
                    {saveState === SAVE_STATE.SAVING && <><Spinner size="sm" /> Saving…</>}
                    {saveState === SAVE_STATE.SAVED && '✅ Saved'}
                    {saveState === SAVE_STATE.IDLE && '💾 Save'}
                  </button>
                )}
              </div>
              <div className="mt-4 text-slate-700 dark:text-slate-200">
                <Markdown content={result} />
              </div>
            </div>
          )}
        </div>

        {isAuthenticated && (
          <aside className="glass-card p-4 h-fit lg:sticky lg:top-24">
            <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Saved roadmaps</p>
            {saved.length === 0 ? (
              <p className="text-xs text-slate-400">None yet. Generate and save your first roadmap.</p>
            ) : (
              <ul className="space-y-2">
                {saved.map((r) => (
                  <li key={r.id}>
                    <button onClick={() => open(r)} className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                      <div className="text-sm font-medium text-slate-800 dark:text-slate-100">{r.from} → {r.to}</div>
                      <div className="text-[10px] text-slate-400">{formatRelative(r.createdAt)} · {truncate(r.content, 30)}</div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        )}
      </div>
    </section>
  )
}
