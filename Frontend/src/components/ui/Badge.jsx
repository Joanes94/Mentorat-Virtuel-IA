import { cn } from '@/lib/utils'

const VARIANTS = {
  green:  'bg-green-50 text-green-700 border border-green-100',
  blue:   'bg-blue-50 text-blue-700 border border-blue-100',
  amber:  'bg-amber-50 text-amber-700 border border-amber-100',
  red:    'bg-red-50 text-red-700 border border-red-100',
  gray:   'bg-gray-100 text-gray-600 border border-gray-200',
  brand:  'bg-brand-50 text-brand-700 border border-brand-100',
}

export default function Badge({ children, variant = 'gray', className }) {
  return (
    <span className={cn('badge text-xs', VARIANTS[variant], className)}>
      {children}
    </span>
  )
}
