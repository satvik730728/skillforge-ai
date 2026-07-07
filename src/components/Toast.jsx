// Lightweight toast notification system. Provides a provider that mounts
// a fixed-position stack in the corner and a `useToast()` hook that any
// page can call to push a notification. Self-contained — no external
// dependencies — so it works in both the live Firebase path and the
// localStorage fallback.

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { cn } from '../utils/cn'

const ToastContext = createContext(null)

// Visual variants. Each one defines a left border + icon — the rest of
// the toast shell is shared so the stack stays visually consistent.
const VARIANTS = {
  success: {
    bar: 'border-emerald-500',
    icon: '✅',
    label: 'Success',
  },
  error: {
    bar: 'border-rose-500',
    icon: '⛔',
    label: 'Error',
  },
  info: {
    bar: 'border-brand-500',
    icon: 'ℹ️',
    label: 'Info',
  },
  warning: {
    bar: 'border-amber-500',
    icon: '⚠️',
    label: 'Warning',
  },
}

let nextId = 1

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  // Keep a ref of timeouts so we can clear them on unmount and avoid
  // "set state on unmounted component" warnings when the provider dies
  // during a navigation.
  const timersRef = useRef(new Map())

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id))
    const handle = timersRef.current.get(id)
    if (handle) {
      clearTimeout(handle)
      timersRef.current.delete(id)
    }
  }, [])

  const push = useCallback(
    (message, options = {}) => {
      const {
        variant = 'info',
        title,
        duration = 3200,
      } = options

      const id = nextId++
      setToasts((current) => [...current, { id, message, title, variant }])
      if (duration > 0) {
        const handle = setTimeout(() => dismiss(id), duration)
        timersRef.current.set(id, handle)
      }
      return id
    },
    [dismiss]
  )

  const value = useMemo(
    () => ({
      push,
      dismiss,
      // Convenience helpers — every page in the app reaches for these
      // by name. Keeping them on the hook means call-sites read like
      // the spec: `toast.success('Roadmap saved successfully.')`.
      success: (message, opts) => push(message, { ...opts, variant: 'success' }),
      error: (message, opts) => push(message, { ...opts, variant: 'error' }),
      info: (message, opts) => push(message, { ...opts, variant: 'info' }),
      warning: (message, opts) => push(message, { ...opts, variant: 'warning' }),
    }),
    [push, dismiss]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        // The stack lives at the top-right on desktop, top-center on
        // mobile. `pointer-events-none` on the wrapper lets clicks fall
        // through to the page; the individual toast re-enables pointer
        // events so the close button is clickable.
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed top-4 right-4 left-4 sm:left-auto z-[100] flex flex-col gap-2 sm:w-[360px]"
      >
        {toasts.map((t) => {
          const v = VARIANTS[t.variant] || VARIANTS.info
          return (
            <div
              key={t.id}
              role="status"
              className={cn(
                'pointer-events-auto glass-card flex items-start gap-3 px-4 py-3 border-l-4',
                'shadow-glow animate-[fadeIn_0.18s_ease-out]',
                v.bar
              )}
            >
              <span className="text-lg leading-none mt-0.5" aria-hidden="true">
                {v.icon}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.title || v.label}
                </p>
                <p className="text-sm text-slate-800 dark:text-slate-100 break-words">
                  {t.message}
                </p>
              </div>
              <button
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
              >
                ✕
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}
