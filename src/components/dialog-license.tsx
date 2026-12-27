import NOTICE from '../../NOTICE?raw'
import { GenericModal } from '@/components/generic-modal'
import { Button } from '@/components/ui/button'
import { DialogHeader, DialogTitle } from '@/components/ui/dialog'

export interface LicenseNoticeModalProps {
  open: boolean
  onClose: () => void
}

export const LicenseNoticeModal = ({
  open,
  onClose,
}: LicenseNoticeModalProps) => {
  return (
    <GenericModal
      open={open}
      className="w-[60vw] min-w-min sm:max-w-[60vw]"
      onClose={onClose}
    >
      <DialogHeader>
        <DialogTitle>License Notice</DialogTitle>
      </DialogHeader>
      <div>
        <div className="flex items-start justify-between">
          <p className="mr-2">
            ZMK Studio is released under the open source Apache 2.0 license. A
            copy of the NOTICE file from the ZMK Studio repository is included
            here:
          </p>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
        <pre className="m-4 font-mono text-xs">{NOTICE}</pre>
      </div>
    </GenericModal>
  )
}
