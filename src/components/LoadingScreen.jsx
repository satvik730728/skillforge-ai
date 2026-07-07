import Spinner from './Spinner'
import { cn } from '../utils/cn'

export default function LoadingScreen({ label = 'Loading…', className }) {
  return (
    <div className={cn('min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400', className)}>
      <Spinner size="lg" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}
