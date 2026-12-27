import { BehaviorParameterValueDescription } from '@zmkfirmware/zmk-studio-ts-client/behaviors'
import { HidUsagePicker } from '@/components/hid/hid-usage-picker'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export interface ParameterValuePickerProps {
  value?: number
  values: BehaviorParameterValueDescription[]
  layers: { id: number; name: string }[]
  onValueChanged: (value?: number) => void
}

export const ParameterValuePicker = ({
  value,
  values,
  layers,
  onValueChanged,
}: ParameterValuePickerProps) => {
  if (values.length == 0) {
    return <></>
  } else if (values.every((v) => v.constant !== undefined)) {
    return (
      <div>
        <Select
          value={value !== undefined ? String(value) : null}
          onValueChange={(next) => {
            if (next != null) {
              onValueChanged(parseInt(next))
            }
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {values.map((v) => (
              <SelectItem key={v.constant} value={String(v.constant)}>
                {v.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    )
  } else if (values.length == 1) {
    if (values[0].range) {
      return (
        <div className="flex items-center gap-2">
          <Label>{values[0].name}: </Label>
          <Input
            type="number"
            min={values[0].range.min}
            max={values[0].range.max}
            value={value}
            onChange={(e) => onValueChanged(parseInt(e.target.value))}
          />
        </div>
      )
    } else if (values[0].hidUsage) {
      return (
        <HidUsagePicker
          onValueChanged={onValueChanged}
          label={values[0].name}
          value={value}
          usagePages={[
            { id: 7, min: 4, max: values[0].hidUsage.keyboardMax },
            { id: 12, max: values[0].hidUsage.consumerMax },
          ]}
        />
      )
    } else if (values[0].layerId) {
      return (
        <div className="flex items-center gap-2">
          <Label>{values[0].name}: </Label>
          <Select
            value={value !== undefined ? String(value) : null}
            onValueChange={(next) => {
              if (next != null) {
                onValueChanged(parseInt(next))
              }
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {layers.map(({ name, id }) => (
                <SelectItem key={id} value={String(id)}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )
    }
  } else {
    console.log('Not sure how to handle', values)
    return (
      <>
        <p>Some composite?</p>
      </>
    )
  }

  return <></>
}
