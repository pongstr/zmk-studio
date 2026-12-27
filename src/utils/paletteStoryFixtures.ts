import type { GetBehaviorDetailsResponse } from "@zmkfirmware/zmk-studio-ts-client/behaviors";

export const STORY_LAYERS = [
  { id: 0, name: "Base" },
  { id: 1, name: "Num" },
  { id: 2, name: "Nav" },
];

export const STORY_BEHAVIORS: GetBehaviorDetailsResponse[] = [
  {
    id: 1,
    displayName: "Key Press",
    metadata: [
      {
        param1: [
          { name: "Key", hidUsage: { keyboardMax: 255, consumerMax: 255 } },
        ],
        param2: [],
      },
    ],
  },
  {
    id: 2,
    displayName: "Transparent",
    metadata: [{ param1: [], param2: [] }],
  },
  {
    id: 3,
    displayName: "None",
    metadata: [{ param1: [], param2: [] }],
  },
  {
    id: 4,
    displayName: "Momentary Layer",
    metadata: [
      {
        param1: [{ name: "Layer", layerId: {} }],
        param2: [],
      },
    ],
  },
  {
    id: 5,
    displayName: "Toggle Layer",
    metadata: [
      {
        param1: [{ name: "Layer", layerId: {} }],
        param2: [],
      },
    ],
  },
  {
    id: 6,
    displayName: "Layer-Tap",
    metadata: [
      {
        param1: [{ name: "Layer", layerId: {} }],
        param2: [
          { name: "Key", hidUsage: { keyboardMax: 255, consumerMax: 255 } },
        ],
      },
    ],
  },
  {
    id: 7,
    displayName: "Sticky Key",
    metadata: [
      {
        param1: [
          { name: "Key", hidUsage: { keyboardMax: 255, consumerMax: 255 } },
        ],
        param2: [],
      },
    ],
  },
  {
    id: 8,
    displayName: "Bootloader",
    metadata: [{ param1: [], param2: [] }],
  },
  {
    id: 9,
    displayName: "Bluetooth",
    metadata: [
      {
        param1: [
          { name: "Clear", constant: 0 },
          { name: "Select", constant: 1 },
        ],
        param2: [],
      },
      {
        param1: [{ name: "Select", constant: 1 }],
        param2: [{ name: "Profile", range: { min: 0, max: 4 } }],
      },
    ],
  },
];
