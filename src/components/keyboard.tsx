import { Request } from '@zmkfirmware/zmk-studio-ts-client'
import type { GetBehaviorDetailsResponse } from '@zmkfirmware/zmk-studio-ts-client/behaviors'
import { LockState } from '@zmkfirmware/zmk-studio-ts-client/core'
import {
  BehaviorBinding,
  Keymap,
  Layer,
  PhysicalLayout,
  SetLayerBindingResponse,
  SetLayerPropsResponse,
} from '@zmkfirmware/zmk-studio-ts-client/keymap'
import { produce } from 'immer'
import React, {
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { BehaviorBindingPicker } from '@/components/behavior/behavior-binding-picker'
import { BindingParameterStep } from '@/components/binding-parameter-step'
import { KeycodePalette } from '@/components/keycode-palette/keycode-palette'
import { Keymap as KeymapComp } from '@/components/keymap/keymap'
import { Keymap3D } from '@/components/keymap/keymap-3d'
import { LayerBar } from '@/components/layer/layer-bar'
import { deserializeLayoutZoom, LayoutZoom } from '@/components/physical-layout/physical-layout'
import { PhysicalLayoutPicker } from '@/components/physical-layout/physical-layout-picker'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ConnectionContext } from '@/context/connection-context'
import { LockStateContext } from '@/context/lock-state-context'
import { UndoRedoContext } from '@/context/undo-redo'
import {
  DEFAULT_TILT_PITCH,
  DEFAULT_TILT_YAW,
  deserializeTiltPitch,
  deserializeTiltYaw,
} from '@/utils/keyboard-3d-tilt'
import {
  DEFAULT_KEYCAP_THEME,
  deserializeKeycapTheme,
  formatKeycapThemeName,
  KEYCAP_THEME_NAMES,
} from '@/utils/keycap-themes'
import { buildPaletteCatalog, type PaletteEntry } from '@/utils/keycode-catalog'
import { nextKeyPosition } from '@/utils/keymap-positions'
import { call_rpc } from '@/utils/logging'
import { useConnectedDeviceData } from '@/utils/use-connected-device-data'
import { useKeyTester } from '@/utils/use-key-tester'
import { useLocalStorageState } from '@/utils/use-local-storage-state'

type KeymapView = '2d' | '3d'

function deserializeKeymapView(value: string): KeymapView {
  return value === '2d' ? '2d' : '3d'
}

type BehaviorMap = Record<number, GetBehaviorDetailsResponse>

function useBehaviors(): BehaviorMap {
  const connection = useContext(ConnectionContext)
  const lockState = useContext(LockStateContext)

  const [behaviors, setBehaviors] = useState<BehaviorMap>({})

  useEffect(() => {
    if (
      !connection.conn ||
      lockState != LockState.ZMK_STUDIO_CORE_LOCK_STATE_UNLOCKED
    ) {
      setBehaviors({})
      return
    }

    async function startRequest() {
      setBehaviors({})

      if (!connection.conn) {
        return
      }

      const get_behaviors: Request = {
        behaviors: { listAllBehaviors: true },
        requestId: 0,
      }

      const behavior_list = await call_rpc(connection.conn, get_behaviors)

      if (!ignore) {
        const behavior_map: BehaviorMap = {}

        for (const behaviorId of behavior_list.behaviors?.listAllBehaviors
          ?.behaviors || []) {
          if (ignore) {
            break
          }
          const details_req = {
            behaviors: { getBehaviorDetails: { behaviorId } },
            requestId: 0,
          }

          const behavior_details = await call_rpc(connection.conn, details_req)
          const dets: GetBehaviorDetailsResponse | undefined =
            behavior_details?.behaviors?.getBehaviorDetails

          if (dets) {
            behavior_map[dets.id] = dets
          }
        }

        if (!ignore) {
          setBehaviors(behavior_map)
        }
      }
    }

    let ignore = false
    startRequest()

    return () => {
      ignore = true
    }
  }, [connection, lockState])

  return behaviors
}

