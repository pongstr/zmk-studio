import {
  hid_usage_from_page_and_id,
  hid_usage_page_get_ids,
} from '@/utils/hid-usages'
import { useCallback, useMemo } from 'react'
import { Label } from '@/components/ui/label'
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from '@/components/ui/combobox'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export interface HidUsagePage {
  id: number
  min?: number
  max?: number
}

export interface HidUsagePickerProps {
  label?: string
  value?: number
  usagePages: HidUsagePage[]
  onValueChanged: (value?: number) => void
}

type UsageItem = {
  value: number
  label: string
  pageId: number
  pageName: string
}

type UsageGroup = {
  pageId: number
  pageName: string
  items: UsageItem[]
}

enum Mods {
  LeftControl = 0x01,
  LeftShift = 0x02,
  LeftAlt = 0x04,
  LeftGUI = 0x08,
  RightControl = 0x10,
  RightShift = 0x20,
  RightAlt = 0x40,
  RightGUI = 0x80,
}

const mod_labels: Record<Mods, string> = {
  [Mods.LeftControl]: 'L Ctrl',
  [Mods.LeftShift]: 'L Shift',
  [Mods.LeftAlt]: 'L Alt',
  [Mods.LeftGUI]: 'L GUI',
  [Mods.RightControl]: 'R Ctrl',
  [Mods.RightShift]: 'R Shift',
  [Mods.RightAlt]: 'R Alt',
  [Mods.RightGUI]: 'R GUI',
}

const all_mods = [
  Mods.LeftControl,
  Mods.LeftShift,
  Mods.LeftAlt,
  Mods.LeftGUI,
  Mods.RightControl,
  Mods.RightShift,
  Mods.RightAlt,
  Mods.RightGUI,
]

function mods_to_flags(mods: Mods[]): number {
  return mods.reduce((a, v) => a + v, 0)
}

function mask_mods(value: number) {
  return value & ~(mods_to_flags(all_mods) << 24)
}

function usagesForPage({ id, min, max }: HidUsagePage): UsageItem[] {
  const info = hid_usage_page_get_ids(id)
  let usages = info?.UsageIds || []
  if (max || min) {
    usages = usages.filter(
      (i) =>
        (i.Id <= (max || Number.MAX_SAFE_INTEGER) && i.Id >= (min || 0)) ||
        (id === 7 && i.Id >= 0xe0 && i.Id <= 0xe7),
    )
  }

  return usages.map((usage) => ({
    value: hid_usage_from_page_and_id(id, usage.Id),
    label: usage.Name,
    pageId: id,
    pageName: info?.Name || `Page ${id}`,
  }))
}

export const HidUsagePicker = ({
  label,
  value,
  usagePages,
  onValueChanged,
}: HidUsagePickerProps) => {
  const mods = useMemo(() => {
    const flags = value ? value >> 24 : 0

    return all_mods.filter((m) => m & flags).map((m) => m.toLocaleString())
  }, [value])

  const items = useMemo(
    () => usagePages.flatMap((page) => usagesForPage(page)),
    [usagePages],
  )

  const groupedItems = useMemo<UsageGroup[]>(() => {
    const groups = new Map<number, UsageGroup>()
    for (const item of items) {
      const group = groups.get(item.pageId) || {
        pageId: item.pageId,
        pageName: item.pageName,
        items: [],
      }
      group.items.push(item)
      groups.set(item.pageId, group)
    }
    return [...groups.values()]
  }, [items])

  const selectedItem = useMemo(() => {
    if (!value) {
      return null
    }
    const usage = mask_mods(value)
    return items.find((item) => item.value === usage) || null
  }, [items, value])

  const selectionChanged = useCallback(
    (item: UsageItem | null) => {
      let nextValue = item?.value
      if (nextValue !== undefined) {
        const mod_flags = mods_to_flags(mods.map((m) => parseInt(m)))
        nextValue = nextValue | (mod_flags << 24)
      }

      onValueChanged(nextValue)
    },
    [onValueChanged, mods],
  )

  const modifiersChanged = useCallback(
    (nextMods: string[]) => {
      if (!value) {
        return
      }

      const mod_flags = mods_to_flags(nextMods.map((m) => parseInt(m)))
      const new_value = mask_mods(value) | (mod_flags << 24)
      onValueChanged(new_value)
    },
    [value, onValueChanged],
  )

  return (
    <div className="relative flex gap-2">
      {label && <Label id="HidUsagePicker">{label}:</Label>}
      <Combobox
        items={groupedItems}
        value={selectedItem}
        onValueChange={selectionChanged}
        itemToStringLabel={(item) => item.label}
        isItemEqualToValue={(item, selected) => item.value === selected.value}
      >
        <ComboboxInput
          aria-labelledby={label ? 'HidUsagePicker' : undefined}
          placeholder="Select usage"
          className="min-w-48"
        />
        <ComboboxContent>
          <ComboboxEmpty>No matching usages</ComboboxEmpty>
          <ComboboxList>
            {(group: UsageGroup) => (
              <ComboboxGroup key={group.pageId} items={group.items}>
                <ComboboxLabel>{group.pageName}</ComboboxLabel>
                <ComboboxCollection>
                  {(item: UsageItem) => (
                    <ComboboxItem key={item.value} value={item}>
                      {item.label}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <ToggleGroup
        multiple
        spacing={0}
        variant="outline"
        aria-label="Implicit Modifiers"
        value={mods}
        onValueChange={modifiersChanged}
        disabled={!value}
      >
        {all_mods.map((m) => (
          <ToggleGroupItem key={m} value={m.toLocaleString()}>
            {mod_labels[m]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
