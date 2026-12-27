import { useContext, useMemo } from 'react'

import { LockStateContext } from '@/context/lock-state-context'
import { LockState } from '@zmkfirmware/zmk-studio-ts-client/core'
import { ConnectionContext } from '@/context/connection-context'
import { GenericModal } from '@/components/generic-modal'
import { ExternalLink } from '@/components/external-link'
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export const UnlockModal = () => {
  const conn = useContext(ConnectionContext)
  const lockState = useContext(LockStateContext)

  const open = useMemo(
    () =>
      !!conn.conn && lockState != LockState.ZMK_STUDIO_CORE_LOCK_STATE_UNLOCKED,
    [conn, lockState],
  )

  return (
    <GenericModal open={open} dismissible={false}>
      <DialogHeader>
        <DialogTitle className="text-xl">Unlock To Continue</DialogTitle>
        <DialogDescription>
          For security reasons, your keyboard requires unlocking before using
          ZMK Studio.
        </DialogDescription>
      </DialogHeader>
      <p>
        If studio unlocking hasn't been added to your keymap or a combo, see the{' '}
        <ExternalLink href="https://zmk.dev/docs/keymaps/behaviors/studio-unlock">
          Studio Unlock Behavior
        </ExternalLink>{' '}
        documentation for more infomation.
      </p>
    </GenericModal>
  )
}
