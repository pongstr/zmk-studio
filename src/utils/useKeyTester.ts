import { useCallback, useEffect, useState } from "react";
import { hidUsageLabelText } from "./keyLabels";
import { hidUsageFromKeyboardEvent } from "./hidFromKeyboardEvent";
import { normalizeHidUsage, type KeyTestState } from "./keyTester";

function isFormTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" ||
      target.tagName === "SELECT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable)
  );
}

export function useKeyTester(active: boolean) {
  const [heldUsages, setHeldUsages] = useState<Set<number>>(new Set());
  const [testedUsages, setTestedUsages] = useState<Set<number>>(new Set());
  const [lastUsage, setLastUsage] = useState<number | undefined>(undefined);

  const reset = useCallback(() => {
    setHeldUsages(new Set());
    setTestedUsages(new Set());
    setLastUsage(undefined);
  }, []);

  useEffect(() => {
    if (!active) {
      reset();
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isFormTarget(event.target)) {
        return;
      }

      const usage = hidUsageFromKeyboardEvent(event);
      event.preventDefault();
      if (typeof usage !== "number" || event.repeat) {
        return;
      }

      const normalized = normalizeHidUsage(usage);
      setLastUsage(normalized);
      setHeldUsages((current) => new Set(current).add(normalized));
      setTestedUsages((current) => new Set(current).add(normalized));
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (isFormTarget(event.target)) {
        return;
      }

      const usage = hidUsageFromKeyboardEvent(event);
      event.preventDefault();
      if (typeof usage !== "number") {
        return;
      }

      const normalized = normalizeHidUsage(usage);
      setHeldUsages((current) => {
        const next = new Set(current);
        next.delete(normalized);
        return next;
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [active, reset]);

  const stateForUsages = useCallback(
    (usages: Array<number | undefined>): KeyTestState => {
      let tested = false;

      for (const usage of usages) {
        if (typeof usage !== "number") {
          continue;
        }
        const normalized = normalizeHidUsage(usage);
        if (heldUsages.has(normalized)) {
          return "held";
        }
        if (testedUsages.has(normalized)) {
          tested = true;
        }
      }

      return tested ? "tested" : "idle";
    },
    [heldUsages, testedUsages],
  );

  const stateForPosition = useCallback(
    (position: {
      hidUsage?: number;
      matchHidUsages?: number[];
    }): KeyTestState => {
      if (position.matchHidUsages?.length) {
        return stateForUsages(position.matchHidUsages);
      }
      return stateForUsages([position.hidUsage]);
    },
    [stateForUsages],
  );

  return {
    reset,
    lastUsage,
    lastKeyLabel:
      typeof lastUsage === "number" ? hidUsageLabelText(lastUsage, 2) : "",
    testedCount: testedUsages.size,
    heldCount: heldUsages.size,
    stateForPosition,
  };
}
