import type { ReactNode } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export interface GenericModalProps {
  open: boolean
  onClose?: () => void
  className?: string
  children: ReactNode
  dismissible?: boolean
  showCloseButton?: boolean
}

export const GenericModal = ({
  open,
  onClose,
  className,
  children,
  dismissible = true,
  showCloseButton,
}: GenericModalProps) => {
  return (
    <Dialog
      open={open}
      disablePointerDismissal={!dismissible}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && dismissible) {
          onClose?.()
        }
      }}
    >
      <DialogContent
        showCloseButton={showCloseButton ?? dismissible}
        className={cn('bg-base-100 text-base-content sm:max-w-lg', className)}
      >
        {children}
      </DialogContent>
    </Dialog>
  )
}
