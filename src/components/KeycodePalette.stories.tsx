import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { useMemo, useState } from "react";
import { BehaviorBindingPicker } from "./BehaviorBindingPicker";
import { BindingParameterStep } from "./BindingParameterStep";
import { KeycodePalette } from "./KeycodePalette";
import { LayerBar } from "./LayerBar";
import {
  buildPaletteCatalog,
  type PaletteEntry,
} from "../utils/keycodeCatalog";
import { STORY_BEHAVIORS, STORY_LAYERS } from "../utils/paletteStoryFixtures";
import type { GetBehaviorDetailsResponse } from "@zmkfirmware/zmk-studio-ts-client/behaviors";
import type { BehaviorBinding } from "@zmkfirmware/zmk-studio-ts-client/keymap";

const meta = {
  title: "Keyboard/KeycodePalette",
  component: KeycodePalette,
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
  args: {
    onSelect: fn(),
  },
} satisfies Meta<typeof KeycodePalette>;

export default meta;
type Story = StoryObj<typeof meta>;

const catalog = buildPaletteCatalog(STORY_BEHAVIORS, STORY_LAYERS);

export const Basic: Story = {
  args: {
    catalog,
  },
  render: (args) => (
    <div className="h-[32rem] bg-base-300">
      <KeycodePalette {...args} />
    </div>
  ),
};

export const NoKeySelected: Story = {
  args: {
    catalog,
    disabled: true,
  },
  render: (args) => (
    <div className="h-[32rem] bg-base-300">
      <KeycodePalette {...args} />
    </div>
  ),
};

function AssignmentDemo() {
  const palette = useMemo(
    () => buildPaletteCatalog(STORY_BEHAVIORS, STORY_LAYERS),
    [],
  );
  const [selected, setSelected] = useState<number | undefined>(0);
  const [layer, setLayer] = useState(0);
  const [pending, setPending] = useState<
    GetBehaviorDetailsResponse | undefined
  >(undefined);
  const [bindings, setBindings] = useState<string[]>(["A", "B", "C", "D"]);
  const [selectedBindings, setSelectedBindings] = useState([
    { behaviorId: 1, param1: 458756, param2: 0 },
    { behaviorId: 1, param1: 458757, param2: 0 },
    { behaviorId: 1, param1: 458758, param2: 0 },
    { behaviorId: 1, param1: 458759, param2: 0 },
  ]);

  const assign = (label: string) => {
    if (selected === undefined) {
      return;
    }
    setBindings((current) =>
      current.map((value, index) => (index === selected ? label : value)),
    );
    setPending(undefined);
    setSelected(selected === bindings.length - 1 ? undefined : selected + 1);
  };

  const onSelect = (entry: PaletteEntry) => {
    if (selected === undefined) {
      return;
    }
    if (entry.binding) {
      assign(entry.label);
      return;
    }
    if (entry.behavior) {
      setPending(entry.behavior);
    }
  };

  return (
    <div className="grid h-screen grid-rows-[auto_1fr_minmax(16rem,38%)] bg-base-300">
      <LayerBar
        layers={STORY_LAYERS}
        selectedLayerIndex={layer}
        onLayerClicked={setLayer}
        canAdd
        canRemove
      />
      <div className="flex items-center justify-center gap-2">
        {bindings.map((label, index) => (
          <button
            key={index}
            type="button"
            className={`size-16 rounded border ${
              selected === index
                ? "bg-primary/20 border-primary"
                : "bg-base-100"
            }`}
            onClick={() => {
              setSelected(index);
              setPending(undefined);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex min-h-0 flex-col gap-2 overflow-hidden bg-base-200 p-2">
        {selected !== undefined && (
          <BehaviorBindingPicker
            binding={selectedBindings[selected]}
            behaviors={STORY_BEHAVIORS}
            layers={STORY_LAYERS}
            onBindingChanged={(binding) => {
              const behavior = STORY_BEHAVIORS.find(
                (item) => item.id === binding.behaviorId,
              );
              setSelectedBindings((current) =>
                current.map((value, index) =>
                  index === selected ? binding : value,
                ),
              );
              setBindings((current) =>
                current.map((value, index) =>
                  index === selected
                    ? behavior?.displayName || value
                    : value,
                ),
              );
            }}
          />
        )}
        <div className="min-h-0 flex-1 overflow-hidden">
          {pending ? (
            <BindingParameterStep
              behavior={pending}
              layers={STORY_LAYERS}
              onConfirm={(binding: BehaviorBinding) => {
                const usage = binding.param2 || binding.param1;
                assign(
                  `${pending.displayName} ${binding.param1}${
                    usage === binding.param1 ? "" : `/${binding.param2}`
                  }`,
                );
              }}
              onCancel={() => setPending(undefined)}
            />
          ) : (
            <KeycodePalette
              catalog={palette}
              disabled={selected === undefined}
              onSelect={onSelect}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export const AssignmentFlow: Story = {
  args: {
    catalog,
  },
  render: () => <AssignmentDemo />,
};

export const LayerTapParameters: Story = {
  args: {
    catalog,
  },
  render: () => (
    <div className="h-80 bg-base-300">
      <BindingParameterStep
        behavior={STORY_BEHAVIORS[5]}
        layers={STORY_LAYERS}
        onConfirm={fn()}
        onCancel={fn()}
      />
    </div>
  ),
};
