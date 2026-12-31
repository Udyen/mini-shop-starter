import type { ComponentProps } from 'react'
import { Dialog } from 'radix-ui'
import { cn } from '@/lib/utils'

export const Sheet = Dialog.Root
export const SheetClose = Dialog.Close

/** A panel on the right. It fills a phone and stays narrow on wider screens. */
export function SheetContent({ className, children, ...props }: ComponentProps<typeof Dialog.Content>) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-background/80" />
      <Dialog.Content
        data-slot="sheet-content"
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-card text-card-foreground shadow-lg outline-none sm:max-w-md sm:border-l',
          className,
        )}
        {...props}
      >
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  )
}

export function SheetTitle({ className, ...props }: ComponentProps<typeof Dialog.Title>) {
  return <Dialog.Title data-slot="sheet-title" className={cn('text-2xl font-semibold', className)} {...props} />
}

export function SheetDescription({ className, ...props }: ComponentProps<typeof Dialog.Description>) {
  return <Dialog.Description data-slot="sheet-description" className={cn('text-muted-foreground', className)} {...props} />
}