function useLayouts(): [
  PhysicalLayout[] | undefined,
  React.Dispatch<SetStateAction<PhysicalLayout[] | undefined>>,
  number,
  React.Dispatch<SetStateAction<number>>,
] {
  const connection = useContext(ConnectionContext)
  const lockState = useContext(LockStateContext)

  const [layouts, setLayouts] = useState<PhysicalLayout[] | undefined>(
    undefined,
  )
  const [selectedPhysicalLayoutIndex, setSelectedPhysicalLayoutIndex] =
    useState<number>(0)

  useEffect(() => {
    if (
      !connection.conn ||
      lockState != LockState.ZMK_STUDIO_CORE_LOCK_STATE_UNLOCKED
    ) {
      setLayouts(undefined)
      return
    }

    async function startRequest() {
      setLayouts(undefined)

      if (!connection.conn) {
        return
      }

      const response = await call_rpc(connection.conn, {
        keymap: { getPhysicalLayouts: true },
      })

      if (!ignore) {
        setLayouts(response?.keymap?.getPhysicalLayouts?.layouts)
        setSelectedPhysicalLayoutIndex(
          response?.keymap?.getPhysicalLayouts?.activeLayoutIndex || 0,
        )
      }
    }

    let ignore = false
    startRequest()

    return () => {
      ignore = true
    }
  }, [connection, lockState])

  return [
    layouts,
    setLayouts,
    selectedPhysicalLayoutIndex,
    setSelectedPhysicalLayoutIndex,
  ]
}

