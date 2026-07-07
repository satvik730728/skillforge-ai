import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { generateChatResponse } from '../services/groqService'
import { useAuth } from '../context/AuthContext'
import { saveChat, subscribeChats, deleteChat } from '../services/dataService'
import Markdown from '../components/Markdown'
import { formatRelative, truncate } from '../utils/format'
import Spinner from '../components/Spinner'
import { useToast } from '../components/Toast'

const SUBJECTS = ['HTML', 'CSS', 'JavaScript', 'React', 'Node', 'C++', 'DSA', 'AI', 'Interview Preparation']

const SYSTEM_PROMPT = `You are SkillForge AI Tutor, a friendly, expert programming mentor.

Formatting rules — follow them on every response:
- Use a top-level # heading for the main idea.
- Break the answer into short ## sections (e.g. "## Why it matters", "## Example", "## Common pitfalls").
- Prefer short bullet lists over long paragraphs.
- Wrap all code in fenced blocks with the language tag, e.g. \`\`\`javascript.
- Use **bold** for key terms, > blockquotes for important callouts, and tables when comparing options.
- Avoid walls of text. Aim for scannable, ChatGPT-quality markdown.

When asked for code, provide runnable examples with brief explanations. If unsure, say so and explain what to verify.`

function Message({ role, content, typing }) {
  const isUser = role === 'user'
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-card ${
        isUser
          ? 'bg-gradient-to-br from-brand-600 to-accent-600 text-white rounded-br-md'
          : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-md border border-slate-200/60 dark:border-slate-700/60'
      }`}>
        {typing ? (
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce [animation-delay:0ms]" />
            <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce [animation-delay:150ms]" />
            <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce [animation-delay:300ms]" />
          </span>
        ) : isUser ? (
          <span className="whitespace-pre-wrap">{content}</span>
        ) : (
          <Markdown content={content} />
        )}
      </div>
    </div>
  )
}

export default function AITutorPage() {
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()
  const toast = useToast()
  const initialPrompt = location.state?.prompt || location.state?.topic || ''
  const autoSend = !!location.state?.autoSend
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I’m your AI tutor. Pick a subject or ask any programming question to get started.' },
  ])
  const [input, setInput] = useState(initialPrompt || '')
  const [subject, setSubject] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [savedChats, setSavedChats] = useState([])
  const [activeChatId, setActiveChatId] = useState(null)
  // In-flight ref so a double-click on "Save" can't trigger two writes.
  const savingRef = useRef(false)
  const [saving, setSaving] = useState(false)
  const scrollRef = useRef(null)

  // Realtime subscription — sidebar updates instantly on save.
  useEffect(() => {
    if (!isAuthenticated || !user) {
      setSavedChats([])
      return undefined
    }
    const unsub = subscribeChats(user.uid, setSavedChats, () => {})
    return () => unsub && unsub()
  }, [isAuthenticated, user])

  // Auto scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  // Auto-send a prefilled prompt when arriving from a topic card
  useEffect(() => {
    if (autoSend && initialPrompt && !loading) {
      send(initialPrompt)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSend, initialPrompt])

  const send = async (textArg) => {
    const text = (textArg ?? input).trim()
    if (!text || loading) return
    setError('')
    setInput('')
    const newMsgs = [...messages, { role: 'user', content: text }]
    setMessages(newMsgs)
    setLoading(true)
    try {
      const reply = await generateChatResponse({
        system: SYSTEM_PROMPT + (subject ? `\nThe student is currently focused on: ${subject}.` : ''),
        user: text,
      })
      setMessages((m) => [...m, { role: 'assistant', content: reply }])
    } catch (err) {
      setError(err.message || 'Failed to get a response.')
      setMessages((m) => [...m, { role: 'assistant', content: `⚠️ ${err.message || 'Something went wrong.'}` }])
    } finally {
      setLoading(false)
    }
  }

  const saveCurrent = async () => {
    if (!isAuthenticated || !user || messages.length < 2) return
    if (savingRef.current) return
    savingRef.current = true
    setSaving(true)
    try {
      const title = messages.find((m) => m.role === 'user')?.content?.slice(0, 60) || 'New chat'
      const id = await saveChat(user.uid, { id: activeChatId, title, subject, messages: messages.slice(-30) })
      setActiveChatId(id)
      toast.success('Chat saved.')
    } catch (err) {
      toast.error('Save failed. Please try again.')
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  const openChat = (chat) => {
    setActiveChatId(chat.id)
    setSubject(chat.subject || '')
    setMessages(chat.messages?.length ? chat.messages : [{ role: 'assistant', content: 'Welcome back!' }])
  }

  const startNew = () => {
    setActiveChatId(null)
    setSubject('')
    setMessages([{ role: 'assistant', content: '✨ New chat started. Ask me anything!' }])
  }

  const removeChat = async (id) => {
    if (!user) return
    await deleteChat(user.uid, id)
    setSavedChats((c) => c.filter((x) => x.id !== id))
    if (id === activeChatId) startNew()
  }

  return (
    <section className="section">
      <div className="grid lg:grid-cols-[280px_1fr] gap-6">
        {/* Sidebar */}
        <aside className="glass-card p-4 h-fit lg:sticky lg:top-24">
          <button onClick={startNew} className="btn-primary w-full">+ New chat</button>
          <div className="mt-4">
            <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Subjects</p>
            <div className="flex flex-wrap gap-1.5">
              {SUBJECTS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSubject((p) => (p === s ? '' : s))}
                  className={
                    'text-xs px-2.5 py-1 rounded-full border transition ' +
                    (subject === s
                      ? 'bg-gradient-to-r from-brand-600 to-accent-600 text-white border-transparent'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700')
                  }
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          {isAuthenticated && (
            <div className="mt-6">
              <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Saved chats</p>
              {savedChats.length === 0 ? (
                <p className="text-xs text-slate-400">No saved chats yet.</p>
              ) : (
                <ul className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                  {savedChats.map((c) => (
                    <li key={c.id} className="group flex items-center gap-2">
                      <button
                        onClick={() => openChat(c)}
                        className={
                          'flex-1 text-left text-xs px-2 py-1.5 rounded-lg truncate ' +
                          (c.id === activeChatId
                            ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-200'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200')
                        }
                      >
                        {truncate(c.title || 'Untitled', 30)}
                        <div className="text-[10px] text-slate-400">{formatRelative(c.updatedAt || c.createdAt)}</div>
                      </button>
                      <button
                        onClick={() => removeChat(c.id)}
                        className="opacity-0 group-hover:opacity-100 text-xs text-slate-400 hover:text-rose-500 transition"
                        aria-label="Delete chat"
                      >✕</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </aside>

        {/* Chat */}
        <div className="glass-card flex flex-col h-[75vh] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
            <div>
              <h2 className="font-display font-semibold text-slate-900 dark:text-white">AI Tutor</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Powered by Groq · {subject ? `Focused: ${subject}` : 'Ask anything'}</p>
            </div>
            {isAuthenticated && (
              <button onClick={saveCurrent} className="btn-secondary text-sm">💾 Save</button>
            )}
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50/50 dark:bg-slate-900/30">
            {messages.map((m, i) => (
              <Message key={i} role={m.role} content={m.content} />
            ))}
            {loading && <Message role="assistant" typing />}
            {error && <p className="text-xs text-rose-500">{error}</p>}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send() }}
            className="p-3 border-t border-slate-200/60 dark:border-slate-700/60 flex gap-2"
          >
            <input
              className="input-field"
              placeholder={loading ? 'AI is thinking…' : 'Ask a question…'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()} className="btn-primary">
              {loading ? <Spinner size="sm" /> : 'Send'}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
