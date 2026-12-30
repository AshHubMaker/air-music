import { DEFAULT_SETTINGS, MODES, SPEED_AT_HIGH_SENSITIVITY, SPEED_AT_LOW_SENSITIVITY } from "./config.js";

const STORAGE_KEY = "air-strings:settings";

const clamp01 = (value, fallback) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback);

// localStorage can be unavailable (private mode) or hold stale data, so every field is validated.
function load() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {}
  return {
    volume: clamp01(saved.volume, DEFAULT_SETTINGS.volume),
    sensitivity: clamp01(saved.sensitivity, DEFAULT_SETTINGS.sensitivity),
    stats: typeof saved.stats === "boolean" ? saved.stats : DEFAULT_SETTINGS.stats,
    mode: MODES.includes(saved.mode) ? saved.mode : DEFAULT_SETTINGS.mode,
  };
}

export const settings = load();

export function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {}
}

export const minSpeed = () =>
  SPEED_AT_LOW_SENSITIVITY - settings.sensitivity * (SPEED_AT_LOW_SENSITIVITY - SPEED_AT_HIGH_SENSITIVITY);
