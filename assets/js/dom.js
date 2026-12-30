const $ = id => document.getElementById(id);

export const video = $("video");
export const canvas = $("canvas");
export const ctx = canvas.getContext("2d");
export const startScreen = $("start");
export const startBtn = $("startBtn");
export const recBtn = $("recBtn");
export const statusEl = $("status");
export const fpsEl = $("fps");
export const handsEl = $("hands");
export const audioStateEl = $("audioState");
export const modeButtons = document.querySelectorAll("#bar [data-mode]");
const logEl = $("log");

export function log(text, cls) {
  const div = document.createElement("div");
  div.textContent = text;
  if (cls) div.className = cls;
  logEl.prepend(div);
  while (logEl.children.length > 10) logEl.lastChild.remove();
}
