import { useEffect, useState } from 'react'
import { generateResume } from '../services/groqService'
import { useAuth } from '../context/AuthContext'
import { saveResume, listResumes } from '../services/dataService'
import { useToast } from '../components/Toast'
import { formatRelative, truncate } from '../utils/format'
import Spinner from '../components/Spinner'

const initial = {
  fullName: '',
  title: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  summary: '',
  skills: '',
  experience: '',
  education: '',
  projects: '',
}

const SAMPLE = {
  fullName: 'Ada Lovelace',
  title: 'Full-Stack Software Engineer',
  email: 'ada@skillforge.ai',
  phone: '+1 555 123 4567',
  location: 'London, UK',
  linkedin: 'linkedin.com/in/ada',
  github: 'github.com/ada',
  summary: 'Passionate engineer who loves building delightful products and teaching others.',
  skills: 'JavaScript, React, Node.js, Python, AWS, SQL, Docker',
  experience: 'SkillForge AI · Full-Stack Engineer · 2024–Present\n- Built AI tutor used by 120K+ learners\n- Reduced API latency by 35% by caching embeddings\n\nAcme Co · Software Engineer Intern · 2023\n- Shipped customer dashboard in React',
  education: 'B.Sc. Computer Science · Imperial College London · 2020–2024',
  projects: 'SkillForge AI — open-source learning platform\nChatKit — lightweight React chat UI library',
}

