// Shared markdown renderer for every AI feature in SkillForge AI.
// Uses react-markdown + remark-gfm (tables, task lists, strikethrough, autolinks)
// and rehype-highlight (syntax highlighting) for ChatGPT-quality output.
// All visual styling is Tailwind-based, dark-mode-aware, and matches the
// existing brand palette.

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'

// Tailwind class strings keyed by HTML tag. Keeping them in one place
// makes the component readable and easy to tweak.
const S = {
  h1: 'text-2xl font-display font-bold mt-5 mb-3 text-slate-900 dark:text-white',
  h2: 'text-xl font-display font-semibold mt-5 mb-2 text-slate-900 dark:text-white border-b border-slate-200/70 dark:border-slate-700/60 pb-1.5',
  h3: 'text-lg font-semibold mt-4 mb-2 text-slate-800 dark:text-slate-100',
  h4: 'text-base font-semibold mt-3 mb-1.5 text-slate-800 dark:text-slate-100',
  p: 'mb-3 leading-relaxed text-[0.95rem] text-slate-700 dark:text-slate-200',
  ul: 'my-3 pl-6 space-y-1.5 list-disc marker:text-brand-500 dark:marker:text-brand-400',
  ol: 'my-3 pl-6 space-y-1.5 list-decimal marker:text-brand-500 dark:marker:text-brand-400 marker:font-semibold',
  li: 'leading-relaxed text-slate-700 dark:text-slate-200',
  liTask: 'leading-relaxed text-slate-700 dark:text-slate-200 list-none -ml-6 flex items-start gap-2',
  strong: 'font-semibold text-slate-900 dark:text-white',
  em: 'italic',
  del: 'line-through text-slate-500 dark:text-slate-400',
  a: 'text-brand-600 dark:text-brand-400 underline underline-offset-2 hover:text-brand-700 dark:hover:text-brand-300 transition-colors',
  blockquote:
    'border-l-4 border-brand-400/80 bg-brand-50/40 dark:bg-brand-900/20 pl-4 pr-2 py-2 italic text-slate-700 dark:text-slate-200 my-3 rounded-r-lg',
  hr: 'my-5 border-t border-slate-200/80 dark:border-slate-700/80',
  pre:
    'bg-slate-900 dark:bg-slate-950 text-slate-100 rounded-xl p-4 overflow-x-auto my-4 text-sm font-mono border border-slate-800/80 shadow-sm',
  codeInline:
    'px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-pink-600 dark:text-pink-300 text-[0.85em] font-mono border border-slate-200/70 dark:border-slate-700/70',
  codeBlock: 'hljs bg-transparent p-0 text-slate-100 font-mono text-sm',
  table:
    'w-full text-sm my-4 border-collapse rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700',
  thead: 'bg-slate-100 dark:bg-slate-800',
  th: 'text-left px-3 py-2 font-semibold border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100',
  td: 'px-3 py-2 border-b border-slate-100 dark:border-slate-800 align-top text-slate-700 dark:text-slate-200',
  tr: 'last:border-b-0',
  checkbox:
    'mt-1 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-800',
}

export default function Markdown({ content, className = '' }) {
  if (!content) return null

  return (
    <div className={`prose-ai ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeHighlight, { ignoreMissing: true }]]}
        components={{
          h1: ({ node, ...props }) => <h1 className={S.h1} {...props} />,
          h2: ({ node, ...props }) => <h2 className={S.h2} {...props} />,
          h3: ({ node, ...props }) => <h3 className={S.h3} {...props} />,
          h4: ({ node, ...props }) => <h4 className={S.h4} {...props} />,
          p: ({ node, ...props }) => <p className={S.p} {...props} />,
          ul: ({ node, ...props }) => <ul className={S.ul} {...props} />,
          ol: ({ node, ...props }) => <ol className={S.ol} {...props} />,
          li: ({ node, className: liClass, children, ...props }) => {
            // GFM task-list items arrive as <li class="task-list-item"> with a
            // leading <input type="checkbox" disabled>. Render them inline
            // with a styled checkbox.
            if (liClass?.includes('task-list-item')) {
              return (
                <li className={S.liTask}>
                  <input type="checkbox" disabled className={S.checkbox} />
                  <span className="flex-1">{children}</span>
                </li>
              )
            }
            return <li className={S.li} {...props}>{children}</li>
          },
          strong: ({ node, ...props }) => <strong className={S.strong} {...props} />,
          em: ({ node, ...props }) => <em className={S.em} {...props} />,
          del: ({ node, ...props }) => <del className={S.del} {...props} />,
          a: ({ node, ...props }) => (
            <a className={S.a} target="_blank" rel="noopener noreferrer" {...props} />
          ),
          blockquote: ({ node, ...props }) => <blockquote className={S.blockquote} {...props} />,
          hr: ({ node, ...props }) => <hr className={S.hr} {...props} />,
          // react-markdown passes block-level code as a <pre> wrapping a
          // <code class="language-xxx">. We restyle both; the inner <code>
          // is just the hljs token container, so it stays transparent.
          pre: ({ node, children, ...props }) => <pre className={S.pre} {...props}>{children}</pre>,
          code: ({ node, inline, className: codeClass, children, ...props }) => {
            const isBlock = !inline && /language-/.test(codeClass || '')
            if (isBlock) {
              return (
                <code className={`${S.codeBlock} ${codeClass || ''}`} {...props}>
                  {children}
                </code>
              )
            }
            return <code className={S.codeInline} {...props}>{children}</code>
          },
          table: ({ node, ...props }) => <table className={S.table} {...props} />,
          thead: ({ node, ...props }) => <thead className={S.thead} {...props} />,
          th: ({ node, ...props }) => <th className={S.th} {...props} />,
          td: ({ node, ...props }) => <td className={S.td} {...props} />,
          tr: ({ node, ...props }) => <tr className={S.tr} {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
