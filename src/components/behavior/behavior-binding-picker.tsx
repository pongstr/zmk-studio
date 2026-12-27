import {
  BehaviorBindingParametersSet,
  GetBehaviorDetailsResponse,
} from '@zmkfirmware/zmk-studio-ts-client/behaviors'
import { BehaviorBinding } from '@zmkfirmware/zmk-studio-ts-client/keymap'
import { useEffect, useMemo, useState } from 'react'
import { BehaviorParametersPicker } from '@/components/behavior/behavior-parameters-picker'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { validateValue } from '@/utils/parameters'

export interface BehaviorBindingPickerProps {
  binding: BehaviorBinding
  behaviors: GetBehaviorDetailsResponse[]
  layers: { id: number; name: string }[]
  onBindingChanged: (binding: BehaviorBinding) => void
}

function validateBinding(
  metadata: BehaviorBindingParametersSet[],
  layerIds: number[],
  param1?: number,
  param2?: number,
): boolean {
  if (
    (param1 === undefined || param1 === 0) &&
    metadata.every((s) => !s.param1 || s.param1.length === 0)
  ) {
    return true
  }

  const matchingSet = metadata.find((s) =>
    validateValue(layerIds, param1, s.param1),
  )

  if (!matchingSet) {
    return false
  }

  return validateValue(layerIds, param2, matchingSet.param2)
}

export const BehaviorBindingPicker = ({
  binding,
  layers,
  behaviors,
  onBindingChanged,
}: BehaviorBindingPickerProps) => {
  const [behaviorId, setBehaviorId] = useState(binding.behaviorId)
  const [param1, setParam1] = useState<number | undefined>(binding.param1)
  const [param2, setParam2] = useState<number | undefined>(binding.param2)

  const metadata = useMemo(
    () => behaviors.find((b) => b.id == behaviorId)?.metadata,
    [behaviorId, behaviors],
  )

  const sortedBehaviors = useMemo(
    () => behaviors.sort((a, b) => a.displayName.localeCompare(b.displayName)),
    [behaviors],
  )

  useEffect(() => {
    if (
      binding.behaviorId === behaviorId &&
      binding.param1 === param1 &&
      binding.param2 === param2
    ) {
      return
    }

    if (!metadata) {
      console.error(
        "Can't find metadata for the selected behaviorId",
        behaviorId,
      )
      return
    }

    if (
      validateBinding(
        metadata,
        layers.map(({ id }) => id),
        param1,
        param2,
      )
    ) {
      onBindingChanged({
        behaviorId,
        param1: param1 || 0,
        param2: param2 || 0,
      })
    }
  }, [
    behaviorId,
    param1,
    param2,
    binding.behaviorId,
    binding.param1,
    binding.param2,
    layers,
    metadata,
    onBindingChanged,
  ])

  useEffect(() => {
    setBehaviorId(binding.behaviorId)
    setParam1(binding.param1)
    setParam2(binding.param2)
  }, [binding])

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Label>Behavior: </Label>
        <Select
          value={String(behaviorId)}
          onValueChange={(next) => {
            if (next == null) {
              return
            }
            setBehaviorId(parseInt(next))
            setParam1(0)
            setParam2(0)
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortedBehaviors.map((b) => (
              <SelectItem key={b.id} value={String(b.id)}>
                {b.displayName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {metadata && (
        <BehaviorParametersPicker
          metadata={metadata}
          param1={param1}
          param2={param2}
          layers={layers}
          onParam1Changed={setParam1}
          onParam2Changed={setParam2}
        />
      )}
    </div>
  )
}
