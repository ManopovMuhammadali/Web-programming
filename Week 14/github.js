// GitHub API configuration for Week 14.

export const GITHUB_USER = "ManopovMuhammadali";

const API = "https://api.github.com";

export const githubUrls = {

  // Public GitHub profile.
  profile:
    `${API}/users/${GITHUB_USER}`,

  // All public repositories, most recently updated first.
 repositories:
  `${API}/users/${GITHUB_USER}/repos?sort=updated&per_page=10`,

  // Details for one repository.
  repo: (name) =>
    `${API}/repos/${GITHUB_USER}/${encodeURIComponent(name)}`,

  // Latest commits for a repository.
  commits: (name, count = 3) =>
    `${API}/repos/${GITHUB_USER}/${encodeURIComponent(name)}/commits?per_page=${count}`,

  // Repository Explorer: search repositories by GitHub username.
  explorer: (username) =>
    `${API}/users/${encodeURIComponent(username)}/repos?type=owner&sort=updated&direction=desc&per_page=10`
};


// Format API dates consistently.
export function formatDate(value) {

  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(date);
}


// Compact numbers for repository statistics.
export function formatCount(value) {

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(Number(value) || 0);

}
