import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva('button', {
  variants: {
    variant: { default: 'button--primary', outline: 'button--outline', light: 'button--light', ghost: 'button--ghost' },
    size: { default: '', sm: 'button--sm', lg: 'button--lg', icon: 'button--icon' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
})

export function Button({ asChild, className, variant, size, type = 'button', ...props }:
  ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : 'button'
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...(!asChild && { type })} {...props} />
}
