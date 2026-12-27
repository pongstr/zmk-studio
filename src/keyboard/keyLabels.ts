import BehaviorShortNames from "./behavior-short-names.json";
import {
  hid_usage_get_labels,
  hid_usage_page_and_id_from_usage,
} from "../hid-usages";

interface BehaviorShortName {
  short?: string;
}

const MAX_HEADER_LENGTH = 9;
const shortNames: Record<string, BehaviorShortName> = BehaviorShortNames;

export const shortenHeader = (header: string | undefined) => {
  if (typeof header === "undefined") {
    return "";
  }
  // Empty string is a valid header for behaviors where we don't want to see a header, which is falsy
  // So we use an undefined check here
  if (typeof shortNames[header]?.short !== "undefined") {
    return shortNames[header].short;
  } else if (header.length > MAX_HEADER_LENGTH) {
    const words = header.split(/[\s,-]+/);
    const lettersPerWord = Math.trunc(MAX_HEADER_LENGTH / words.length);
    return words.map((word) => word.substring(0, lettersPerWord)).join("");
  } else {
    return header;
  }
};

function removeHidPrefix(s?: string) {
  return s?.replace(/^Keyboard /, "");
}

export function hidUsageLabelText(hid_usage: number, keyWidth = 1): string {
  const [rawPage, id] = hid_usage_page_and_id_from_usage(hid_usage);

  // TODO: Do something with implicit mods!
  const page = rawPage & 0xff;

  const labels = hid_usage_get_labels(page, id);
  const short = removeHidPrefix(labels.short) || "";
  const med = removeHidPrefix(labels.med || labels.short) || short;
  const long = removeHidPrefix(labels.long || labels.med || labels.short) || med;

  if (keyWidth >= 2) {
    return long;
  }
  if (keyWidth >= 1.25) {
    return med;
  }
  return short;
}
