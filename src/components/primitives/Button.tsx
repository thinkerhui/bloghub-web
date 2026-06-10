import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'ghost' | 'text'
type Size = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  asChild?: boolean
  loading?: boolean
}

const variantClass: Record<Variant, string> = {
  primary:
    'bg-amber text-paper border border-amber hover:bg-paper hover:text-amber',
  ghost:
    'bg-transparent text-text border border-border-soft hover:bg-hover hover:border-border-strong',
  text:
    'bg-transparent text-amber border-0 p-0 hover:underline',
}

const sizeClass: Record<Size, string> = {
  sm: 'h-8 px-3 text-button',
  md: 'h-10 px-4 text-button',
  lg: 'h-12 px-5 text-body',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'ghost', size = 'md', asChild, loading, disabled, children, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center gap-2',
          'rounded-control font-medium',
          'transition-colors duration-fast ease-standard',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-offset-2 focus-visible:ring-offset-paper',
          variantClass[variant],
          sizeClass[size],
          className,
        )}
        {...props}
      >
        {loading ? <span className="opacity-60">{children}</span> : children}
      </Comp>
    )
  },
)
Button.displayName = 'Button'
