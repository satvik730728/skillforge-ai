# SkillForge AI

> **Forge Your Future with AI** — a free, AI-powered learning platform built with React, Vite, Tailwind, Node.js, Express, MongoDB Atlas, Firebase Auth & Groq.

SkillForge AI gives every learner a personal AI tutor, a personalized roadmap generator, an auto-quizzer, a code reviewer, a notes summarizer, and an AI resume builder — all wrapped in a modern, responsive, dark-mode UI.

---

## ✨ Features

| Area | Feature |
| --- | --- |
| 🏠 **Home** | Hero, Features, Stats, AI Learning Topics, Testimonials, How It Works, FAQ, CTA |
| 🤖 **AI Tutor** | Chat with Groq (Llama 3.3 70B) about any subject; pick a focus, save chats, see history |
| 🗺️ **Roadmap Generator** | Daily + weekly plans, projects, curated resources |
| 🧠 **AI Quiz** | Custom MCQs (3 / 5 / 10), auto-grading, explanations, score history |
| 🛠️ **Code Reviewer** | Paste code → bugs, improvements, explanation, best practices |
| 📝 **Notes Summarizer** | Long notes → summary, key points, revision cues (saved to MongoDB) |
| 📄 **Resume Builder** | AI-polished resume + PDF download (jsPDF) (saved to MongoDB) |
| 🔐 **Auth** | Firebase email/password + Google sign-in, forgot password |
| 📊 **Dashboard** | Progress, courses, roadmaps, quiz scores, saved chats, recent activity |
| ⚙️ **Settings** | Profile update, change password, dark/light mode |
| 🛡️ **Protected Routes** | Dashboard & Settings require login |
| 🌗 **Theming** | Dark + Light mode with persistent preference |
| 📱 **Responsive** | Desktop / Laptop / Tablet / Mobile |
| 🚀 **Lazy Loading** | Route-level code splitting |
| 🧯 **Error Handling** | Graceful fallbacks for missing env / Firebase / Groq |

---

## 🧱 Tech Stack

* **React 18** + **Vite 5** (frontend)
* **Node.js 18+** + **Express 4** (backend)
* **MongoDB Atlas** + **Mongoose 8** (data layer)
* **Firebase Authentication** (sign-in / sign-up)
* **Groq API** (free tier) via REST, OpenAI-compatible chat completions
* **jsPDF** for resume PDF export
* **Axios** for backend calls
* **Helmet / CORS / Morgan / express-rate-limit** for production hardening
* 100% **JavaScript** (no TypeScript)

---

## 📦 Project Structure

```
skillforge-ai/
├── public/
│   └── favicon.svg
├── server/                       # Node + Express + MongoDB API
│   ├── src/
│   │   ├── config/               # env + mongoose
│   │   ├── controllers/          # business logic per resource
│   │   ├── middleware/           # auth (Firebase Admin) + error handler
│   │   ├── models/               # Mongoose schemas
│   │   ├── routes/               # REST routers
│   │   ├── utils/                # asyncHandler, ApiError, ids
│   │   ├── app.js                # Express app (no listen)
│   │   └── server.js             # Entry point
│   ├── .env.example
│   ├── package.json
│   └── .gitignore
├── src/
│   ├── components/               # Reusable UI
│   ├── pages/                    # Route pages
│   ├── context/                  # React contexts (Auth, Theme)
│   ├── hooks/                    # Custom hooks
│   ├── services/                 # api.js (axios), dataService.js (REST), groqService.js, authService.js
│   ├── firebase/                 # Firebase config (Auth only — no Firestore)
│   ├── utils/                    # Helpers
│   ├── data/                     # Static catalogs
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env.example
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
├── index.html
└── package.json
```

---

## 🚀 Getting Started

You need **two terminals**: one for the backend (`server/`), one for the frontend (root).

### 1. Install dependencies

```bash
# from the project root
npm install
cd server && npm install && cd ..
```

### 2. Configure environment variables

```bash
# Frontend (root)
cp .env.example .env

# Backend (server/)
cp server/.env.example server/.env
```

#### Frontend `.env`

```env
# Groq API — get a free key at https://console.groq.com
VITE_GROQ_API_KEY=

# Firebase — get from Firebase Console > Project Settings > Your apps
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Leave empty in dev — Vite proxies /api to the Express server on :5000
VITE_API_BASE_URL=
```

