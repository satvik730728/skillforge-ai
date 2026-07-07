export default function PrivacyPage() {
  return (
    <section className="section max-w-3xl">
      <h1 className="font-display text-4xl font-bold text-slate-900 dark:text-white">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Last updated: {new Date().toLocaleDateString()}</p>
      <div className="prose-ai mt-6 text-slate-700 dark:text-slate-300 space-y-4">
        <p>SkillForge AI respects your privacy. This page explains what data we collect, how we use it, and the choices you have.</p>
        <h2>1. Data we collect</h2>
        <ul>
          <li><b>Account data:</b> name, email, profile photo (if you sign up with Google).</li>
          <li><b>Usage data:</b> prompts you send to the AI, saved chats, roadmaps, quiz results, and progress.</li>
          <li><b>Technical data:</b> browser type, device, and anonymized analytics.</li>
        </ul>
        <h2>2. How we use your data</h2>
        <p>We use your data to power the AI features, save your progress, and improve the platform. We never sell your personal data.</p>
        <h2>3. AI processing</h2>
        <p>AI features use Groq’s free tier. Prompts you send are processed by Groq according to their terms. Avoid sharing sensitive personal information.</p>
        <h2>4. Your choices</h2>
        <p>You can update or delete your account and saved data at any time from the Settings page.</p>
        <h2>5. Contact</h2>
        <p>Questions? Email us at <a href="mailto:hello@skillforge.ai">hello@skillforge.ai</a>.</p>
      </div>
    </section>
  )
}
