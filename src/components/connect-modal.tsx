import { useCallback, useEffect, useMemo, useState } from 'react'

import type { RpcTransport } from '@zmkfirmware/zmk-studio-ts-client/transport/index'
import { UserCancelledError } from '@zmkfirmware/zmk-studio-ts-client/transport/errors'
import type { AvailableDevice } from '@/utils'
import { Bluetooth, RefreshCw } from 'lucide-react'
import { ExternalLink } from '@/components/external-link'
import { GenericModal } from '@/components/generic-modal'
import { Button } from '@/components/ui/button'
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export type TransportFactory = {
  label: string
  isWireless?: boolean
  connect?: () => Promise<RpcTransport>
  pick_and_connect?: {
    list: () => Promise<Array<AvailableDevice>>
    connect: (dev: AvailableDevice) => Promise<RpcTransport>
  }
}

export interface ConnectModalProps {
  open?: boolean
  transports: TransportFactory[]
  onTransportCreated: (t: RpcTransport) => void
}

function DeviceList({
  open,
  transports,
  onTransportCreated,
}: {
  open: boolean
  transports: TransportFactory[]
  onTransportCreated: (t: RpcTransport) => void
}) {
  const [devices, setDevices] = useState<
    Array<[TransportFactory, AvailableDevice]>
  >([])
  const [refreshing, setRefreshing] = useState(false)

  const LoadEm = useCallback(async () => {
    setRefreshing(true)
    const entries: Array<[TransportFactory, AvailableDevice]> = []
    for (const t of transports.filter((t) => t.pick_and_connect)) {
      const devices = await t.pick_and_connect?.list()
      if (!devices) {
        continue
      }

      entries.push(
        ...devices.map<[TransportFactory, AvailableDevice]>((d) => {
          return [t, d]
        }),
      )
    }

    setDevices(entries)
    setRefreshing(false)
  }, [transports])

  useEffect(() => {
    setDevices([])

    LoadEm()
  }, [transports, open, setDevices, LoadEm])

  const onRefresh = useCallback(() => {
    setDevices([])

    LoadEm()
  }, [setDevices, LoadEm])

  const onSelect = useCallback(
    async (transport: TransportFactory, device: AvailableDevice) => {
      transport
        .pick_and_connect!.connect(device)
        .then(onTransportCreated)
        .catch((e) => alert(e))
    },
    [onTransportCreated],
  )

  return (
    <div>
      <div className="grid grid-cols-[1fr_auto]">
        <label>Select A Device:</label>
        <Button
          variant="ghost"
          size="icon-sm"
          disabled={refreshing}
          onClick={onRefresh}
        >
          <RefreshCw
            className={`size-5 transition-transform ${
              refreshing ? 'animate-spin' : ''
            }`}
          />
        </Button>
      </div>
      <div className="flex flex-col gap-1 pt-1" aria-label="Device">
        {devices.map(([t, d]) => (
          <Button
            key={d.id}
            variant="ghost"
            className="grid h-auto cursor-pointer grid-cols-[1em_1fr] justify-start rounded-sm p-1"
            aria-label={d.label}
            onClick={() => onSelect(t, d)}
          >
            {t.isWireless && (
              <Bluetooth className="h-full w-4 place-content-center" />
            )}
            <span className="col-start-2 text-left">{d.label}</span>
          </Button>
        ))}
      </div>
    </div>
  )
}

