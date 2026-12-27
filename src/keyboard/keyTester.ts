import {
  hid_usage_from_page_and_id,
  hid_usage_page_and_id_from_usage,
} from "../hid-usages";

export type KeyTestState = "idle" | "tested" | "held";

export const TEST_HELD_COLORS = { c: "#ef4444", t: "#ffffff" };
export const TEST_TESTED_COLORS = { c: "#b91c1c", t: "#ffffff" };

export function normalizeHidUsage(usage: number): number {
  const [page, id] = hid_usage_page_and_id_from_usage(usage);
  return hid_usage_from_page_and_id(page & 0xff, id);
}

export function testColorsForState(state: KeyTestState | undefined) {
  if (state === "held") {
    return TEST_HELD_COLORS;
  }
  if (state === "tested") {
    return TEST_TESTED_COLORS;
  }
  return undefined;
}
