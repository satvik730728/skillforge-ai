import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import LoadingScreen from './components/LoadingScreen'
import ProtectedRoute from './components/ProtectedRoute'

const LandingPage = lazy(() => import('./pages/LandingPage.jsx'))
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))
const AITutorPage = lazy(() => import('./pages/AITutorPage.jsx'))
const RoadmapsPage = lazy(() => import('./pages/RoadmapsPage.jsx'))
const QuizPage = lazy(() => import('./pages/QuizPage.jsx'))
const CodeReviewPage = lazy(() => import('./pages/CodeReviewPage.jsx'))
const NotesPage = lazy(() => import('./pages/NotesPage.jsx'))
const ResumePage = lazy(() => import('./pages/ResumePage.jsx'))
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'))
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'))
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'))
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'))
const SignupPage = lazy(() => import('./pages/SignupPage.jsx'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage.jsx'))
const TermsPage = lazy(() => import('./pages/TermsPage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))

export default function App() {
  return (
    <Suspense fallback={<LoadingScreen label="Loading SkillForge AI…" />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/ai-tutor" element={<AITutorPage />} />
          <Route path="/roadmaps" element={<RoadmapsPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/code-review" element={<CodeReviewPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/resume" element={<ResumePage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
