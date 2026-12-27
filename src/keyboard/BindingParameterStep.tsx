import { useMemo, useState } from "react";
import type {
  BehaviorBindingParametersSet,
  BehaviorParameterValueDescription,
  GetBehaviorDetailsResponse,
} from "@zmkfirmware/zmk-studio-ts-client/behaviors";
import type { BehaviorBinding } from "@zmkfirmware/zmk-studio-ts-client/keymap";
import { BehaviorParametersPicker } from "../behaviors/BehaviorParametersPicker";
import { validateValue } from "../behaviors/parameters";

export interface BindingParameterStepProps {
  behavior: GetBehaviorDetailsResponse;
  layers: { id: number; name: string }[];
  onConfirm: (binding: BehaviorBinding) => void;
  onCancel: () => void;
}

function validateBinding(
  metadata: BehaviorBindingParametersSet[],
  layerIds: number[],
  param1?: number,
  param2?: number,
): boolean {
  if (
    (param1 === undefined || param1 === 0) &&
    metadata.every((set) => !set.param1 || set.param1.length === 0)
  ) {
    return true;
  }

  const matchingSet = metadata.find((set) =>
    validateValue(layerIds, param1, set.param1),
  );

  if (!matchingSet) {
    return false;
  }

  return validateValue(layerIds, param2, matchingSet.param2);
}

function defaultParamValue(
  values: BehaviorParameterValueDescription[] | undefined,
  layers: { id: number; name: string }[],
): number | undefined {
  if (!values || values.length === 0) {
    return 0;
  }

  const first = values[0];
  if (first.nil) {
    return 0;
  }
  if (first.constant !== undefined) {
    return first.constant;
  }
  if (first.layerId) {
    return layers[0]?.id;
  }
  if (first.range) {
    return first.range.min;
  }

  return undefined;
}

export const BindingParameterStep = ({
  behavior,
  layers,
  onConfirm,
  onCancel,
}: BindingParameterStepProps) => {
  const [param1, setParam1] = useState<number | undefined>(() =>
    defaultParamValue(behavior.metadata[0]?.param1, layers),
  );
  const [param2, setParam2] = useState<number | undefined>(() =>
    defaultParamValue(behavior.metadata[0]?.param2, layers),
  );
  const layerIds = useMemo(() => layers.map((layer) => layer.id), [layers]);
  const valid = validateBinding(behavior.metadata, layerIds, param1, param2);

  return (
    <div className="flex h-full flex-col gap-3 bg-base-200 p-3">
      <div className="text-sm font-semibold">{behavior.displayName}</div>
      <BehaviorParametersPicker
        metadata={behavior.metadata}
        param1={param1}
        param2={param2}
        layers={layers}
        onParam1Changed={(value) => {
          setParam1(value);
          const matchingSet = behavior.metadata.find((set) =>
            validateValue(
              layers.map((layer) => layer.id),
              value,
              set.param1,
            ),
          );
          setParam2(defaultParamValue(matchingSet?.param2, layers));
        }}
        onParam2Changed={setParam2}
      />
      <div className="mt-auto flex justify-end gap-2">
        <button type="button" className="h-8 rounded px-3" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="h-8 rounded bg-primary px-3 text-primary-content disabled:opacity-50"
          disabled={!valid}
          onClick={() =>
            onConfirm({
              behaviorId: behavior.id,
              param1: param1 || 0,
              param2: param2 || 0,
            })
          }
        >
          Assign
        </button>
      </div>
    </div>
  );
};
