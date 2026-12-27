import {
  CSSProperties,
  KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  PaletteCatalog,
  PaletteCategoryId,
  PaletteEntry,
  searchPaletteEntries,
} from "../utils/keycodeCatalog";
import {
  BASIC_LAYOUT,
  LayoutKey,
  getLayoutSize,
  wrapLayout,
} from "../utils/keycodeLayouts";

export interface KeycodePaletteProps {
  catalog: PaletteCatalog;
  disabled?: boolean;
  onSelect: (entry: PaletteEntry) => void;
}

const UNIT = 46;
const GAP = 6;

function PaletteButton({
  entry,
  label,
  disabled,
  style,
  onSelect,
  onHover,
}: {
  entry: PaletteEntry;
  label?: string;
  disabled?: boolean;
  style?: CSSProperties;
  onSelect: (entry: PaletteEntry) => void;
  onHover: (entry: PaletteEntry | null) => void;
}) {
  return (
    <button
      type="button"
      title={entry.title}
      disabled={disabled}
      style={style}
      className="flex items-center justify-center rounded-lg border-2 border-base-300 bg-base-100 px-1 text-center text-xs leading-tight text-base-content hover:-translate-y-0.5 hover:border-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
      onClick={() => onSelect(entry)}
      onMouseEnter={() => onHover(entry)}
      onMouseLeave={() => onHover(null)}
    >
      <span className="overflow-hidden text-ellipsis">
        {label ?? entry.label}
      </span>
    </button>
  );
}

function BasicLayoutView({
  catalog,
  keys,
  disabled,
  onSelect,
  onHover,
}: {
  catalog: PaletteCatalog;
  keys: LayoutKey[];
  disabled?: boolean;
  onSelect: (entry: PaletteEntry) => void;
  onHover: (entry: PaletteEntry | null) => void;
}) {
  const size = getLayoutSize(keys);
  const width = size.width * (UNIT + GAP);
  const height = size.height * (UNIT + GAP);

  return (
    <div className="relative mx-auto" style={{ width, height }}>
      {keys.map((key) => {
        const entry = catalog.entriesByCode[key.code];
        if (!entry) {
          return null;
        }

        const w = key.w ?? 1;
        const h = key.h ?? 1;
        return (
          <PaletteButton
            key={`${key.code}-${key.x}-${key.y}`}
            entry={entry}
            label={key.label || entry.label}
            disabled={disabled}
            onSelect={onSelect}
            onHover={onHover}
            style={{
              position: "absolute",
              left: key.x * (UNIT + GAP),
              top: key.y * (UNIT + GAP),
              width: w * UNIT + (w - 1) * GAP,
              height: h * UNIT + (h - 1) * GAP,
            }}
          />
        );
      })}
    </div>
  );
}

export const KeycodePalette = ({
  catalog,
  disabled,
  onSelect,
}: KeycodePaletteProps) => {
  const [selectedCategory, setSelectedCategory] = useState<PaletteCategoryId>(
    catalog.categories[0]?.id ?? "basic",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [hoverEntry, setHoverEntry] = useState<PaletteEntry | null>(null);
  const [wrapBasic, setWrapBasic] = useState(false);
  const layoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!catalog.categories.some((category) => category.id === selectedCategory)) {
      setSelectedCategory(catalog.categories[0]?.id ?? "basic");
    }
  }, [catalog, selectedCategory]);

  useEffect(() => {
    const node = layoutRef.current;
    if (!node) {
      return;
    }

    const update = () => {
      const needed = getLayoutSize(BASIC_LAYOUT.keys).width * (UNIT + GAP);
      setWrapBasic(node.clientWidth < needed);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const searchResults = useMemo(
    () => searchPaletteEntries(catalog, searchQuery),
    [catalog, searchQuery],
  );

  const activeCategory = catalog.categories.find(
    (category) => category.id === selectedCategory,
  );

  const basicKeys = wrapBasic ? wrapLayout(BASIC_LAYOUT) : BASIC_LAYOUT.keys;

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && searchResults[0]) {
      event.preventDefault();
      onSelect(searchResults[0]);
    } else if (event.key === "Escape") {
      setSearchQuery("");
    }
  };

  const renderGrid = (entries: PaletteEntry[]) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-2">
      {entries.map((entry) => (
        <PaletteButton
          key={entry.id}
          entry={entry}
          disabled={disabled}
          onSelect={onSelect}
          onHover={setHoverEntry}
          style={{ minHeight: UNIT }}
        />
      ))}
    </div>
  );

  return (
    <div className="flex h-full min-h-0 flex-col bg-base-200">
      <div className="flex min-h-0 flex-1">
        <div className="flex w-28 shrink-0 flex-col gap-1 overflow-auto border-r border-base-300 p-2">
          <div className="px-1 pb-1 text-xs font-semibold tracking-wide">
            KEYMAP
          </div>
          {catalog.categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`rounded px-2 py-1 text-left text-xs ${
                selectedCategory === category.id && !searchQuery.trim()
                  ? "bg-base-100 font-semibold"
                  : "hover:bg-base-300"
              }`}
              onClick={() => {
                setSelectedCategory(category.id);
                setSearchQuery("");
              }}
            >
              {category.label}
            </button>
          ))}
        </div>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex justify-end p-2">
            <input
              className="text-sm h-8 w-56 max-w-full rounded border border-base-300 bg-base-100 px-2"
              placeholder="Search keycodes"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
          </div>
          <div ref={layoutRef} className="min-h-0 flex-1 overflow-auto px-3 pb-3">
            {searchQuery.trim() ? (
              searchResults.length > 0 ? (
                renderGrid(searchResults)
              ) : (
                <p className="text-sm p-3 text-center opacity-70">
                  No matching keycodes
                </p>
              )
            ) : activeCategory?.id === "basic" ? (
              <BasicLayoutView
                catalog={catalog}
                keys={basicKeys}
                disabled={disabled}
                onSelect={onSelect}
                onHover={setHoverEntry}
              />
            ) : (
              renderGrid(activeCategory?.entries ?? [])
            )}
          </div>
        </div>
      </div>
      <div className="h-6 truncate border-t border-base-300 px-3 text-xs leading-6 opacity-80">
        {hoverEntry
          ? `${hoverEntry.title}${
              hoverEntry.behavior ? " · needs parameters" : ""
            }`
          : disabled
            ? "Select a key on the keyboard, then click a keycode"
            : ""}
      </div>
    </div>
  );
};
