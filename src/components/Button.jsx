import { cn } from '../utils/cn'

export default function Button({
  as: Tag = 'button',
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...rest
}) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
  }
  const sizes = {
    sm: 'text-sm px-3 py-1.5',
    md: '',
    lg: 'text-base px-6 py-3',
  }
  return (
    <Tag className={cn(variants[variant], sizes[size], className)} {...rest}>
      {children}
    </Tag>
  )
}