#### Backend `server/.env`

```env
PORT=5000
NODE_ENV=development

# MongoDB Atlas — Database → Connect → "Connect your application"
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/skillforge?retryWrites=true&w=majority

# Comma-separated list of allowed origins
CLIENT_ORIGIN=http://localhost:5173,http://localhost:4173

# Firebase Admin service account (one-line JSON or path to .json file)
# Firebase Console → Project Settings → Service Accounts → "Generate new private key"
FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"...","private_key":"...","client_email":"..."}
```

> You can run the project without configuring MongoDB / Firebase by using the **local-storage fallback** in `dataService.js` — saves will still work, just on the local browser.

### 3. Run the dev servers

```bash
# Terminal 1 — backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — frontend (http://localhost:5173)
npm run dev
```

Open `http://localhost:5173/`. The Vite dev server proxies `/api/*` to `http://localhost:5000` automatically.

### 4. Build for production

```bash
# Frontend (outputs to ./dist)
npm run build
npm run preview

# Backend — Node, no build step required
cd server && npm start
```

Both `npm run dev` and `npm run build` work in the frontend. The backend only needs `npm start` (or `npm run dev` for nodemon).

---

## 🔐 Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Enable **Authentication** → Email/Password and Google providers.
3. In **Project Settings → Your apps**, register a Web app and copy the config values into your root `.env` (`VITE_FIREBASE_*`).
4. In **Project Settings → Service Accounts**, click **Generate new private key** to download a JSON file. Either:
   - Save it as `server/firebase-service-account.json` and reference it in `server/.env`:
     ```env
     FIREBASE_SERVICE_ACCOUNT=./firebase-service-account.json
     ```
   - Or paste the entire JSON content (one line, escaped) into `FIREBASE_SERVICE_ACCOUNT`.

> Firestore is no longer used. All app data is stored in **MongoDB Atlas** via the Express backend.

---

## 🛢 MongoDB Atlas (one-time setup)

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) → **New Project**.
2. **Build a cluster** — the free M0 tier is enough for this app.
3. **Database Access** → **Add New Database User** (username + password, save them).
4. **Network Access** → **Add IP Address** → `0.0.0.0/0` (allow from anywhere; safe for a college project; restrict in real production).
5. **Database** → **Connect** → **Drivers** → copy the connection string, replace `<username>`, `<password>`, and the database name (`skillforge`):
   ```
   mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/skillforge?retryWrites=true&w=majority
   ```
6. Paste it into `server/.env` as `MONGO_URI`. The first request to the API will auto-create the collections (`users`, `chats`, `roadmaps`, `quizresults`, `notes`, `resumehistories`, `courseprogresses`).

> No manual schema setup is needed — Mongoose creates indexes on first run.

---

## 🤖 Groq Configuration