export default function Keyboard() {
  const [
    layouts,
    _setLayouts,
    selectedPhysicalLayoutIndex,
    setSelectedPhysicalLayoutIndex,
  ] = useLayouts()
  const [keymap, setKeymap] = useConnectedDeviceData<Keymap>(
    { keymap: { getKeymap: true } },
    (keymap) => {
      console.log('Got the keymap!')
      return keymap?.keymap?.getKeymap
    },
    true,
  )

  const [keymapScale, setKeymapScale] = useLocalStorageState<LayoutZoom>(
    'keymapScale',
    'auto',
    {
      deserialize: deserializeLayoutZoom,
    },
  )
  const [keymapScale3d, setKeymapScale3d] = useLocalStorageState<LayoutZoom>(
    'keymapScale3d',
    0.75,
    {
      deserialize: deserializeLayoutZoom,
    },
  )
  const [keymapView, setKeymapView] = useLocalStorageState<KeymapView>(
    'keymapView',
    '3d',
    { deserialize: deserializeKeymapView },
  )
  const [keycapTheme, setKeycapTheme] = useLocalStorageState<string>(
    'keycapTheme',
    DEFAULT_KEYCAP_THEME,
    { deserialize: deserializeKeycapTheme },
  )
  const [tiltPitch, setTiltPitch] = useLocalStorageState<number>(
    'keymapTiltPitch',
    DEFAULT_TILT_PITCH,
    { deserialize: deserializeTiltPitch },
  )
  const [tiltYaw, setTiltYaw] = useLocalStorageState<number>(
    'keymapTiltYaw',
    DEFAULT_TILT_YAW,
    { deserialize: deserializeTiltYaw },
  )

  const [selectedLayerIndex, setSelectedLayerIndex] = useState<number>(0)
  const [selectedKeyPosition, setSelectedKeyPosition] = useState<
    number | undefined
  >(undefined)
  const [keyTesterActive, setKeyTesterActive] = useState(false)
  const {
    reset: resetKeyTester,
    lastKeyLabel,
    testedCount,
    stateForPosition,
  } = useKeyTester(keyTesterActive)

  const [pendingBehavior, setPendingBehavior] = useState<
    GetBehaviorDetailsResponse | undefined
  >(undefined)

  const handleKeyPositionClicked = useCallback((position: number) => {
    setSelectedKeyPosition(position)
    setPendingBehavior(undefined)
  }, [])

  const clearSelectedKeyPosition = useCallback(() => {
    setSelectedKeyPosition(undefined)
    setPendingBehavior(undefined)
  }, [])
  const behaviors = useBehaviors()

  const conn = useContext(ConnectionContext)
  const undoRedo = useContext(UndoRedoContext)

  useEffect(() => {
    setSelectedLayerIndex(0)
    setSelectedKeyPosition(undefined)
    setPendingBehavior(undefined)
    setKeyTesterActive(false)
  }, [conn])

  useEffect(() => {
    if (keyTesterActive) {
      setSelectedKeyPosition(undefined)
      setPendingBehavior(undefined)
      resetKeyTester()
    }
  }, [
    resetKeyTester,
    keyTesterActive,
    selectedLayerIndex,
    selectedPhysicalLayoutIndex,
  ])

  useEffect(() => {
    async function performSetRequest() {
      if (!conn.conn || !layouts) {
        return
      }

      const resp = await call_rpc(conn.conn, {
        keymap: { setActivePhysicalLayout: selectedPhysicalLayoutIndex },
      })

      const new_keymap = resp?.keymap?.setActivePhysicalLayout?.ok
      if (new_keymap) {
        setKeymap(new_keymap)
      } else {
        console.error(
          'Failed to set the active physical layout err:',
          resp?.keymap?.setActivePhysicalLayout?.err,
        )
      }
    }

    performSetRequest()
  }, [conn.conn, layouts, selectedPhysicalLayoutIndex, setKeymap])

  const doSelectPhysicalLayout = useCallback(
    (i: number) => {
      const oldLayout = selectedPhysicalLayoutIndex
      undoRedo?.(async () => {
        setSelectedPhysicalLayoutIndex(i)

        return async () => {
          setSelectedPhysicalLayoutIndex(oldLayout)
        }
      })
    },
    [undoRedo, selectedPhysicalLayoutIndex, setSelectedPhysicalLayoutIndex],
  )

  const doUpdateBinding = useCallback(
    async (keyPosition: number, binding: BehaviorBinding): Promise<boolean> => {
      if (!keymap) {
        console.error("Can't update binding without a loaded keymap")
        return false
      }

      const layer = selectedLayerIndex
      const layerId = keymap.layers[layer].id
      const oldBinding = keymap.layers[layer].bindings[keyPosition]
      let updated = false
      await undoRedo?.(async () => {
        if (!conn.conn) {
          throw new Error('Not connected')
        }

        const resp = await call_rpc(conn.conn, {
          keymap: { setLayerBinding: { layerId, keyPosition, binding } },
        })

        if (
          resp.keymap?.setLayerBinding ===
          SetLayerBindingResponse.SET_LAYER_BINDING_RESP_OK
        ) {
          updated = true
          setKeymap(
            produce((draft: Keymap | undefined) => {
              if (!draft) {
                return
              }
              draft.layers[layer].bindings[keyPosition] = binding
            }),
          )
        } else {
          console.error('Failed to set binding', resp.keymap?.setLayerBinding)
        }

        return async () => {
          if (!conn.conn) {
            return
          }

          const resp = await call_rpc(conn.conn, {
            keymap: {
              setLayerBinding: { layerId, keyPosition, binding: oldBinding },
            },
          })
          if (
            resp.keymap?.setLayerBinding ===
            SetLayerBindingResponse.SET_LAYER_BINDING_RESP_OK
          ) {
            setKeymap(
              produce((draft: Keymap | undefined) => {
                if (!draft) {
                  return
                }
                draft.layers[layer].bindings[keyPosition] = oldBinding
              }),
            )
          }
        }
      })
      return updated
    },
    [conn, keymap, undoRedo, selectedLayerIndex, setKeymap],
  )

  const layerOptions = useMemo(
    () =>
      keymap?.layers.map(({ id, name }, li) => ({
        id,
        name: name || li.toLocaleString(),
      })) ?? [],
    [keymap],
  )

  const paletteCatalog = useMemo(
    () => buildPaletteCatalog(Object.values(behaviors), layerOptions),
    [behaviors, layerOptions],
  )

  const assignBinding = useCallback(
    async (binding: BehaviorBinding) => {
      if (selectedKeyPosition === undefined || !layouts) {
        return
      }

      const keyPosition = selectedKeyPosition
      const updated = await doUpdateBinding(keyPosition, binding)
      if (!updated) {
        return
      }

      setPendingBehavior(undefined)
      setSelectedKeyPosition(
        nextKeyPosition(layouts[selectedPhysicalLayoutIndex], keyPosition),
      )
    },
    [
      doUpdateBinding,
      layouts,
      selectedKeyPosition,
      selectedPhysicalLayoutIndex,
    ],
  )

  const handlePaletteSelect = useCallback(
    (entry: PaletteEntry) => {
      if (selectedKeyPosition === undefined) {
        return
      }

      if (entry.binding) {
        void assignBinding(entry.binding)
        return
      }

      if (entry.behavior) {
        setPendingBehavior(entry.behavior)
      }
    },
    [assignBinding, selectedKeyPosition],
  )

  const selectedBinding = useMemo(() => {
    if (
      keymap == null ||
      selectedKeyPosition == null ||
      !keymap.layers[selectedLayerIndex]
    ) {
      return null
    }

    return keymap.layers[selectedLayerIndex].bindings[selectedKeyPosition]
  }, [keymap, selectedLayerIndex, selectedKeyPosition])

  const handleBindingPickerChanged = useCallback(
    (binding: BehaviorBinding) => {
      if (selectedKeyPosition === undefined) {
        return
      }

      void doUpdateBinding(selectedKeyPosition, binding)
    },
    [doUpdateBinding, selectedKeyPosition],
  )

  const moveLayer = useCallback(
    (start: number, end: number) => {
      const doMove = async (startIndex: number, destIndex: number) => {
        if (!conn.conn) {
          return
        }

        const resp = await call_rpc(conn.conn, {
          keymap: { moveLayer: { startIndex, destIndex } },
        })

        if (resp.keymap?.moveLayer?.ok) {
          setKeymap(resp.keymap?.moveLayer?.ok)
          setSelectedLayerIndex(destIndex)
        } else {
          console.error('Error moving', resp)
        }
      }

      undoRedo?.(async () => {
        await doMove(start, end)
        return () => doMove(end, start)
      })
    },
    [undoRedo, conn.conn, setKeymap],
  )

  const addLayer = useCallback(() => {
    async function doAdd(): Promise<number> {
      if (!conn.conn || !keymap) {
        throw new Error('Not connected')
      }

      const resp = await call_rpc(conn.conn, { keymap: { addLayer: {} } })

      if (resp.keymap?.addLayer?.ok) {
        const newSelection = keymap.layers.length
        setKeymap(
          produce((draft: Keymap | undefined) => {
            if (!draft) {
              return
            }
            const layer = resp.keymap?.addLayer?.ok?.layer
            if (!layer) {
              return
            }
            draft.layers.push(layer)
            draft.availableLayers--
          }),
        )

        setSelectedLayerIndex(newSelection)

        return resp.keymap.addLayer.ok.index
      } else {
        console.error('Add error', resp.keymap?.addLayer?.err)
        throw new Error('Failed to add layer:' + resp.keymap?.addLayer?.err)
      }
    }

    async function doRemove(layerIndex: number) {
      if (!conn.conn) {
        throw new Error('Not connected')
      }

      const resp = await call_rpc(conn.conn, {
        keymap: { removeLayer: { layerIndex } },
      })

      console.log(resp)
      if (resp.keymap?.removeLayer?.ok) {
        setKeymap(
          produce((draft: Keymap | undefined) => {
            if (!draft) {
              return
            }
            draft.layers.splice(layerIndex, 1)
            draft.availableLayers++
          }),
        )
      } else {
        console.error('Remove error', resp.keymap?.removeLayer?.err)
        throw new Error(
          'Failed to remove layer:' + resp.keymap?.removeLayer?.err,
        )
      }
    }

    undoRedo?.(async () => {
      const index = await doAdd()
      return () => doRemove(index)
    })
  }, [conn, undoRedo, keymap, setKeymap])

  const removeLayer = useCallback(() => {
    async function doRemove(layerIndex: number): Promise<void> {
      if (!conn.conn || !keymap) {
        throw new Error('Not connected')
      }

      const resp = await call_rpc(conn.conn, {
        keymap: { removeLayer: { layerIndex } },
      })

      if (resp.keymap?.removeLayer?.ok) {
        if (layerIndex == keymap.layers.length - 1) {
          setSelectedLayerIndex(layerIndex - 1)
        }
        setKeymap(
          produce((draft: Keymap | undefined) => {
            if (!draft) {
              return
            }
            draft.layers.splice(layerIndex, 1)
            draft.availableLayers++
          }),
        )
      } else {
        console.error('Remove error', resp.keymap?.removeLayer?.err)
        throw new Error(
          'Failed to remove layer:' + resp.keymap?.removeLayer?.err,
        )
      }
    }

    async function doRestore(layerId: number, atIndex: number) {
      if (!conn.conn) {
        throw new Error('Not connected')
      }

      const resp = await call_rpc(conn.conn, {
        keymap: { restoreLayer: { layerId, atIndex } },
      })

      console.log(resp)
      if (resp.keymap?.restoreLayer?.ok) {
        setKeymap(
          produce((draft: Keymap | undefined) => {
            if (!draft) {
              return
            }
            const restored = resp.keymap?.restoreLayer?.ok
            if (!restored) {
              return
            }
            draft.layers.splice(atIndex, 0, restored)
            draft.availableLayers--
          }),
        )
        setSelectedLayerIndex(atIndex)
      } else {
        console.error('Remove error', resp.keymap?.restoreLayer?.err)
        throw new Error(
          'Failed to restore layer:' + resp.keymap?.restoreLayer?.err,
        )
      }
    }

    if (!keymap) {
      throw new Error('No keymap loaded')
    }

    const index = selectedLayerIndex
    const layerId = keymap.layers[index].id
    undoRedo?.(async () => {
      await doRemove(index)
      return () => doRestore(layerId, index)
    })
  }, [conn, undoRedo, selectedLayerIndex, keymap, setKeymap])

  const changeLayerName = useCallback(
    (id: number, oldName: string, newName: string) => {
      async function changeName(layerId: number, name: string) {
        if (!conn.conn) {
          throw new Error('Not connected')
        }

        const resp = await call_rpc(conn.conn, {
          keymap: { setLayerProps: { layerId, name } },
        })

        if (
          resp.keymap?.setLayerProps ==
          SetLayerPropsResponse.SET_LAYER_PROPS_RESP_OK
        ) {
          setKeymap(
            produce((draft: Keymap | undefined) => {
              if (!draft) {
                return
              }
              const layer_index = draft.layers.findIndex(
                (l: Layer) => l.id == layerId,
              )
              draft.layers[layer_index].name = name
            }),
          )
        } else {
          throw new Error(
            'Failed to change layer name:' + resp.keymap?.setLayerProps,
          )
        }
      }

      undoRedo?.(async () => {
        await changeName(id, newName)
        return async () => {
          await changeName(id, oldName)
        }
      })
    },
    [conn, undoRedo, setKeymap],
  )

  useEffect(() => {
    if (!keymap?.layers) return

    const layers = keymap.layers.length - 1

    if (selectedLayerIndex > layers) {
      setSelectedLayerIndex(layers)
    }
  }, [keymap, selectedLayerIndex])

  return (
    <div className="grid h-full min-h-0 max-w-full min-w-0 grid-cols-[auto_1fr] grid-rows-[1fr_minmax(16rem,38%)] bg-base-300">
      <div className="row-span-2 flex flex-col gap-2 bg-base-200 p-2">
        {layouts && (
          <div className="col-start-3 row-start-1 row-end-2">
            <PhysicalLayoutPicker
              layouts={layouts}
              selectedPhysicalLayoutIndex={selectedPhysicalLayoutIndex}
              onPhysicalLayoutClicked={doSelectPhysicalLayout}
            />
          </div>
        )}
      </div>
      {layouts && keymap && behaviors && (
        <div className="relative col-start-2 row-start-1 flex h-full min-h-0 min-w-0 flex-col">
          {!keyTesterActive && (
            <LayerBar
              layers={keymap.layers}
              selectedLayerIndex={selectedLayerIndex}
              onLayerClicked={setSelectedLayerIndex}
              onLayerMoved={moveLayer}
              canAdd={(keymap.availableLayers || 0) > 0}
              canRemove={(keymap.layers?.length || 0) > 1}
              onAddClicked={addLayer}
              onRemoveClicked={removeLayer}
              onLayerNameChanged={changeLayerName}
            />
          )}
          <div className="relative min-h-0 flex-1 p-2">
            {keymapView === '3d' ? (
              <div className="absolute inset-2">
                <Keymap3D
                  keymap={keymap}
                  layout={layouts[selectedPhysicalLayoutIndex]}
                  behaviors={behaviors}
                  scale={keymapScale3d}
                  selectedLayerIndex={selectedLayerIndex}
                  selectedKeyPosition={
                    keyTesterActive ? undefined : selectedKeyPosition
                  }
                  onKeyPositionClicked={
                    keyTesterActive ? () => undefined : handleKeyPositionClicked
                  }
                  onBackgroundClicked={
                    keyTesterActive ? undefined : clearSelectedKeyPosition
                  }
                  theme={keycapTheme}
                  getKeyTestState={
                    keyTesterActive ? stateForPosition : undefined
                  }
                  tiltPitch={tiltPitch}
                  tiltYaw={tiltYaw}
                  onTiltChange={(pitch, yaw) => {
                    setTiltPitch(pitch)
                    setTiltYaw(yaw)
                  }}
                  onResetTilt={() => {
                    setTiltPitch(DEFAULT_TILT_PITCH)
                    setTiltYaw(DEFAULT_TILT_YAW)
                  }}
                />
              </div>
            ) : (
              <div
                className="grid h-full items-center justify-center"
                onClick={clearSelectedKeyPosition}
              >
                <KeymapComp
                  keymap={keymap}
                  layout={layouts[selectedPhysicalLayoutIndex]}
                  behaviors={behaviors}
                  scale={keymapScale}
                  selectedLayerIndex={selectedLayerIndex}
                  selectedKeyPosition={
                    keyTesterActive ? undefined : selectedKeyPosition
                  }
                  onKeyPositionClicked={
                    keyTesterActive ? () => undefined : handleKeyPositionClicked
                  }
                  theme={keycapTheme}
                  getKeyTestState={
                    keyTesterActive ? stateForPosition : undefined
                  }
                />
              </div>
            )}
            <div
              className="absolute top-2 right-2 flex gap-2"
              onClick={(event) => event.stopPropagation()}
            >
              <Select
                value={keycapTheme}
                onValueChange={(value) => {
                  if (value != null) {
                    setKeycapTheme(deserializeKeycapTheme(value))
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {KEYCAP_THEME_NAMES.map((name) => (
                    <SelectItem key={name} value={name}>
                      {formatKeycapThemeName(name)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant={keyTesterActive ? 'default' : 'outline'}
                onClick={() => setKeyTesterActive((active) => !active)}
              >
                {keyTesterActive ? 'Configure' : 'Key Tester'}
              </Button>
              {keyTesterActive && (
                <Button variant="outline" onClick={() => resetKeyTester()}>
                  Reset
                </Button>
              )}
              <Select
                value={keymapView}
                onValueChange={(value) => {
                  if (value != null) {
                    setKeymapView(deserializeKeymapView(value))
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3d">3D</SelectItem>
                  <SelectItem value="2d">2D</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={String(
                  keymapView === '3d' ? keymapScale3d : keymapScale,
                )}
                onValueChange={(next) => {
                  if (next == null) {
                    return
                  }
                  const value = deserializeLayoutZoom(next)
                  if (keymapView === '3d') {
                    setKeymapScale3d(value)
                  } else {
                    setKeymapScale(value)
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto</SelectItem>
                  <SelectItem value="0.25">25%</SelectItem>
                  <SelectItem value="0.5">50%</SelectItem>
                  <SelectItem value="0.75">75%</SelectItem>
                  <SelectItem value="1">100%</SelectItem>
                  <SelectItem value="1.25">125%</SelectItem>
                  <SelectItem value="1.5">150%</SelectItem>
                  <SelectItem value="2">200%</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      )}
      {keyTesterActive && keymap && (
        <div className="col-start-2 row-start-2 bg-base-200 p-3">
          <p>Press keys on your keyboard. Tested keys stay highlighted.</p>
          <p>
            Last key: {lastKeyLabel || '—'} · Tested: {testedCount}
          </p>
        </div>
      )}
      {keymap && !keyTesterActive && (
        <div className="col-start-2 row-start-2 flex min-h-0 min-w-0 flex-col gap-2 overflow-hidden bg-base-200 p-2">
          {selectedBinding && (
            <BehaviorBindingPicker
              binding={selectedBinding}
              behaviors={Object.values(behaviors)}
              layers={layerOptions}
              onBindingChanged={handleBindingPickerChanged}
            />
          )}
          <div className="min-h-0 flex-1 overflow-hidden">
            {pendingBehavior ? (
              <BindingParameterStep
                behavior={pendingBehavior}
                layers={layerOptions}
                onConfirm={(binding) => {
                  void assignBinding(binding)
                }}
                onCancel={() => setPendingBehavior(undefined)}
              />
            ) : (
              <KeycodePalette
                catalog={paletteCatalog}
                disabled={selectedKeyPosition === undefined}
                onSelect={handlePaletteSelect}
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
