// Groq API service for SkillForge AI.
// Uses the official Groq REST chat completions endpoint with the
// llama-3.3-70b-versatile model (free tier, OpenAI-compatible format).

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions'
const GROQ_MODEL = 'llama-3.3-70b-versatile'

const getApiKey = () => {
  const key = import.meta.env.VITE_GROQ_API_KEY
  if (!key || key === 'your_groq_api_key_here') {
    throw new Error('Missing VITE_GROQ_API_KEY. Add it to your .env file. Get a free key at https://console.groq.com.')
  }
  return key
}

// --- Core request helper ---------------------------------------------------

const postChatCompletion = async ({ messages, temperature = 0.7, maxTokens = 2048, responseFormat }) => {
  const apiKey = getApiKey()
  const body = {
    model: GROQ_MODEL,
    messages,
    temperature,
    max_tokens: maxTokens,
    stream: false,
  }
  if (responseFormat) body.response_format = responseFormat

  let res
  try {
    res = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    })
  } catch (err) {
    throw new Error(`Network error: ${err.message}. Check your connection and try again.`)
  }

  if (!res.ok) {
    const errText = await res.text()
    if (res.status === 401) {
      throw new Error('Invalid Groq API key. Please check VITE_GROQ_API_KEY in your .env file.')
    }
    if (res.status === 429) {
      throw new Error('Groq rate limit reached. Please wait a moment and try again.')
    }
    if (res.status === 404) {
      throw new Error('Model not available. The free model may have been renamed — please check Groq docs.')
    }
    throw new Error(`Groq API error (${res.status}): ${errText}`)
  }

  const data = await res.json()
  const text = data?.choices?.[0]?.message?.content?.trim?.()
  if (!text) throw new Error('Groq returned an empty response. Try again.')
  return text
}

const buildMessages = (system, user) => {
  const messages = []
  if (system) messages.push({ role: 'system', content: system })
  if (typeof user === 'string') messages.push({ role: 'user', content: user })
  else if (Array.isArray(user)) messages.push(...user)
  return messages
}

const safeParseJSON = (text) => {
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    // Try to find a JSON object in the response.
    const match = text.match(/\{[\s\S]*\}/)
    if (match) {
      try { return JSON.parse(match[0]) } catch { return null }
    }
    // Try JSON array.
    const arr = text.match(/\[[\s\S]*\]/)
    if (arr) {
      try { return JSON.parse(arr[0]) } catch { return null }
    }
    return null
  }
}

// --- Public API ------------------------------------------------------------

/**
 * Generic chat completion. Returns plain text.
 */
export const generateChatResponse = async ({
  system = '',
  user = '',
  messages,
  temperature = 0.7,
  maxTokens = 2048,
} = {}) => {
  const finalMessages = messages || buildMessages(system, user)
  if (!finalMessages.length) {
    throw new Error('No messages provided to Groq.')
  }
  return postChatCompletion({ messages: finalMessages, temperature, maxTokens })
}

/**
 * AI Code Reviewer.
 * Returns markdown with sections: bugs, improvements, explanation, best practices.
 */
export const reviewCode = async ({ code, language = 'JavaScript' }) => {
  if (!code?.trim()) throw new Error('Please paste some code to review.')
  const system = `You are SkillForge AI Code Reviewer. Analyze the provided code and respond in markdown with these sections:
## 🐞 Bugs
- list of bugs (or "None found")
## ⚡ Improvements
- list of performance/readability improvements
## 📖 Explanation
- high-level explanation of what the code does
## 🏆 Best Practices
- 3-5 best-practice suggestions
Use code blocks for snippets. Be specific.`
  const user = `Language: ${language}\n\nCode:\n\`\`\`${language.toLowerCase()}\n${code}\n\`\`\``
  return generateChatResponse({ system, user, temperature: 0.4, maxTokens: 1500 })
}

/**
 * AI Quiz Generator.
 * Returns an array of MCQ question objects:
 *   { q, options, answer, explanation }
 */
