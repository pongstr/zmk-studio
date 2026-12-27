import type {
  BehaviorBindingParametersSet,
  BehaviorParameterValueDescription,
  GetBehaviorDetailsResponse,
} from "@zmkfirmware/zmk-studio-ts-client/behaviors";
import type { BehaviorBinding } from "@zmkfirmware/zmk-studio-ts-client/keymap";
import {
  hid_usage_from_page_and_id,
  hid_usage_get_label,
  hid_usage_page_get_ids,
} from "../hid-usages";
import { shortenHeader } from "./keyLabels";
import {
  BASIC_LAYOUT,
  ISO_JIS_KEYS,
  MODIFIER_KEYS,
} from "./keycodeLayouts";

export type PaletteCategoryId =
  | "basic"
  | "iso"
  | "modifiers"
  | "media"
  | "mouse"
  | "macro"
  | "layers"
  | "special";

export interface PaletteEntry {
  id: string;
  category: PaletteCategoryId;
  label: string;
  title: string;
  searchText: string;
  code?: string;
  binding?: BehaviorBinding;
  behavior?: GetBehaviorDetailsResponse;
}

export interface PaletteCategory {
  id: PaletteCategoryId;
  label: string;
  entries: PaletteEntry[];
}

export interface PaletteCatalog {
  categories: PaletteCategory[];
  entriesByCode: Record<string, PaletteEntry>;
}

const CATEGORY_LABELS: Record<PaletteCategoryId, string> = {
  basic: "BASIC",
  iso: "ISO/JIS",
  modifiers: "MODIFIERS",
  media: "MEDIA",
  mouse: "MOUSE",
  macro: "MACRO",
  layers: "LAYERS",
  special: "SPECIAL",
};

const CATEGORY_ORDER: PaletteCategoryId[] = [
  "basic",
  "iso",
  "modifiers",
  "media",
  "mouse",
  "macro",
  "layers",
  "special",
];

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

function findBehavior(
  behaviors: GetBehaviorDetailsResponse[],
  names: string[],
): GetBehaviorDetailsResponse | undefined {
  const wanted = new Set(names.map(normalizeName));
  return behaviors.find((behavior) => wanted.has(normalizeName(behavior.displayName)));
}

function isEmptyParams(
  values?: BehaviorParameterValueDescription[],
): boolean {
  return !values || values.length === 0 || values.every((value) => value.nil);
}

function metadataIsNoParam(metadata: BehaviorBindingParametersSet[]): boolean {
  if (metadata.length === 0) {
    return true;
  }

  return metadata.every(
    (set) => isEmptyParams(set.param1) && isEmptyParams(set.param2),
  );
}

function isHidOnly(behavior: GetBehaviorDetailsResponse): boolean {
  return behavior.metadata.some(
    (set) =>
      set.param1?.length === 1 &&
      !!set.param1[0].hidUsage &&
      isEmptyParams(set.param2),
  );
}

function isLayerOnly(behavior: GetBehaviorDetailsResponse): boolean {
  return behavior.metadata.some(
    (set) =>
      set.param1?.length === 1 &&
      !!set.param1[0].layerId &&
      isEmptyParams(set.param2),
  );
}

function isConstantOnly(behavior: GetBehaviorDetailsResponse): boolean {
  return (
    behavior.metadata.length > 0 &&
    behavior.metadata.every(
      (set) =>
        (set.param1?.length ?? 0) > 0 &&
        set.param1.every((value) => value.constant !== undefined) &&
        isEmptyParams(set.param2),
    )
  );
}

function hidCode(page: number, id: number): string {
  return `K${page}:${id}`;
}

function hidBinding(
  behaviorId: number,
  page: number,
  id: number,
): BehaviorBinding {
  return {
    behaviorId,
    param1: hid_usage_from_page_and_id(page, id),
    param2: 0,
  };
}

function hidTitle(page: number, id: number, fallback: string): string {
  return hid_usage_get_label(page, id) || fallback;
}

function makeEntry(
  partial: Omit<PaletteEntry, "searchText"> & { searchText?: string },
): PaletteEntry {
  return {
    ...partial,
    searchText:
      partial.searchText ||
      [partial.label, partial.title, partial.code].filter(Boolean).join(" "),
  };
}

