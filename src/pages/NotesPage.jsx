import { useEffect, useState } from 'react'
import { summarizeNotes } from '../services/groqService'
import { useAuth } from '../context/AuthContext'
import { saveNote, listNotes } from '../services/dataService'
import { useToast } from '../components/Toast'
import { formatRelative, truncate } from '../utils/format'
import Spinner from '../components/Spinner'

const SAMPLE = `The cell is the basic unit of life. All living organisms are made up of cells, which carry out the essential functions of life. There are two main types of cells: prokaryotic and eukaryotic. Prokaryotic cells, like bacteria, do not have a nucleus, while eukaryotic cells, like those in plants and animals, have a nucleus and other membrane-bound organelles. Mitochondria produce energy, the nucleus stores DNA, the endoplasmic reticulum makes proteins, and the Golgi apparatus packages them. Cells divide through mitosis and meiosis. Mitosis is for growth and repair, while meiosis creates gametes for sexual reproduction.`

export default function NotesPage() {
  const { user, isAuthenticated } = useAuth()
  const toast = useToast()
  const [notes, setNotes] = useState(SAMPLE)
  const [output, setOutput] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])

  useEffect(() => {
    if (isAuthenticated && user) {
      listNotes(user.uid).then(setHistory).catch(() => setHistory([]))
    }
  }, [isAuthenticated, user])

  const summarize = async (e) => {
    e?.preventDefault?.()
    if (!notes.trim()) return
    setError('')
    setOutput(null)
    setLoading(true)
    try {
      const data = await summarizeNotes({ notes })
      setOutput(data)
    } catch (err) {
      setError(err.message || 'Failed to summarize.')
    } finally {
      setLoading(false)
    }
  }

  const saveCurrent = async () => {
    if (!isAuthenticated || !user || !output) return
    if (saving) return
    setSaving(true)
    try {
      const title = (notes || '').slice(0, 60) || 'Notes'
      await saveNote(user.uid, { title, notes, summary: output.summary, keyPoints: output.keyPoints, revisionNotes: output.revisionNotes })
      const updated = await listNotes(user.uid)
      setHistory(updated)
      toast.success('Summary saved.')
    } catch (err) {
      toast.error('Save failed. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="section">
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">AI Notes Summarizer</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Paste long notes — get a clean summary, key points, and revision cues.</p>

      <form onSubmit={summarize} className="mt-5 glass-card p-5">
        <textarea
          rows={12}
          className="input-field font-mono text-sm"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Paste your notes here…"
        />
        <div className="mt-3 flex justify-end gap-2">
          {isAuthenticated && output && (
            <button type="button" onClick={saveCurrent} disabled={saving} className="btn-secondary">
              {saving ? <><Spinner size="sm" /> Saving…</> : '💾 Save'}
            </button>
          )}
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? <><Spinner size="sm" /> Summarizing…</> : '✨ Summarize'}
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}
      </form>

      {output && (
        <div className="mt-6 grid md:grid-cols-3 gap-4">
          <div className="glass-card p-5">
            <h3 className="font-display font-semibold text-slate-900 dark:text-white">📝 Summary</h3>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{output.summary}</p>
          </div>
          <div className="glass-card p-5">
            <h3 className="font-display font-semibold text-slate-900 dark:text-white">🔑 Key Points</h3>
            <ul className="mt-2 space-y-1 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5">
              {(output.keyPoints || []).map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>
          <div className="glass-card p-5">
            <h3 className="font-display font-semibold text-slate-900 dark:text-white">🧠 Revision Notes</h3>
            <ul className="mt-2 space-y-1 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5">
              {(output.revisionNotes || []).map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>
        </div>
      )}

      {isAuthenticated && history.length > 0 && (
        <div className="mt-8">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Saved summaries</h2>
          <ul className="mt-3 space-y-2">
            {history.map((h) => (
              <li key={h.id} className="glass-card p-4">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{h.title || 'Untitled notes'}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {formatRelative(h.createdAt)} · {truncate(h.summary || '', 100)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
