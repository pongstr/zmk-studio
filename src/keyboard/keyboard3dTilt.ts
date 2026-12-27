export const DEFAULT_TILT_PITCH = 0.48;
export const DEFAULT_TILT_YAW = 0;
export const TILT_PITCH_MIN = 0.12;
export const TILT_PITCH_MAX = 1.05;
export const TILT_YAW_MIN = -0.7;
export const TILT_YAW_MAX = 0.7;
export const TILT_DRAG_SENSITIVITY = 0.005;
export const TILT_DRAG_CLICK_THRESHOLD = 5;

export function clampTiltPitch(value: number): number {
  return Math.min(TILT_PITCH_MAX, Math.max(TILT_PITCH_MIN, value));
}

export function clampTiltYaw(value: number): number {
  return Math.min(TILT_YAW_MAX, Math.max(TILT_YAW_MIN, value));
}

export function deserializeTiltPitch(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? clampTiltPitch(parsed) : DEFAULT_TILT_PITCH;
}

export function deserializeTiltYaw(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? clampTiltYaw(parsed) : DEFAULT_TILT_YAW;
}
