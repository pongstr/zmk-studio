import { PropsWithChildren } from "react";
import { shortenHeader } from "../utils/keyLabels";
import {
  classifyKeyRole,
  getKeycapTheme,
  roleColors,
  selectedKeyColors,
  type KeycapTheme,
} from "../utils/keycapThemes";
import { testColorsForState, type KeyTestState } from "../utils/keyTester";

interface KeyProps {
  selected?: boolean;
  width: number;
  height: number;
  oneU: number;
  header?: string;
  hidUsage?: number;
  behaviorName?: string;
  theme?: KeycapTheme | string;
  testState?: KeyTestState;
  hoverZoom?: boolean;
  onClick?: () => void;
}

export const Key = ({
  selected = false,
  width,
  height,
  oneU,
  header,
  hidUsage,
  behaviorName,
  theme,
  testState,
  hoverZoom = true,
  onClick,
  children,
}: PropsWithChildren<KeyProps>) => {
  const pixelWidth = width * oneU - 2;
  const pixelHeight = height * oneU - 2;
  const resolvedTheme =
    typeof theme === "string" ? getKeycapTheme(theme) : theme;
  const role = classifyKeyRole(hidUsage, behaviorName || header);
  const testColors = testColorsForState(testState);
  const colors = testColors
    ? testColors
    : resolvedTheme
      ? selected
        ? selectedKeyColors(resolvedTheme, role)
        : roleColors(resolvedTheme, role)
      : undefined;
  const testing = typeof testState === "string";
  const hoverClass =
    testing || !hoverZoom
      ? ""
      : "hover:scale-125 hover:shadow-xl hover:ring-1 hover:ring-gray-300";
  const colorClass = colors
    ? testing || selected
      ? ""
      : "hover:brightness-110"
    : selected
      ? "bg-primary text-primary-content"
      : "bg-base-100 text-base-content";

  return (
    <button
      className={`group relative flex cursor-pointer items-center justify-center rounded transition-all ${hoverClass} ${colorClass}`}
      style={{
        width: `${pixelWidth}px`,
        height: `${pixelHeight}px`,
        backgroundColor: colors?.c,
        color: colors?.t,
      }}
      data-test-state={testState}
      onClick={onClick}
    >
      <div
        className={`absolute left-1/2 top-1 -translate-x-1/2 text-nowrap text-center text-xs font-light opacity-80 ${
          colors
            ? ""
            : selected
              ? "text-primary-content"
              : "text-base-content"
        }`}
        style={colors ? { color: colors.t } : undefined}
      >
        {shortenHeader(header)}
      </div>
      {children}
    </button>
  );
};
