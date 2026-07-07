import { cn } from '../utils/cn'

export default function Spinner({ size = 'md', className }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-6 w-6 border-2',
    lg: 'h-10 w-10 border-[3px]',
  }
  return (
    <span
      role="status"
      className={cn(
        'inline-block rounded-full border-brand-500 border-t-transparent animate-spin',
        sizes[size],
        className
      )}
    />
  )
}