function layerPrefix(displayName: string): string {
  const name = normalizeName(displayName);
  if (name.includes("momentary")) {
    return "MO";
  }
  if (name.includes("toggle layer")) {
    return "TG";
  }
  if (name === "to layer" || name.startsWith("to layer")) {
    return "TO";
  }
  if (name.includes("layer tap") || name.includes("layer-tap")) {
    return "LT";
  }
  return shortenHeader(displayName) || displayName;
}

function categoryForBehavior(
  behavior: GetBehaviorDetailsResponse,
): PaletteCategoryId {
  const name = normalizeName(behavior.displayName);
  if (name.includes("mouse")) {
    return "mouse";
  }
  if (name.includes("macro")) {
    return "macro";
  }
  if (
    name.includes("layer") ||
    name.includes("mo ") ||
    isLayerOnly(behavior)
  ) {
    return "layers";
  }
  return "special";
}

export function buildPaletteCatalog(
  behaviors: GetBehaviorDetailsResponse[],
  layers: { id: number; name: string }[],
): PaletteCatalog {
  const buckets: Record<PaletteCategoryId, PaletteEntry[]> = {
    basic: [],
    iso: [],
    modifiers: [],
    media: [],
    mouse: [],
    macro: [],
    layers: [],
    special: [],
  };
  const entriesByCode: Record<string, PaletteEntry> = {};
  const placed = new Set<number>();

  const keyPress =
    findBehavior(behaviors, ["Key Press", "Keypress"]) ||
    behaviors.find(
      (behavior) =>
        isHidOnly(behavior) && /key\s*press/i.test(behavior.displayName),
    );
  const stickyKey = findBehavior(behaviors, ["Sticky Key", "Sticky Keys"]);
  const noneBehavior = findBehavior(behaviors, ["None", "No Action"]);
  const transparentBehavior = findBehavior(behaviors, [
    "Transparent",
    "Trans",
  ]);

  const add = (entry: PaletteEntry) => {
    buckets[entry.category].push(entry);
    if (entry.code) {
      entriesByCode[entry.code] = entry;
    }
  };

  if (keyPress) {
    placed.add(keyPress.id);

    for (const key of BASIC_LAYOUT.keys) {
      if (key.code === "NONE" || key.code === "TRANS") {
        continue;
      }

      const [, idText] = key.code.split(":");
      const id = Number(idText);
      add(
        makeEntry({
          id: `basic-${key.code}`,
          category: "basic",
          label: key.label,
          title: hidTitle(7, id, key.label),
          code: key.code,
          binding: hidBinding(keyPress.id, 7, id),
        }),
      );
    }

    if (noneBehavior) {
      placed.add(noneBehavior.id);
      add(
        makeEntry({
          id: "basic-none",
          category: "basic",
          label: "None",
          title: "None",
          code: "NONE",
          binding: { behaviorId: noneBehavior.id, param1: 0, param2: 0 },
        }),
      );
    }

    if (transparentBehavior) {
      placed.add(transparentBehavior.id);
      add(
        makeEntry({
          id: "basic-trans",
          category: "basic",
          label: "▽",
          title: "Transparent",
          code: "TRANS",
          binding: {
            behaviorId: transparentBehavior.id,
            param1: 0,
            param2: 0,
          },
        }),
      );
    }

    for (const key of ISO_JIS_KEYS) {
      add(
        makeEntry({
          id: `iso-${key.id}`,
          category: "iso",
          label: key.label,
          title: key.title,
          code: hidCode(7, key.id),
          binding: hidBinding(keyPress.id, 7, key.id),
        }),
      );
    }

    for (const key of MODIFIER_KEYS) {
      add(
        makeEntry({
          id: `mod-${key.id}`,
          category: "modifiers",
          label: key.label,
          title: key.title,
          binding: hidBinding(keyPress.id, 7, key.id),
        }),
      );
    }

    const consumer = hid_usage_page_get_ids(12)?.UsageIds ?? [];
    for (const usage of consumer) {
      if (usage.Id < 4) {
        continue;
      }

      const label =
        hid_usage_get_label(12, usage.Id)?.replace(/^Consumer /, "") ||
        usage.Name;
      add(
        makeEntry({
          id: `media-${usage.Id}`,
          category: "media",
          label,
          title: usage.Name,
          binding: hidBinding(keyPress.id, 12, usage.Id),
        }),
      );
    }
  } else {
    if (noneBehavior && metadataIsNoParam(noneBehavior.metadata)) {
      placed.add(noneBehavior.id);
      add(
        makeEntry({
          id: "basic-none",
          category: "basic",
          label: "None",
          title: "None",
          code: "NONE",
          binding: { behaviorId: noneBehavior.id, param1: 0, param2: 0 },
        }),
      );
    }

    if (
      transparentBehavior &&
      metadataIsNoParam(transparentBehavior.metadata)
    ) {
      placed.add(transparentBehavior.id);
      add(
        makeEntry({
          id: "basic-trans",
          category: "basic",
          label: "▽",
          title: "Transparent",
          code: "TRANS",
          binding: {
            behaviorId: transparentBehavior.id,
            param1: 0,
            param2: 0,
          },
        }),
      );
    }
  }

  if (stickyKey && isHidOnly(stickyKey)) {
    placed.add(stickyKey.id);
    for (const key of MODIFIER_KEYS) {
      add(
        makeEntry({
          id: `sticky-${key.id}`,
          category: "modifiers",
          label: `SK ${key.label}`,
          title: `Sticky ${key.title}`,
          binding: hidBinding(stickyKey.id, 7, key.id),
        }),
      );
    }

    add(
      makeEntry({
        id: `behavior-${stickyKey.id}`,
        category: "modifiers",
        label: stickyKey.displayName,
        title: stickyKey.displayName,
        behavior: stickyKey,
      }),
    );
  }

  for (const behavior of behaviors) {
    if (placed.has(behavior.id)) {
      continue;
    }

    if (metadataIsNoParam(behavior.metadata)) {
      placed.add(behavior.id);
      const category =
        behavior === noneBehavior || behavior === transparentBehavior
          ? "basic"
          : categoryForBehavior(behavior);
      add(
        makeEntry({
          id: `behavior-${behavior.id}`,
          category,
          label: shortenHeader(behavior.displayName) || behavior.displayName,
          title: behavior.displayName,
          binding: { behaviorId: behavior.id, param1: 0, param2: 0 },
        }),
      );
      continue;
    }

    if (isLayerOnly(behavior)) {
      placed.add(behavior.id);
      const prefix = layerPrefix(behavior.displayName);
      for (const [index, layer] of layers.entries()) {
        const layerLabel = layer.name || index.toLocaleString();
        add(
          makeEntry({
            id: `layer-${behavior.id}-${layer.id}`,
            category: "layers",
            label: `${prefix}(${index})`,
            title: `${behavior.displayName} ${layerLabel}`,
            binding: {
              behaviorId: behavior.id,
              param1: layer.id,
              param2: 0,
            },
          }),
        );
      }
      continue;
    }

    if (isConstantOnly(behavior)) {
      placed.add(behavior.id);
      const category = categoryForBehavior(behavior);
      const seen = new Set<number>();
      for (const set of behavior.metadata) {
        for (const value of set.param1) {
          if (value.constant === undefined || seen.has(value.constant)) {
            continue;
          }
          seen.add(value.constant);
          add(
            makeEntry({
              id: `const-${behavior.id}-${value.constant}`,
              category,
              label: value.name || `${behavior.displayName} ${value.constant}`,
              title: `${behavior.displayName}: ${value.name}`,
              binding: {
                behaviorId: behavior.id,
                param1: value.constant,
                param2: 0,
              },
            }),
          );
        }
      }
      continue;
    }

    placed.add(behavior.id);
    add(
      makeEntry({
        id: `behavior-${behavior.id}`,
        category: categoryForBehavior(behavior),
        label: shortenHeader(behavior.displayName) || behavior.displayName,
        title: behavior.displayName,
        behavior,
      }),
    );
  }

  return {
    categories: CATEGORY_ORDER.filter((id) => buckets[id].length > 0).map(
      (id) => ({
        id,
        label: CATEGORY_LABELS[id],
        entries: buckets[id],
      }),
    ),
    entriesByCode,
  };
}

export function searchPaletteEntries(
  catalog: PaletteCatalog,
  query: string,
): PaletteEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return [];
  }

  const seen = new Set<string>();
  const results: PaletteEntry[] = [];
  for (const category of catalog.categories) {
    for (const entry of category.entries) {
      if (seen.has(entry.id)) {
        continue;
      }
      if (entry.searchText.toLowerCase().includes(needle)) {
        seen.add(entry.id);
        results.push(entry);
      }
    }
  }
  return results;
}
