import { NO_HAND_HINT_MS } from "./config.js";
import { setVolume } from "./audio.js";
import {
  coachEl, fsBtn, helpBtn, helpDialog, hud, sensitivityInput, settingsBtn, settingsPanel,
  startBtn, statsInput, statusEl, stepsEl, toastEl, volumeInput,
} from "./dom.js";
import { saveSettings, settings } from "./settings.js";

let toastTimer = 0;

export function toast(text, ms = 3500) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
}

// ---------- start screen ----------

export function showStep(name) {
  stepsEl.hidden = false;
  statusEl.textContent = "";
  statusEl.classList.remove("error");
  const steps = [...stepsEl.children];
  const current = steps.findIndex(li => li.dataset.step === name);
  steps.forEach((li, i) => {
    li.classList.toggle("done", i < current);
    li.classList.toggle("active", i === current);
  });
}

export function showStartError(message) {
  stepsEl.hidden = true;
  statusEl.textContent = message;
  statusEl.classList.add("error");
  startBtn.textContent = "Try again";
  startBtn.disabled = false;
}

// ---------- coaching ----------

let lastHandSeen = 0;

export function updateCoach(handCount, now) {
  if (handCount) lastHandSeen = now;
  const show = now - lastHandSeen > NO_HAND_HINT_MS;
  if (coachEl.hidden === show) coachEl.hidden = !show;
}

// ---------- settings, help, fullscreen ----------

export function toggleSettings(open = settingsPanel.hidden) {
  settingsPanel.hidden = !open;
  settingsBtn.setAttribute("aria-expanded", String(open));
}

function setStats(on) {
  settings.stats = on;
  statsInput.checked = on;
  hud.hidden = !on;
  saveSettings();
}

export const toggleStats = () => setStats(!settings.stats);

export function toggleHelp() {
  if (helpDialog.open) helpDialog.close();
  else helpDialog.showModal();
}

export function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => toast("Fullscreen is not available here."));
}

export function initControls() {
  volumeInput.value = settings.volume;
  sensitivityInput.value = settings.sensitivity;
  statsInput.checked = settings.stats;
  hud.hidden = !settings.stats;
  fsBtn.hidden = !document.fullscreenEnabled;

  volumeInput.addEventListener("input", () => {
    settings.volume = Number(volumeInput.value);
    setVolume(settings.volume);
    saveSettings();
  });
  sensitivityInput.addEventListener("input", () => {
    settings.sensitivity = Number(sensitivityInput.value);
    saveSettings();
  });
  statsInput.addEventListener("change", () => setStats(statsInput.checked));

  settingsBtn.addEventListener("click", () => toggleSettings());
  document.addEventListener("pointerdown", e => {
    if (!settingsPanel.hidden && !settingsPanel.contains(e.target) && !settingsBtn.contains(e.target)) toggleSettings(false);
  });

  helpBtn.addEventListener("click", toggleHelp);
  helpDialog.addEventListener("click", e => {
    if (e.target === helpDialog) helpDialog.close();   // click on the backdrop
  });
  fsBtn.addEventListener("click", toggleFullscreen);
}
