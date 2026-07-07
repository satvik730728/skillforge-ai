import { useState } from 'react'
import { reviewCode } from '../services/groqService'
import Markdown from '../components/Markdown'
import Spinner from '../components/Spinner'

const LANGUAGES = ['JavaScript', 'Python', 'TypeScript', 'Java', 'C++', 'Go', 'Rust', 'C#']

const SAMPLE = `function add(a,b){ return a+b }
console.log(add(2,3))`

export default function CodeReviewPage() {
  const [code, setCode] = useState(SAMPLE)
  const [language, setLanguage] = useState('JavaScript')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const review = async (e) => {
    e?.preventDefault?.()
    if (!code.trim()) return
    setError('')
    setOutput('')
    setLoading(true)
    try {
      const text = await reviewCode({ code, language })
      setOutput(text)
    } catch (err) {
      setError(err.message || 'Failed to review code.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="section">
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">AI Code Reviewer</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Paste your code — we’ll find bugs, suggest improvements, explain it, and recommend best practices.</p>

      <form onSubmit={review} className="mt-5 glass-card p-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <label className="label">Language</label>
            <select className="input-field mt-1" value={language} onChange={(e) => setLanguage(e.target.value)}>
              {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
          <button type="submit" disabled={loading} className="btn-primary ml-auto">
            {loading ? <><Spinner size="sm" /> Reviewing…</> : '🛠 Review Code'}
          </button>
        </div>
        <textarea
          rows={14}
          className="input-field mt-4 font-mono text-sm"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your code here…"
        />
        {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}
      </form>

      {output && (
        <div className="mt-6 glass-card p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Review</h2>
          <div className="mt-3 text-slate-700 dark:text-slate-200">
            <Markdown content={output} />
          </div>
        </div>
      )}
    </section>
  )
}