export default function ResumePage() {
  const { user, isAuthenticated } = useAuth()
  const toast = useToast()
  const [data, setData] = useState(SAMPLE)
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])

  useEffect(() => {
    if (isAuthenticated && user) {
      listResumes(user.uid).then(setHistory).catch(() => setHistory([]))
    }
  }, [isAuthenticated, user])

  const update = (k) => (e) => setData((d) => ({ ...d, [k]: e.target.value }))

  const fillSample = () => setData(SAMPLE)

  const generate = async (e) => {
    e?.preventDefault?.()
    setError('')
    setResume(null)
    setLoading(true)
    try {
      const parsed = await generateResume({ data })
      setResume(parsed)
    } catch (err) {
      setError(err.message || 'Failed to build resume.')
    } finally {
      setLoading(false)
    }
  }

  const saveCurrent = async () => {
    if (!isAuthenticated || !user || !resume) return
    if (saving) return
    setSaving(true)
    try {
      await saveResume(user.uid, { formData: data, resume, title: data.fullName || 'My Resume' })
      const updated = await listResumes(user.uid)
      setHistory(updated)
      toast.success('Resume saved.')
    } catch (err) {
      toast.error('Save failed. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const downloadPDF = () => {
    if (!resume) return
    import('jspdf').then(({ jsPDF }) => {
      const doc = new jsPDF({ unit: 'pt', format: 'a4' })
      const pageWidth = doc.internal.pageSize.getWidth()
      const margin = 48
      const maxWidth = pageWidth - margin * 2
      let y = margin

      const write = (text, opts = {}) => {
        const { size = 11, style = 'normal', color = '#0f172a', gap = 4 } = opts
        doc.setFont('helvetica', style)
        doc.setFontSize(size)
        doc.setTextColor(color)
        const lines = doc.splitTextToSize(text, maxWidth)
        lines.forEach((line) => {
          if (y > doc.internal.pageSize.getHeight() - margin) {
            doc.addPage()
            y = margin
          }
          doc.text(line, margin, y)
          y += size + 4
        })
        y += gap
      }

      write(resume.header?.name || data.fullName, { size: 22, style: 'bold' })
      write(resume.header?.title || data.title, { size: 12, style: 'bold', color: '#1f47f5' })
      write(resume.header?.contact || `${data.email} · ${data.phone} · ${data.location}`, { size: 10, color: '#475569', gap: 12 })

      write('SUMMARY', { size: 12, style: 'bold', color: '#1f47f5' })
      write(resume.summary || '', { gap: 12 })

      write('SKILLS', { size: 12, style: 'bold', color: '#1f47f5' })
      write((resume.skills || []).join(' · '), { gap: 12 })

      write('EXPERIENCE', { size: 12, style: 'bold', color: '#1f47f5' })
      ;(resume.experience || []).forEach((exp) => {
        write(`${exp.role} · ${exp.company}`, { style: 'bold' })
        write(exp.period || '', { size: 9, color: '#64748b', gap: 2 })
        ;(exp.bullets || []).forEach((b) => write(`• ${b}`, { gap: 1 }))
        y += 6
      })

      write('EDUCATION', { size: 12, style: 'bold', color: '#1f47f5' })
      ;(resume.education || []).forEach((ed) => {
        write(`${ed.degree} · ${ed.school}`, { style: 'bold' })
        write(ed.period || '', { size: 9, color: '#64748b' })
        if (ed.details) write(ed.details, { gap: 6 })
      })

      write('PROJECTS', { size: 12, style: 'bold', color: '#1f47f5' })
      ;(resume.projects || []).forEach((p) => {
        write(p.name, { style: 'bold' })
        if (p.description) write(p.description)
        if (p.tech) write(p.tech, { size: 9, color: '#64748b', gap: 6 })
      })

      doc.save(`${(resume.header?.name || data.fullName || 'resume').replace(/\s+/g, '_')}.pdf`)
    })
  }

  return (
    <section className="section">
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">AI Resume Builder</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Fill in your details — get a polished resume and download as PDF.</p>

      <div className="mt-5 grid lg:grid-cols-2 gap-5">
        <form onSubmit={generate} className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Your details</p>
            <button type="button" onClick={fillSample} className="text-xs text-brand-600 dark:text-brand-300">Load sample</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Full name</label>
              <input className="input-field mt-1" value={data.fullName} onChange={update('fullName')} />
            </div>
            <div>
              <label className="label">Title</label>
              <input className="input-field mt-1" value={data.title} onChange={update('title')} />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input-field mt-1" value={data.email} onChange={update('email')} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input-field mt-1" value={data.phone} onChange={update('phone')} />
            </div>
            <div>
              <label className="label">Location</label>
              <input className="input-field mt-1" value={data.location} onChange={update('location')} />
            </div>
            <div>
              <label className="label">LinkedIn</label>
              <input className="input-field mt-1" value={data.linkedin} onChange={update('linkedin')} />
            </div>
            <div className="col-span-2">
              <label className="label">GitHub</label>
              <input className="input-field mt-1" value={data.github} onChange={update('github')} />
            </div>
          </div>
          <div>
            <label className="label">Short bio / Summary (optional)</label>
            <textarea rows={3} className="input-field mt-1" value={data.summary} onChange={update('summary')} />
          </div>
          <div>
            <label className="label">Skills (comma separated)</label>
            <input className="input-field mt-1" value={data.skills} onChange={update('skills')} />
          </div>
          <div>
            <label className="label">Experience (role, company, period, bullets — free-form)</label>
            <textarea rows={5} className="input-field mt-1" value={data.experience} onChange={update('experience')} />
          </div>
          <div>
            <label className="label">Education</label>
            <textarea rows={2} className="input-field mt-1" value={data.education} onChange={update('education')} />
          </div>
          <div>
            <label className="label">Projects (optional)</label>
            <textarea rows={3} className="input-field mt-1" value={data.projects} onChange={update('projects')} />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            {isAuthenticated && resume && (
              <button type="button" onClick={saveCurrent} disabled={saving} className="btn-secondary">
                {saving ? <><Spinner size="sm" /> Saving…</> : '💾 Save'}
              </button>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? <><Spinner size="sm" /> Generating…</> : '✨ Generate Resume'}
            </button>
          </div>
          {error && <p className="text-sm text-rose-500">{error}</p>}
        </form>

        <div className="glass-card p-6">
          {!resume ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400">
              <div className="text-5xl">📄</div>
              <p className="mt-3 max-w-xs">Your generated resume will appear here. Click <b>Generate</b> to begin.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Preview</h2>
                <button onClick={downloadPDF} className="btn-primary text-sm">⬇ Download PDF</button>
              </div>
              <div className="mt-4 max-h-[70vh] overflow-y-auto pr-1 text-sm text-slate-700 dark:text-slate-200">
                <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">{resume.header?.name || data.fullName}</h3>
                <p className="font-semibold text-brand-600 dark:text-brand-300">{resume.header?.title || data.title}</p>
                <p className="text-slate-500 text-xs mt-1">{resume.header?.contact}</p>

                <Section title="Summary" body={resume.summary} />
                <Section title="Skills" body={(resume.skills || []).join(' · ')} />
                <Section title="Experience" body={
                  <div className="space-y-3">
                    {(resume.experience || []).map((e, i) => (
                      <div key={i}>
                        <p className="font-semibold">{e.role} · {e.company}</p>
                        <p className="text-xs text-slate-500">{e.period}</p>
                        <ul className="mt-1 list-disc pl-5">
                          {(e.bullets || []).map((b, j) => <li key={j}>{b}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                } />
                <Section title="Education" body={
                  <div className="space-y-2">
                    {(resume.education || []).map((e, i) => (
                      <div key={i}>
                        <p className="font-semibold">{e.degree} · {e.school}</p>
                        <p className="text-xs text-slate-500">{e.period}</p>
                        {e.details && <p>{e.details}</p>}
                      </div>
                    ))}
                  </div>
                } />
                <Section title="Projects" body={
                  <div className="space-y-2">
                    {(resume.projects || []).map((p, i) => (
                      <div key={i}>
                        <p className="font-semibold">{p.name}</p>
                        {p.description && <p>{p.description}</p>}
                        {p.tech && <p className="text-xs text-slate-500">{p.tech}</p>}
                      </div>
                    ))}
                  </div>
                } />
              </div>
            </>
          )}
        </div>
      </div>

      {isAuthenticated && history.length > 0 && (
        <div className="mt-8">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Saved resumes</h2>
          <ul className="mt-3 space-y-2">
            {history.map((h) => (
              <li key={h.id} className="glass-card p-4">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{h.title || 'My Resume'}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {formatRelative(h.createdAt)} · {truncate(h.formData?.summary || '', 100)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function Section({ title, body }) {
  return (
    <div className="mt-4">
      <h4 className="font-semibold text-brand-600 dark:text-brand-300 uppercase tracking-wider text-xs">{title}</h4>
      <div className="mt-1">{body || '—'}</div>
    </div>
  )
}
