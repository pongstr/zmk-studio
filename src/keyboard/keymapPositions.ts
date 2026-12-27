import {
  BehaviorBinding,
  Keymap as KeymapMsg,
  PhysicalLayout,
} from "@zmkfirmware/zmk-studio-ts-client/keymap";
import type {
  BehaviorParameterValueDescription,
  GetBehaviorDetailsResponse,
} from "@zmkfirmware/zmk-studio-ts-client/behaviors";

export type BehaviorMap = Record<number, GetBehaviorDetailsResponse>;

export interface KeymapKeyPosition {
  id: string;
  header: string;
  behaviorName?: string;
  hidUsage?: number;
  matchHidUsages?: number[];
  width: number;
  height: number;
  x: number;
  y: number;
  r?: number;
  rx?: number;
  ry?: number;
}

function paramHasHidUsage(
  values?: BehaviorParameterValueDescription[],
): boolean {
  return !!values?.some((value) => value.hidUsage);
}

export function matchHidUsagesFromBinding(
  binding: BehaviorBinding,
  behavior?: GetBehaviorDetailsResponse,
): number[] {
  const usages: number[] = [];
  const sets = behavior?.metadata ?? [];

  for (const set of sets) {
    if (paramHasHidUsage(set.param1) && binding.param1) {
      usages.push(binding.param1);
    }
    if (paramHasHidUsage(set.param2) && binding.param2) {
      usages.push(binding.param2);
    }
  }

  if (usages.length === 0 && sets.length === 0 && binding.param1) {
    usages.push(binding.param1);
  }

  return usages;
}

export function visualKeyOrder(layout: PhysicalLayout): number[] {
  const items = layout.keys.map((key, index) => ({
    index,
    x: key.x + (key.width || 100) / 2,
    y: key.y + (key.height || 100) / 2,
  }));
  const remaining = [...items].sort((a, b) => a.y - b.y || a.x - b.x);
  const order: number[] = [];

  while (remaining.length > 0) {
    const rowY = remaining[0].y;
    const row = remaining.filter((item) => Math.abs(item.y - rowY) < 50);
    row.sort((a, b) => a.x - b.x);
    for (const item of row) {
      order.push(item.index);
      remaining.splice(remaining.indexOf(item), 1);
    }
  }

  return order;
}

export function nextKeyPosition(
  layout: PhysicalLayout,
  current: number,
): number | undefined {
  const order = visualKeyOrder(layout);
  const index = order.indexOf(current);
  if (index < 0 || index === order.length - 1) {
    return undefined;
  }

  return order[index + 1];
}

export function buildKeymapPositions(
  layout: PhysicalLayout,
  keymap: KeymapMsg,
  behaviors: BehaviorMap,
  selectedLayerIndex: number,
): KeymapKeyPosition[] {
  const layer = keymap.layers[selectedLayerIndex];
  if (!layer) {
    return [];
  }

  return layout.keys.map((k, i) => {
    const geometry = {
      x: k.x / 100.0,
      y: k.y / 100.0,
      width: k.width / 100,
      height: k.height / 100.0,
      r: (k.r || 0) / 100.0,
      rx: (k.rx || 0) / 100.0,
      ry: (k.ry || 0) / 100.0,
    };

    if (i >= layer.bindings.length) {
      return {
        id: `${layer.id}-${i}`,
        header: "Unknown",
        ...geometry,
      };
    }

    const binding = layer.bindings[i];
    const behavior = behaviors[binding.behaviorId];
    const behaviorName = behavior?.displayName || "Unknown";

    return {
      id: `${layer.id}-${i}`,
      header: behaviorName,
      behaviorName,
      hidUsage: binding.param1,
      matchHidUsages: matchHidUsagesFromBinding(binding, behavior),
      ...geometry,
    };
  });
}
