// Lit les dépôts publics GitHub au moment du build (npm run build).
// - ignore les forks et les dépôts archivés
// - ignore les dépôts listés dans profile.hiddenRepos
// - si l'API ne répond pas, le build continue avec une liste vide
import { profile } from '../data/profile.js';

let cache;

export function getRepos() {
  cache ??= fetchRepos();
  return cache;
}

async function fetchRepos() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'portfolio-build',
  };
  // Dans la GitHub Action, un jeton est fourni : il évite les limites de l'API.
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const all = [];
  try {
    for (let page = 1; page <= 10; page++) {
      const url = `https://api.github.com/users/${profile.githubUser}/repos?type=owner&sort=pushed&per_page=100&page=${page}`;
      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error(`GitHub API ${res.status} ${res.statusText}`);
      const batch = await res.json();
      all.push(...batch);
      if (batch.length < 100) break;
    }
  } catch (err) {
    console.warn(`[github] Impossible de lire les dépôts : ${err.message}`);
    return [];
  }

  const hidden = new Set(profile.hiddenRepos.map((n) => n.toLowerCase()));
  return all
    .filter((r) => !r.fork && !r.archived && !r.private && !hidden.has(r.name.toLowerCase()))
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
    .map((r) => ({
      name: r.name,
      description: r.description,
      url: r.html_url,
      homepage: r.homepage,
      language: r.language,
      stars: r.stargazers_count,
      pushedAt: r.pushed_at,
      topics: r.topics ?? [],
    }));
}