1. Visit [Groq Console](https://console.groq.com) and sign up free.
2. Open **API Keys** → **Create API Key** → copy it.
3. Paste it into root `.env` as `VITE_GROQ_API_KEY`.
4. Restart the dev server so Vite picks up the new env var.

> Free tier is generous (millions of tokens/day). Model: `llama-3.3-70b-versatile`.

---

## 📡 API Reference

All endpoints require `Authorization: Bearer <firebase-id-token>` and return JSON. The base URL is your backend (`http://localhost:5000` in dev, your Render URL in prod).

| Resource | Method | Path | Body |
| --- | --- | --- | --- |
| **Users** | `POST` | `/api/users` | `{ displayName?, photoURL? }` — upsert on sign-in |
| | `GET` | `/api/users/me` | — |
| | `PATCH` | `/api/users/me` | `{ displayName?, photoURL? }` |
| **Chats** | `GET` | `/api/chats` | — |
| | `POST` | `/api/chats` | `{ id?, title, subject, messages }` |
| | `DELETE` | `/api/chats/:id` | — |
| **Roadmaps** | `GET` | `/api/roadmaps` | — |
| | `POST` | `/api/roadmaps` | `{ id?, from, to, weeks, content }` |
| | `DELETE` | `/api/roadmaps/:id` | — |
| **Quizzes** | `GET` | `/api/quizzes` | — |
| | `POST` | `/api/quizzes` | `{ id?, topic, level, count, score, total }` |
| | `DELETE` | `/api/quizzes/:id` | — |
| **Notes** | `GET` | `/api/notes` | — |
| | `POST` | `/api/notes` | `{ id?, title, notes, summary, keyPoints, revisionNotes }` |
| | `DELETE` | `/api/notes/:id` | — |
| **Resumes** | `GET` | `/api/resumes` | — |
| | `POST` | `/api/resumes` | `{ id?, title, formData, resume }` |
| | `DELETE` | `/api/resumes/:id` | — |
| **Progress** | `GET` | `/api/progress` | — |
| | `PUT` | `/api/progress/:courseId` | `{ value: 0..100 }` |
| | `POST` | `/api/progress/:courseId/bump` | — |
| **Health** | `GET` | `/api/health` | — |

---

## ☁️ Deployment

### Backend → Render

1. Push your repo to GitHub.
2. Go to [Render](https://render.com) → **New +** → **Web Service**.
3. Connect your repo and set:
   - **Root directory**: `server`
   - **Build command**: `npm install`
   - **Start command**: `npm start`
   - **Instance type**: Free
4. **Environment → Add environment variable**:
   - `MONGO_URI` = your Atlas connection string
   - `CLIENT_ORIGIN` = your Vercel URL, e.g. `https://skillforge-ai.vercel.app`
   - `NODE_ENV` = `production`
   - `FIREBASE_SERVICE_ACCOUNT` = the full service-account JSON (one line) **OR**
     `GOOGLE_APPLICATION_CREDENTIALS` = the file path (e.g. `/etc/secrets/firebase-service-account.json` if you upload it as a Secret File)
5. Click **Create Web Service**. Wait for the first deploy to finish.
6. Note the public URL, e.g. `https://skillforge-api.onrender.com`.

### Frontend → Vercel

1. Go to [Vercel](https://vercel.com) → **New Project** → import the same repo.
2. Framework preset: **Vite**.
3. **Root directory**: leave as `.` (the project root).
4. **Environment variables**:
   - `VITE_GROQ_API_KEY`
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_API_BASE_URL` = your Render URL, e.g. `https://skillforge-api.onrender.com`
5. Click **Deploy**. Vercel gives you a `https://<project>.vercel.app` URL.
6. **Go back to Render** → set `CLIENT_ORIGIN` to that Vercel URL and redeploy.

> Free tiers (Render + Vercel + MongoDB Atlas M0) are enough for a college final project.

---

## 🗺️ Routes

| Path | Page | Auth |
| --- | --- | --- |
| `/` | Landing (Home) | Public |
| `/about` | About | Public |
| `/ai-tutor` | AI chat tutor | Public (saving chats requires auth) |
| `/roadmaps` | AI roadmap generator | Public (saving requires auth) |
| `/quiz` | AI quiz generator | Public (saving scores requires auth) |
| `/code-review` | AI code reviewer | Public |
| `/notes` | AI notes summarizer | Public (saving requires auth) |
| `/resume` | AI resume builder + PDF | Public (saving requires auth) |
| `/dashboard` | User dashboard | **Protected** |
| `/settings` | Profile, password, theme | **Protected** |
| `/contact` | Contact form | Public |
| `/login` | Login (email/Google/forgot) | Public |
| `/signup` | Signup (email/Google) | Public |
| `/privacy` | Privacy policy | Public |
| `/terms` | Terms of service | Public |
| `*` | Custom 404 | Public |

---

## 🧪 NPM Scripts

### Frontend (root)

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server on :5173 with `/api` proxy to :5000 |
| `npm run build` | Build for production to `./dist` |
| `npm run preview` | Preview the production build locally |

### Backend (`server/`)

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start with nodemon (auto-restart on file change) |
| `npm start` | Start with `node src/server.js` (production) |
| `npm run build` | No-op (Node.js doesn't need a build) — exits 0 |

---

## 🧯 Free-tier guarantees

* **Groq API** — free tier (per-minute / per-day limits)
* **MongoDB Atlas** — M0 free cluster (512 MB)
* **Firebase Auth** — free Spark tier
* **Render** — free Web Service (sleeps after inactivity)
* **Vercel** — free Hobby tier (100 GB bandwidth)

No paid APIs or services are required to run SkillForge AI.

---

## 📄 License

This project is provided as a portfolio / educational reference. Feel free to fork and adapt.

---

Built with ❤️ by SkillForge AI.