export const generateQuiz = async ({ topic, level = 'Intermediate', count = 5 }) => {
  if (!topic) throw new Error('Quiz topic is required.')
  const system = `You are a quiz generator. Output a strict JSON object (no prose, no markdown fences) with this exact shape:
{
  "questions": [
    {
      "q": "string",
      "options": ["A", "B", "C", "D"],
      "answer": 0,
      "explanation": "short one-line explanation"
    }
  ]
}
The "answer" field is the 0-based index of the correct option.
Output valid JSON only. No commentary.`
  const user = `Generate ${count} ${level} multiple-choice questions on ${topic}. Output JSON only.`
  const text = await generateChatResponse({ system, user, temperature: 0.6, maxTokens: 1800 })
  const parsed = safeParseJSON(text)
  if (!parsed?.questions?.length) {
    throw new Error('Could not parse quiz JSON. Try again.')
  }
  return parsed.questions
}

/**
 * AI Roadmap Generator.
 * Returns markdown with daily plan, weekly plan, projects, and resources.
 */
export const generateRoadmap = async ({ current, target, weeks = 6 }) => {
  if (!current || !target) throw new Error('Please specify both current and target skills.')
  const system = `You are SkillForge AI, a learning architect. When given a current skill and a target skill, output a structured roadmap with:
1) Daily plan (7-14 days) — markdown list of daily tasks
2) Weekly plan (4-6 weeks) — milestones
3) Project ideas (3-5 hands-on projects with brief descriptions)
4) Curated resources (articles, docs, videos) — at least 6

Use markdown headings, lists, and bold. Be specific and practical.`
  const user = `Current skill: ${current}\nTarget skill: ${target}\nDuration: ${weeks} weeks\nGenerate a roadmap for this learner.`
  return generateChatResponse({ system, user, temperature: 0.7, maxTokens: 2200 })
}

/**
 * AI Notes Summarizer.
 * Returns an object: { summary, keyPoints, revisionNotes }
 */
export const summarizeNotes = async ({ notes }) => {
  if (!notes?.trim()) throw new Error('Please paste notes to summarize.')
  const system = `You are a notes summarizer. Given long notes, output a strict JSON object (no prose, no fences) with this exact shape:
{
  "summary": "2-3 sentence overall summary",
  "keyPoints": ["point 1", "point 2", "..."],
  "revisionNotes": ["short memorable cue 1", "short memorable cue 2", "..."]
}
Output valid JSON only.`
  const user = notes
  const text = await generateChatResponse({ system, user, temperature: 0.5, maxTokens: 1200 })
  const data = safeParseJSON(text)
  if (!data) throw new Error('Could not parse summary. Try again.')
  return data
}

/**
 * AI Resume Builder.
 * Returns a resume object.
 */
export const generateResume = async ({ data }) => {
  if (!data) throw new Error('Resume data is required.')
  const system = `You are a resume writer. Given user inputs, generate a polished, ATS-friendly resume as JSON with this exact shape (no prose, no markdown fences):
{
  "header": { "name": "", "title": "", "contact": "single line of contact info" },
  "summary": "3-4 sentence professional summary",
  "skills": ["skill1","skill2"],
  "experience": [{ "role": "", "company": "", "period": "", "bullets": ["achievement with metric","..."]}],
  "education": [{ "degree": "", "school": "", "period": "", "details": "" }],
  "projects": [{ "name": "", "description": "", "tech": "" }]
}
Output valid JSON only.`
  const user = `User inputs:\n${JSON.stringify(data, null, 2)}\n\nGenerate the resume JSON.`
  const text = await generateChatResponse({ system, user, temperature: 0.4, maxTokens: 1800 })
  const parsed = safeParseJSON(text)
  if (!parsed) throw new Error('Could not parse resume. Try again.')
  return parsed
}

/**
 * Fallback wrapper — returns { ok, text, error } so callers can degrade gracefully.
 */
export const safeCall = async (fn, fallback) => {
  try {
    const text = await fn()
    return { ok: true, text, error: null }
  } catch (err) {
    return { ok: false, text: typeof fallback === 'function' ? fallback(err) : '', error: err.message }
  }
}

export { safeParseJSON, GROQ_MODEL, GROQ_ENDPOINT }
