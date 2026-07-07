import { useState } from 'react'
import { generateQuiz } from '../services/groqService'
import { useAuth } from '../context/AuthContext'
import { saveQuizResult, listQuizResults } from '../services/dataService'
import { formatRelative } from '../utils/format'
import Spinner from '../components/Spinner'
import { useEffect } from 'react'

const TOPICS = ['JavaScript', 'React', 'Python', 'HTML', 'CSS', 'Node.js', 'C++', 'DSA', 'AI', 'Machine Learning', 'Web Development']
const LEVELS = ['Beginner', 'Intermediate', 'Advanced']
const SIZES = [3, 5, 10]

export default function QuizPage() {
  const { user, isAuthenticated } = useAuth()
  const [topic, setTopic] = useState('JavaScript')
  const [level, setLevel] = useState('Intermediate')
  const [count, setCount] = useState(5)
  const [questions, setQuestions] = useState(null)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])

  useEffect(() => {
    if (isAuthenticated && user) {
      listQuizResults(user.uid).then(setHistory).catch(() => setHistory([]))
    }
  }, [isAuthenticated, user])

  const generate = async (e) => {
    e?.preventDefault?.()
    setError('')
    setQuestions(null)
    setAnswers({})
    setSubmitted(false)
    setLoading(true)
    try {
      const questionsList = await generateQuiz({ topic, level, count })
      setQuestions(questionsList)
    } catch (err) {
      setError(err.message || 'Failed to generate quiz.')
    } finally {
      setLoading(false)
    }
  }

  const choose = (qi, oi) => {
    if (submitted) return
    setAnswers((a) => ({ ...a, [qi]: oi }))
  }

  const score = () => {
    if (!questions) return 0
    return questions.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0)
  }

  const submit = async () => {
    if (!questions) return
    setSubmitted(true)
    if (isAuthenticated && user) {
      const s = score()
      await saveQuizResult(user.uid, { topic, level, count, score: s, total: questions.length })
      const updated = await listQuizResults(user.uid)
      setHistory(updated)
    }
  }

  const reset = () => {
    setQuestions(null)
    setAnswers({})
    setSubmitted(false)
  }

  return (
    <section className="section">
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div>
          <form onSubmit={generate} className="glass-card p-6">
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">AI Quiz Generator</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Topic + difficulty + number of questions = your custom quiz.</p>
            <div className="mt-5 grid sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Topic</label>
                <select className="input-field mt-1" value={topic} onChange={(e) => setTopic(e.target.value)}>
                  {TOPICS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Difficulty</label>
                <select className="input-field mt-1" value={level} onChange={(e) => setLevel(e.target.value)}>
                  {LEVELS.map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="label"># Questions</label>
                <select className="input-field mt-1" value={count} onChange={(e) => setCount(Number(e.target.value))}>
                  {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? <><Spinner size="sm" /> Generating…</> : '✨ Generate Quiz'}
              </button>
              {questions && <button type="button" onClick={reset} className="btn-secondary">Reset</button>}
            </div>
            {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}
          </form>

          {questions && (
            <div className="mt-6 space-y-4">
              {questions.map((q, qi) => (
                <div key={qi} className="glass-card p-5">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Q{qi + 1}. {q.q}</p>
                  <div className="mt-3 space-y-2">
                    {q.options.map((opt, oi) => {
                      const chosen = answers[qi] === oi
                      const correct = submitted && oi === q.answer
                      const wrongChosen = submitted && chosen && oi !== q.answer
                      return (
                        <button
                          key={oi}
                          onClick={() => choose(qi, oi)}
                          disabled={submitted}
                          className={
                            'w-full text-left text-sm px-4 py-2.5 rounded-xl border transition ' +
                            (correct
                              ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-200'
                              : wrongChosen
                                ? 'border-rose-400 bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-200'
                                : chosen
                                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/30'
                                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800')
                          }
                        >
                          {String.fromCharCode(65 + oi)}. {opt}
                        </button>
                      )
                    })}
                  </div>
                  {submitted && q.explanation && (
                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">💡 {q.explanation}</p>
                  )}
                </div>
              ))}

              <div className="glass-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                {submitted ? (
                  <p className="font-semibold text-slate-800 dark:text-slate-100">🎉 You scored {score()} / {questions.length}</p>
                ) : <span />}
                {!submitted ? (
                  <button onClick={submit} disabled={Object.keys(answers).length < questions.length} className="btn-primary">Submit Quiz</button>
                ) : (
                  <button onClick={reset} className="btn-secondary">Take another</button>
                )}
              </div>
            </div>
          )}
        </div>

        {isAuthenticated && (
          <aside className="glass-card p-4 h-fit lg:sticky lg:top-24">
            <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Recent scores</p>
            {history.length === 0 ? (
              <p className="text-xs text-slate-400">No quiz history yet.</p>
            ) : (
              <ul className="space-y-2">
                {history.map((h) => (
                  <li key={h.id} className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <div className="text-sm font-medium text-slate-800 dark:text-slate-100">{h.topic} · {h.level}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Score: <b>{h.score}</b>/{h.total} · {formatRelative(h.createdAt)}</div>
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
