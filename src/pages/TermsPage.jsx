export default function TermsPage() {
  return (
    <section className="section max-w-3xl">
      <h1 className="font-display text-4xl font-bold text-slate-900 dark:text-white">Terms of Service</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Last updated: {new Date().toLocaleDateString()}</p>
      <div className="prose-ai mt-6 text-slate-700 dark:text-slate-300 space-y-4">
        <p>By using SkillForge AI, you agree to the following terms.</p>
        <h2>1. The service</h2>
        <p>SkillForge AI is a free learning platform. We provide AI tools to help you learn and grow. The free tier is provided as-is, with no warranty of uptime.</p>
        <h2>2. Acceptable use</h2>
        <ul>
          <li>Don’t use the platform for illegal or harmful activities.</li>
          <li>Don’t attempt to abuse, scrape, or reverse-engineer the service.</li>
          <li>AI responses are educational and may not always be accurate — verify important information.</li>
        </ul>
        <h2>3. Accounts</h2>
        <p>You’re responsible for activity under your account. Use a strong password and keep your credentials safe.</p>
        <h2>4. Content</h2>
        <p>You retain ownership of content you create. By using the platform you grant us a limited license to process it to deliver the service.</p>
        <h2>5. Changes</h2>
        <p>We may update these terms. Continued use after changes means you accept the new terms.</p>
      </div>
    </section>
  )
}