function SimpleDevicePicker({
  transports,
  onTransportCreated,
}: {
  transports: TransportFactory[]
  onTransportCreated: (t: RpcTransport) => void
}) {
  const [availableDevices, setAvailableDevices] = useState<
    AvailableDevice[] | undefined
  >(undefined)
  const [selectedTransport, setSelectedTransport] = useState<
    TransportFactory | undefined
  >(undefined)

  useEffect(() => {
    if (!selectedTransport) {
      setAvailableDevices(undefined)
      return
    }

    let ignore = false

    if (selectedTransport.connect) {
      async function connectTransport() {
        try {
          const transport = await selectedTransport?.connect?.()

          if (!ignore) {
            if (transport) {
              onTransportCreated(transport)
            }
            setSelectedTransport(undefined)
          }
        } catch (e) {
          if (!ignore) {
            console.error(e)
            if (e instanceof Error && !(e instanceof UserCancelledError)) {
              alert(e.message)
            }
            setSelectedTransport(undefined)
          }
        }
      }

      connectTransport()
    } else {
      async function loadAvailableDevices() {
        const devices = await selectedTransport?.pick_and_connect?.list()

        if (!ignore) {
          setAvailableDevices(devices)
        }
      }

      loadAvailableDevices()
    }

    return () => {
      ignore = true
    }
  }, [selectedTransport, onTransportCreated])

  const connections = transports.map((t) => (
    <li key={t.label} className="list-none">
      <Button
        variant="secondary"
        size="sm"
        onClick={async () => setSelectedTransport(t)}
      >
        {t.label}
      </Button>
    </li>
  ))
  return (
    <div>
      <p className="text-sm">Select a connection type.</p>
      <ul className="flex gap-2 pt-2">{connections}</ul>
      {selectedTransport && availableDevices && (
        <ul>
          {availableDevices.map((d) => (
            <li key={d.id} className="m-1 p-1">
              <Button
                variant="ghost"
                className="h-auto w-full justify-start"
                onClick={async () => {
                  onTransportCreated(
                    await selectedTransport!.pick_and_connect!.connect(d),
                  )
                  setSelectedTransport(undefined)
                }}
              >
                {d.label}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function NoTransportsOptionsPrompt() {
  return (
    <div className="m-4 flex flex-col gap-2">
      <p>
        Your browser is not supported. ZMK Studio uses either{' '}
        <ExternalLink href="https://caniuse.com/web-serial">
          Web Serial
        </ExternalLink>{' '}
        or{' '}
        <ExternalLink href="https://caniuse.com/web-bluetooth">
          Web Bluetooth
        </ExternalLink>{' '}
        (Linux only) to connect to ZMK devices.
      </p>

      <div>
        <p>To use ZMK Studio, either:</p>
        <ul className="list-inside list-disc">
          <li>
            Use a browser that supports the above web technologies, e.g.
            Chrome/Edge, or
          </li>
          <li>
            Download our{' '}
            <ExternalLink href="/download">
              cross platform application
            </ExternalLink>
            .
          </li>
        </ul>
      </div>
    </div>
  )
}

function ConnectOptions({
  transports,
  onTransportCreated,
  open,
}: {
  transports: TransportFactory[]
  onTransportCreated: (t: RpcTransport) => void
  open?: boolean
}) {
  const useSimplePicker = useMemo(
    () => transports.every((t) => !t.pick_and_connect),
    [transports],
  )

  return useSimplePicker ? (
    <SimpleDevicePicker
      transports={transports}
      onTransportCreated={onTransportCreated}
    />
  ) : (
    <DeviceList
      open={open || false}
      transports={transports}
      onTransportCreated={onTransportCreated}
    />
  )
}

export const ConnectModal = ({
  open,
  transports,
  onTransportCreated,
}: ConnectModalProps) => {
  const haveTransports = useMemo(() => transports.length > 0, [transports])

  return (
    <GenericModal
      open={open || false}
      dismissible={false}
      className="max-w-xl sm:max-w-xl"
    >
      <DialogHeader>
        <DialogTitle className="text-xl">Welcome to ZMK Studio</DialogTitle>
        <DialogDescription className="sr-only">
          Connect to a ZMK keyboard to start editing.
        </DialogDescription>
      </DialogHeader>
      {haveTransports ? (
        <ConnectOptions
          transports={transports}
          onTransportCreated={onTransportCreated}
          open={open}
        />
      ) : (
        <NoTransportsOptionsPrompt />
      )}
    </GenericModal>
  )
}
