import { REPO, REPO_STATS_CACHE_MS } from "./config.js";

const CACHE_KEY = "air-strings-repo-stats";

// Unauthenticated GitHub API calls are limited to 60 an hour per IP, so cache the counts.
async function fetchRepoStats() {
  const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
  if (cached && Date.now() - cached.at < REPO_STATS_CACHE_MS) return cached;
  const res = await fetch(`https://api.github.com/repos/${REPO}`);
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const { stargazers_count: stars, forks_count: forks } = await res.json();
  const stats = { stars, forks, at: Date.now() };
  localStorage.setItem(CACHE_KEY, JSON.stringify(stats));
  return stats;
}

const compact = new Intl.NumberFormat("en", { notation: "compact" });

// A zero count is weak social proof, so counts only appear once they are above zero.
export async function showRepoStats() {
  try {
    const stats = await fetchRepoStats();
    for (const el of document.querySelectorAll("[data-repo-count]")) {
      const n = stats[el.dataset.repoCount];
      if (!n) continue;
      el.textContent = compact.format(n);
      el.hidden = false;
    }
  } catch (err) {
    console.warn("Could not load GitHub stats:", err.message);
  }
}
