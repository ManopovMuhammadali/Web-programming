import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import htm from "htm";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  Outlet,
  useParams
} from "react-router-dom";

import useFetch from "./hooks/useFetch.js";

import {
  GITHUB_USER,
  githubUrls,
  formatDate,
  formatCount
} from "./github.js";

import {
  projects as featuredProjects
} from "../Week%2013/react-router/data.js";


const html = htm.bind(React.createElement);

const basename = new URL(".", import.meta.url)
  .pathname.replace(/\/$/, "");


// Reusable instructional code samples.
const effectCode = [
  "useEffect(() => {",
  "  async function load() {",
  "    await fetch(url);",
  "  }",
  "",
  "  load();",
  "  return () => controller.abort();",
  "}, []);"
].join("\n");


const parseCode = [
  "const response = await fetch(url);",
  "const data = await response.json();",
  "",
  "// response.json() returns a Promise."
].join("\n");


const statusCode = [
  "if (!response.ok) {",
  "  throw new Error('HTTP ' + response.status);",
  "}",
  "",
  "const type = response.headers.get('content-type');",
  "",
  "if (!type?.includes('application/json')) {",
  "  throw new Error('Expected JSON');",
  "}",
  "",
  "const data = await response.json();"
].join("\n");


// ======================================================
// SHARED COMPONENTS
// ======================================================

function FetchState({ loading, error, label = "data" }) {

  return html`
    <div className="fetch-state" aria-live="polite">

      ${loading && html`
        <p className="loading-message">
          <span className="spinner" aria-hidden="true"></span>
          Loading ${label}...
        </p>
      `}

      ${error && html`
        <div className="error-message" role="alert">
          <strong>Something went wrong.</strong>
          <p>${error}</p>
        </div>
      `}

    </div>
  `;
}


function StatCard({ label, value }) {

  return html`
    <article className="stat-card">
      <span>${label}</span>
      <strong>${value}</strong>
    </article>
  `;
}


function Layout() {

  return html`
    <div className="app-shell">

      <header className="topbar">

        <div className="nav-inner">

          <${Link} to="/" className="brand">
            MM<span>.</span>
            <small>WEEK 14 / API INTEGRATION</small>
          </${Link}>


          <nav className="nav-links" aria-label="Main navigation">

            <${NavLink}
              to="/"
              end
              className=${({ isActive }) =>
                isActive ? "active" : ""}
            >
              Home
            </${NavLink}>


            <${NavLink}
              to="/about"
              className=${({ isActive }) =>
                isActive ? "active" : ""}
            >
              About
            </${NavLink}>


            <${NavLink}
              to="/projects"
              className=${({ isActive }) =>
                isActive ? "active" : ""}
            >
              Projects
            </${NavLink}>


            <${NavLink}
              to="/practice"
              className=${({ isActive }) =>
                isActive ? "active" : ""}
            >
              Practice
            </${NavLink}>

          </nav>


          <a
            className="github-top-link"
            href="https://github.com/ManopovMuhammadali"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub ↗
          </a>

        </div>

      </header>


      <main className="main-container" id="main">
        <${Outlet}/>
      </main>


      <footer className="footer">

        <div className="footer-inner">

          <div>
            <strong>MM<span>.</span></strong>
            <p>Building useful digital experiences.</p>
          </div>

          <div>
            <p>Week 14 · Web Programming</p>
            <a href="/Web-programming/">Main portfolio ↗</a>
          </div>

        </div>

        <p className="footer-bottom">
          © 2026 Muhammadali Manopov · Gachon University
        </p>

      </footer>

    </div>
  `;
}


// ======================================================
// GITHUB PROFILE
// ======================================================

function ProfileCard({ profile }) {

  if (!profile) return null;

  return html`
    <article className="card profile-card">

      <div className="profile-image-wrap">

        <img
          src=${profile.avatar_url}
          alt=${"GitHub avatar of " + profile.login}
          className="profile-avatar"
          loading="lazy"
        />

      </div>


      <div className="profile-content">

        <span className="eyebrow">GITHUB PROFILE</span>

        <h2>${profile.name || profile.login}</h2>

        <p className="profile-login">
          @${profile.login}
        </p>

        <p className="muted profile-bio">
          ${profile.bio || "No public biography has been added yet."}
        </p>


        <div className="profile-stats">

          <div>
            <strong>${formatCount(profile.followers)}</strong>
            <span>Followers</span>
          </div>

          <div>
            <strong>${formatCount(profile.following)}</strong>
            <span>Following</span>
          </div>

          <div>
            <strong>${formatCount(profile.public_repos)}</strong>
            <span>Public repos</span>
          </div>

        </div>


        <a
          className="button-primary"
          href=${profile.html_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          View GitHub profile ↗
        </a>

      </div>

    </article>
  `;
}


// ======================================================
// HOME PAGE
// ======================================================

function Home() {

  const profileState = useFetch(githubUrls.profile);

  const reposState = useFetch(githubUrls.repositories);

  const profile = profileState.data;

  const repositories = reposState.data || [];

  const recentRepositories = repositories.slice(0, 3);


  return html`
    <section className="hero">

      <div className="hero-copy">

        <span className="eyebrow">
          WEB PROGRAMMING · WEEK 14
        </span>

        <h1>
          My work,
          <span> powered by GitHub.</span>
        </h1>

        <p>
          A React portfolio connected to the GitHub REST API.
          My profile, public repositories and latest commits
          are loaded dynamically instead of being hard-coded.
        </p>


        <div className="hero-actions">

          <${Link} className="button-primary" to="/projects">
            Explore repositories →
          </${Link}>

          <${Link} className="button-secondary" to="/about">
            About me
          </${Link}>

        </div>


        <div className="connection-indicator">
          <span className="live-dot"></span>
          LIVE GITHUB API INTEGRATION
        </div>

      </div>


      <aside className="hero-side">

        <div className="terminal-card">

          <div className="terminal-header">

            <span className="terminal-dots">
              <i></i><i></i><i></i>
            </span>

            <span>github-api.js</span>

          </div>


          <div className="terminal-content">

            <p>
              <span className="code-purple">const</span>
              developer = {
            </p>

            <p className="indent">
              name: <span className="code-green">"Muhammadali"</span>,
            </p>

            <p className="indent">
              university: <span className="code-green">"Gachon"</span>,
            </p>

            <p className="indent">
              username:
              <span className="code-green">"${GITHUB_USER}"</span>
            </p>

            <p>};</p>

            <hr />

            <p className="code-comment">
              // Real data. No static repository list.
            </p>

            <p>
              <span className="code-purple">await</span> fetch(
            </p>

            <p className="indent code-green">
              "api.github.com/users/..."
            </p>

            <p>);</p>

            <div className="terminal-status">
              <span className="live-dot"></span>
              Awaiting API response
            </div>

          </div>

        </div>

      </aside>

    </section>


    <${FetchState}
      loading=${profileState.loading}
      error=${profileState.error}
      label="GitHub profile"
    />


    <section className="section-block">

      <div className="section-heading">

        <div>
          <span className="eyebrow">01 / LIVE DATA</span>
          <h2>My GitHub snapshot.</h2>
        </div>

        <p>
          Information retrieved directly from my public GitHub account.
        </p>

      </div>


      ${profile && html`
        <div className="stats-grid">

          <${StatCard}
            label="Public repositories"
            value=${formatCount(profile.public_repos)}
          />

          <${StatCard}
            label="Followers"
            value=${formatCount(profile.followers)}
          />

          <${StatCard}
            label="Following"
            value=${formatCount(profile.following)}
          />

          <${StatCard}
            label="Featured projects"
            value=${featuredProjects.length}
          />

        </div>
      `}

    </section>


    <section className="section-block">

      <div className="section-heading">

        <div>
          <span className="eyebrow">02 / RECENT ACTIVITY</span>
          <h2>Recently updated.</h2>
        </div>

        <${Link} to="/projects" className="text-link">
          All repositories →
        </${Link}>

      </div>


      <${FetchState}
        loading=${reposState.loading}
        error=${reposState.error}
        label="recent repositories"
      />


      <div className="repo-grid">

        ${recentRepositories.map(repo => html`
          <${RepoCard} key=${repo.id} repo=${repo}/>
        `)}

      </div>

      ${repositories.length === 0 &&
        !reposState.loading &&
        !reposState.error && html`
          <p className="muted">No public repositories were found.</p>
        `}

    </section>


    <section className="section-block">

      <div className="section-heading">

        <div>
          <span className="eyebrow">03 / PREVIOUS WORK</span>
          <h2>Featured projects.</h2>
        </div>

        <p>
          Selected projects from my previous coursework.
        </p>

      </div>


      <div className="featured-grid">

        ${featuredProjects.map(project => html`

          <article className="card featured-card" key=${project.id}>

            <span className="eyebrow">
              ${project.category}
            </span>

            <h3>${project.title}</h3>

            <p>${project.description}</p>

            <div className="tag-row">

              ${project.tech.map(tech => html`
                <span className="tag" key=${tech}>${tech}</span>
              `)}

            </div>

            <a
              className="text-link"
              href=${project.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              View source code ↗
            </a>

          </article>

        `)}

      </div>

    </section>
  `;
}


// ======================================================
// ABOUT PAGE
// ======================================================

function About() {

  const {
    data: profile,
    loading,
    error,
    refresh
  } = useFetch(githubUrls.profile);


  return html`
    <section className="page-heading">

      <span className="eyebrow">ABOUT / PROFILE</span>

      <h1>A little about me.</h1>

      <p>
        My background, interests and development work,
        combined with live GitHub account information.
      </p>

    </section>


    <${FetchState}
      loading=${loading}
      error=${error}
      label="GitHub profile"
    />


    ${profile && html`
      <${ProfileCard} profile=${profile}/>
    `}


    <div className="section-block about-details-grid">

      <article className="card">

        <span className="eyebrow">EDUCATION</span>

        <h2>Gachon University</h2>

        <p className="muted">
          Computer Engineering · South Korea
        </p>

        <p>
          Studying web development, programming,
          interactive applications and software systems.
        </p>

      </article>


      <article className="card">

        <span className="eyebrow">CURRENT FOCUS</span>

        <h2>Frontend development</h2>

        <p>
          Building responsive interfaces, understanding APIs
          and making interactive applications with React.
        </p>

      </article>

    </div>


    <section className="section-block">

      <div className="section-heading">
        <div>
          <span className="eyebrow">TECHNOLOGY</span>
          <h2>Tools and technologies.</h2>
        </div>
      </div>


      <div className="technology-grid">

        ${[
          ["HTML5", "Structure and accessibility"],
          ["CSS3", "Responsive layouts and styling"],
          ["JavaScript", "Application logic and interaction"],
          ["React", "Reusable components and state"],
          ["React Router", "Single-page navigation"],
          ["Fetch API", "Asynchronous data retrieval"],
          ["Git", "Version control"],
          ["GitHub", "Repositories and deployment"]
        ].map(item => html`

          <article className="technology-item" key=${item[0]}>

            <strong>${item[0]}</strong>

            <span>${item[1]}</span>

          </article>

        `)}

      </div>

    </section>


    <div className="refresh-row">

      <button
        className="button-secondary"
        type="button"
        onClick=${refresh}
      >
        Refresh GitHub profile ↻
      </button>

    </div>

  `;
}


// ======================================================
// REPOSITORY CARD
// ======================================================

function RepoCard({ repo }) {

  const detailPath =
    `/projects/${encodeURIComponent(repo.name)}`;

  const topics = Array.isArray(repo.topics)
    ? repo.topics.slice(0, 4)
    : [];

  return html`

    <article className="card repo-card">

      <div className="repo-card-header">

        <span className="repo-icon">⌘</span>

        <span className="repo-public">PUBLIC</span>

      </div>


      <h3>
        <${Link} to=${detailPath}>
          ${repo.name}
        </${Link}>
      </h3>


      <p className="repo-description">
        ${repo.description || "No description provided yet."}
      </p>


      <div className="repo-meta">

        <span>
          ${repo.language || "Not specified"}
        </span>

        <span>★ ${formatCount(repo.stargazers_count)}</span>

        <span>⑂ ${formatCount(repo.forks_count)}</span>

      </div>


      ${topics.length > 0 && html`

        <div className="tag-row">

          ${topics.map(topic => html`
            <span className="tag" key=${topic}>
              ${topic}
            </span>
          `)}

        </div>

      `}


      <div className="repo-footer">

        <span>
          Updated ${formatDate(repo.pushed_at || repo.updated_at)}
        </span>

        <${Link} className="text-link" to=${detailPath}>
          Details →
        </${Link}>

      </div>


      <div className="repo-actions">

        <a
          className="text-link"
          href=${repo.html_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub ↗
        </a>

        ${repo.homepage && html`
          <a
            className="text-link"
            href=${repo.homepage}
            target="_blank"
            rel="noopener noreferrer"
          >
            Live demo ↗
          </a>
        `}

      </div>

    </article>

  `;
}


// ======================================================
// PROJECTS PAGE
// ======================================================

function Projects() {

  const {
    data: repositories,
    loading,
    error,
    refresh
  } = useFetch(githubUrls.repositories);


  const [language, setLanguage] = useState("All");

  const [search, setSearch] = useState("");


  const allRepositories = repositories || [];


  const languages = [
    ...new Set(
      allRepositories
        .map(repo => repo.language)
        .filter(Boolean)
    )
  ].sort();


  const filteredRepositories = allRepositories.filter(repo => {

    const matchesLanguage =
      language === "All" ||
      repo.language === language;

    const matchesSearch =
      repo.name.toLowerCase().includes(search.toLowerCase()) ||
      (repo.description || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesLanguage && matchesSearch;

  });


  return html`
    <section className="page-heading">

      <span className="eyebrow">PROJECTS / GITHUB API</span>

      <h1>My repositories.</h1>

      <p>
        All public repositories are fetched dynamically
        from GitHub. Choose a language or search by name.
      </p>

    </section>


    <${FetchState}
      loading=${loading}
      error=${error}
      label="repositories"
    />


    ${repositories && html`

      <section className="repository-section">

        <div className="repository-toolbar">

          <div className="field-group">

            <label htmlFor="repo-search">
              Search repositories
            </label>

            <input
              id="repo-search"
              className="field"
              type="search"
              placeholder="Search by repository name..."
              value=${search}
              onChange=${event => setSearch(event.target.value)}
            />

          </div>


          <div className="field-group">

            <label htmlFor="language-filter">
              Filter by language
            </label>

            <select
              id="language-filter"
              className="field"
              value=${language}
              onChange=${event => setLanguage(event.target.value)}
            >

              <option value="All">All languages</option>

              ${languages.map(lang => html`
                <option value=${lang} key=${lang}>
                  ${lang}
                </option>
              `)}

            </select>

          </div>


          <button
            className="button-secondary refresh-button"
            type="button"
            onClick=${refresh}
          >
            Refresh ↻
          </button>

        </div>


        <div className="results-heading">

          <p aria-live="polite">
            Showing
            <strong>${filteredRepositories.length}</strong>
            of
            <strong>${allRepositories.length}</strong>
            repositories
          </p>

          <span className="eyebrow">
            SORTED BY LAST UPDATE
          </span>

        </div>


        <div className="repo-grid">

          ${filteredRepositories.map(repo => html`
            <${RepoCard} key=${repo.id} repo=${repo}/>
          `)}

        </div>


        ${filteredRepositories.length === 0 && html`
          <div className="empty-state">
            <h3>No matching repositories.</h3>
            <p>Try another name or language.</p>

            <button
              className="button-secondary"
              type="button"
              onClick=${() => {
                setLanguage("All");
                setSearch("");
              }}
            >
              Clear filters
            </button>
          </div>
        `}

      </section>

    `}

  `;
}


// ======================================================
// DYNAMIC REPOSITORY DETAILS
// /projects/:name
// ======================================================

function RepoDetail() {

  const { name } = useParams();

  const [commitLimit, setCommitLimit] = useState(3);


  const repoState = useFetch(
    githubUrls.repo(name)
  );


  const commitState = useFetch(
    githubUrls.commits(name, commitLimit)
  );


  const repo = repoState.data;

  const commits = commitState.data || [];


  return html`
    <section className="page-heading">

      <${Link} to="/projects" className="back-link">
        ← Back to repositories
      </${Link}>

      <span className="eyebrow">
        GITHUB REPOSITORY / LIVE DETAILS
      </span>

      <h1 className="repository-detail-title">
        ${name}
      </h1>

      <p>
        Repository information and its most recent commits,
        retrieved directly from GitHub.
      </p>

    </section>


    <${FetchState}
      loading=${repoState.loading}
      error=${repoState.error}
      label="repository details"
    />


    ${repo && html`

      <section className="card repository-detail-card">

        <div className="detail-topline">

          <div>
            <span className="eyebrow">PUBLIC REPOSITORY</span>
            <h2>${repo.full_name}</h2>
          </div>

          <span className="status-badge">AVAILABLE</span>

        </div>


        <p className="detail-description">
          ${repo.description || "No description provided."}
        </p>


        <div className="detail-stats">

          <${StatCard}
            label="Language"
            value=${repo.language || "Other"}
          />

          <${StatCard}
            label="Stars"
            value=${formatCount(repo.stargazers_count)}
          />

          <${StatCard}
            label="Forks"
            value=${formatCount(repo.forks_count)}
          />

          <${StatCard}
            label="Open issues"
            value=${formatCount(repo.open_issues_count)}
          />

          <${StatCard}
            label="Created"
            value=${formatDate(repo.created_at)}
          />

          <${StatCard}
            label="Last push"
            value=${formatDate(repo.pushed_at)}
          />

        </div>


        <div className="detail-extra">

          <p>
            <strong>Default branch:</strong>
            ${repo.default_branch}
          </p>

          <p>
            <strong>License:</strong>
            ${repo.license?.spdx_id || "Not specified"}
          </p>

        </div>


        <div className="detail-actions">

          <a
            className="button-primary"
            href=${repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open repository ↗
          </a>

          ${repo.homepage && html`
            <a
              className="button-secondary"
              href=${repo.homepage}
              target="_blank"
              rel="noopener noreferrer"
            >
              Live demo ↗
            </a>
          `}

        </div>

      </section>


      <section className="section-block">

        <div className="section-heading">

          <div>
            <span className="eyebrow">REPOSITORY HISTORY</span>
            <h2>Latest commits.</h2>
          </div>


          <div className="commit-controls">

            <button
              type="button"
              className="filter-button"
              aria-pressed=${commitLimit === 3}
              onClick=${() => setCommitLimit(3)}
            >
              Latest 3
            </button>

            <button
              type="button"
              className="filter-button"
              aria-pressed=${commitLimit === 5}
              onClick=${() => setCommitLimit(5)}
            >
              Latest 5
            </button>

          </div>

        </div>


        <${FetchState}
          loading=${commitState.loading}
          error=${commitState.error}
          label="recent commits"
        />


        ${commits.length > 0 && html`

          <ol className="commit-list">

            ${commits.map(commit => html`

              <li className="card commit-card" key=${commit.sha}>

                <div className="commit-indicator">
                  ↗
                </div>


                <div className="commit-content">

                  <a
                    className="commit-message"
                    href=${commit.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ${commit.commit.message.split("\n")[0]}
                  </a>


                  <div className="commit-meta">

                    <span>
                      ${commit.author?.login ||
                        commit.commit.author?.name ||
                        "Unknown author"}
                    </span>

                    <span>
                      ${formatDate(
                        commit.commit.author?.date ||
                        commit.commit.committer?.date
                      )}
                    </span>

                    <code>
                      ${commit.sha.slice(0, 7)}
                    </code>

                  </div>

                </div>

              </li>

            `)}

          </ol>

        `}


        ${!commitState.loading &&
          !commitState.error &&
          commits.length === 0 && html`
            <p className="muted">
              No commits were returned for this repository.
            </p>
          `}

      </section>

    `}

  `;
}


// ======================================================
// VIDEO LECTURE CHALLENGE
// GITHUB REPOSITORY EXPLORER
// ======================================================

function RepoExplorer() {

  const [input, setInput] = useState("");

  const [query, setQuery] = useState("");

  const [language, setLanguage] = useState("All");


  const url = query
    ? githubUrls.explorer(query)
    : null;


  const request = useFetch(url);

  const repositories = request.data;

  const loading = request.loading;

  const error = request.error;


  const allRepositories =
    Array.isArray(repositories) ? repositories : [];


  const languages = [
    ...new Set(
      allRepositories
        .map(repo => repo.language)
        .filter(Boolean)
    )
  ].sort();


  const filtered = allRepositories.filter(repo =>
    language === "All" ||
    repo.language === language
  );


  function search(event) {

    event.preventDefault();

    const username = input.trim();

    if (!username) return;

    setLanguage("All");

    if (username === query) {
      request.refresh();
    } else {
      setQuery(username);
    }

  }


  return html`

    <section className="card explorer-card">

      <div className="section-heading">

        <div>
          <span className="eyebrow">
            VIDEO LECTURE CHALLENGE
          </span>

          <h2>GitHub Repository Explorer.</h2>
        </div>

      </div>


      <p className="muted">
        Search for any GitHub username and explore their
        10 most recently updated public repositories.
      </p>


      <form className="explorer-form" onSubmit=${search}>

        <div className="field-group">

          <label htmlFor="explorer-username">
            GitHub username
          </label>

          <input
            id="explorer-username"
            className="field"
            type="text"
            value=${input}
            onChange=${event => setInput(event.target.value)}
            placeholder="Try torvalds or octocat"
            autoComplete="off"
            required
          />

        </div>


        <button className="button-primary" type="submit">
          Search repositories →
        </button>

      </form>


      <${FetchState}
        loading=${loading}
        error=${error}
        label="repositories"
      />


      ${error && html`
        <div className="notice" role="status">
          Check the username and try again.
          GitHub may also temporarily limit unauthenticated API requests.
        </div>
      `}


      ${repositories && html`

        <div className="explorer-results">

          <div className="results-heading">

            <h3>
              Results for @${query}
            </h3>

            <span>
              ${allRepositories.length} repositories loaded
            </span>

          </div>


          ${allRepositories.length > 0 && html`

            <div className="field-group explorer-language">

              <label htmlFor="explorer-language">
                Filter by language
              </label>

              <select
                id="explorer-language"
                className="field"
                value=${language}
                onChange=${event => setLanguage(event.target.value)}
              >

                <option value="All">All languages</option>

                ${languages.map(lang => html`
                  <option value=${lang} key=${lang}>
                    ${lang}
                  </option>
                `)}

              </select>

            </div>


            <p className="muted">
              Showing ${filtered.length} of ${allRepositories.length}
              repositories.
            </p>


            <div className="repo-grid explorer-grid">

              ${filtered.map(repo => html`

                <article className="card repo-card"
                         key=${repo.id}>

                  <span className="eyebrow">
                    REPOSITORY
                  </span>

                  <h3>

                    <a
                      href=${repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      ${repo.name} ↗
                    </a>

                  </h3>

                  <p className="repo-description">
                    ${repo.description || "No description provided."}
                  </p>

                  <div className="repo-meta">

                    <span>
                      ${repo.language || "Other"}
                    </span>

                    <span>
                      ★ ${formatCount(repo.stargazers_count)}
                    </span>

                  </div>

                  <div className="repo-footer">

                    <span>
                      Updated ${formatDate(repo.updated_at)}
                    </span>

                    <a
                      className="text-link"
                      href=${repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open on GitHub ↗
                    </a>

                  </div>

                </article>

              `)}

            </div>

          `}


          ${allRepositories.length === 0 && html`
            <div className="empty-state">
              <h3>No public repositories found.</h3>
              <p>This account has no public repositories to display.</p>
            </div>
          `}

        </div>

      `}


      ${!query && html`
        <p className="muted explorer-hint">
          Enter a username to begin. Try your own GitHub account,
          torvalds or octocat.
        </p>
      `}

    </section>

  `;
}


// ======================================================
// EXERCISE 1 — WHY useEffect CANNOT BE ASYNC
// ======================================================

function EffectProbe({ log }) {

  const [status, setStatus] = useState("Waiting for request...");


  useEffect(() => {

    const controller = new AbortController();

    log("Effect started.");


    async function load() {

      try {

        const response = await fetch(
          "https://jsonplaceholder.typicode.com/posts/1",
          { signal: controller.signal }
        );


        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }


        const data = await response.json();

        if (!controller.signal.aborted) {

          setStatus("Loaded: " + data.title);

          log("Request completed successfully.");
        }

      } catch (error) {

        if (error.name === "AbortError") {

          log("Request cancelled by cleanup.");

        } else {

          setStatus(error.message);

          log("Request failed.");
        }
      }
    }


    load();


    return () => {

      controller.abort();

      log("Cleanup function executed.");

    };

  }, [log]);


  return html`
    <div className="notice">

      <strong>Component status</strong>

      <p>${status}</p>

    </div>
  `;
}


function EffectExercise() {

  const [mounted, setMounted] = useState(false);

  const [lines, setLines] = useState([]);


  const [log] = useState(() => (message) => {

    setLines(previous => [
      ...previous.slice(-5),
      message
    ]);

  });


  return html`

    <article className="card exercise-card">

      <span className="eyebrow">E1 / USEEFFECT</span>

      <h3>Why can't useEffect be async?</h3>

      <p className="muted">
        An asynchronous effect returns a Promise.
        React expects an effect to return nothing or
        a cleanup function instead.
      </p>


      <pre className="code-sample">
        ${effectCode}
      </pre>


      <button
        className="button-primary"
        type="button"
        onClick=${() => setMounted(value => !value)}
      >
        ${mounted ? "Remove component" : "Mount component"}
      </button>


      ${mounted && html`
        <div className="exercise-output">
          <${EffectProbe} log=${log}/>
        </div>
      `}


      <div className="console-panel">

        <strong>Effect activity log</strong>

        <pre aria-live="polite">
          ${lines.length
            ? lines.join("\n")
            : "Mount the component to observe the effect and cleanup."}
        </pre>

      </div>

    </article>

  `;
}


// ======================================================
// EXERCISE 2 — FETCHING A POST ON MOUNT
// ======================================================

function FirstPostExercise() {

  const [missing, setMissing] = useState(false);


  const url = missing
    ? "https://jsonplaceholder.typicode.com/posts/999999"
    : "https://jsonplaceholder.typicode.com/posts/1";


  const {
    data: post,
    loading,
    error
  } = useFetch(url);


  return html`

    <article className="card exercise-card">

      <span className="eyebrow">E2 / FETCH + useEffect</span>

      <h3>Fetching the first post.</h3>

      <p className="muted">
        Load the first JSONPlaceholder post automatically
        when this component is displayed.
      </p>


      <div className="exercise-buttons">

        <button
          className="filter-button"
          type="button"
          aria-pressed=${!missing}
          onClick=${() => setMissing(false)}
        >
          Valid post
        </button>

        <button
          className="filter-button"
          type="button"
          aria-pressed=${missing}
          onClick=${() => setMissing(true)}
        >
          Test error
        </button>

      </div>


      <${FetchState}
        loading=${loading}
        error=${error}
        label="post"
      />


      ${post && html`

        <div className="post-preview">

          <span className="eyebrow">
            POST #${post.id}
          </span>

          <h4>${post.title}</h4>

          <p>${post.body}</p>

        </div>

      `}

    </article>

  `;
}


// ======================================================
// EXERCISE 3 — JSON.parse VS response.json()
// ======================================================

function ParseExercise() {

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const [customText, setCustomText] = useState(
    '{"name":"Muhammadali","week":14}'
  );

  const [customResult, setCustomResult] = useState("");


  async function compare(method) {

    setLoading(true);
    setResult(null);

    try {

      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts/1"
      );

      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }

      let data;
      let explanation;

      if (method === "json") {

        const pending = response.json();

        explanation =
          "response.json() returned a Promise: " +
          (pending instanceof Promise);

        data = await pending;

      } else {

        const rawText = await response.text();

        data = JSON.parse(rawText);

        explanation =
          "response.text() returned a string containing " +
          rawText.length +
          " characters. JSON.parse() converted it synchronously.";

      }

      setResult({
        method:
          method === "json"
            ? "response.json()"
            : "response.text() + JSON.parse()",

        explanation,
        title: data.title,
        body: data.body

      });

    } catch (error) {

      setResult({
        error: error.message
      });

    } finally {

      setLoading(false);

    }

  }


  function testCustomJSON() {

    try {

      const parsed = JSON.parse(customText);

      setCustomResult(
        "Successfully parsed: " +
        JSON.stringify(parsed)
      );

    } catch (error) {

      setCustomResult(
        "Invalid JSON: " + error.message
      );

    }

  }


  return html`

    <article className="card exercise-card">

      <span className="eyebrow">E3 / JSON PARSING</span>

      <h3>JSON.parse vs response.json().</h3>

      <p className="muted">
        Both approaches retrieve the same post,
        but they process the response body differently.
      </p>


      <div className="exercise-buttons">

        <button
          className="filter-button"
          type="button"
          disabled=${loading}
          onClick=${() => compare("json")}
        >
          Use response.json()
        </button>

        <button
          className="filter-button"
          type="button"
          disabled=${loading}
          onClick=${() => compare("parse")}
        >
          Use text() + JSON.parse()
        </button>

      </div>


      ${loading && html`
        <p className="loading-message">
          <span className="spinner"></span>
          Requesting the same post...
        </p>
      `}


      ${result && html`

        <div
          className=${result.error
            ? "error-message"
            : "notice"}
          role="status"
        >

          <strong>${result.method || "Request failed"}</strong>

          <p>
            ${result.error || result.explanation}
          </p>

        </div>


        ${!result.error && html`

          <div className="post-preview">

            <span className="eyebrow">
              JSONPLACEHOLDER / POST 1
            </span>

            <h4>${result.title}</h4>

            <p>${result.body}</p>

          </div>

        `}

      `}


      <div className="comparison-box">

        <h4>Try parsing your own JSON string</h4>

        <textarea
          className="field"
          rows="3"
          value=${customText}
          onChange=${value => setCustomText(value)}
        />

        <button
          className="button-secondary"
          type="button"
          onClick=${testCustomJSON}
        >
          Test JSON.parse()
        </button>

        ${customResult && html`
          <p className="muted" aria-live="polite">
            ${customResult}
          </p>
        `}

      </div>

    </article>

  `;
}

// ======================================================
// EXERCISE 4 — CHECKING STATUS AND CONTENT-TYPE
// ======================================================

function StatusCheckExercise() {

  const [endpoint, setEndpoint] = useState(
    "https://jsonplaceholder.typicode.com/posts/1"
  );


  const [result, setResult] = useState({
    status: "idle",
    message: ""
  });


  useEffect(() => {

    const controller = new AbortController();


    async function inspectResponse() {

      setResult({
        status: "loading",
        message: "Checking server response..."
      });


      try {

        const response = await fetch(endpoint, {
          signal: controller.signal
        });


        const contentType =
          response.headers.get("content-type") || "Unknown";


        if (!response.ok) {

          throw new Error(
            "HTTP " + response.status +
            ": the request was not successful."
          );
        }


        if (!contentType.toLowerCase().includes("application/json")) {

          throw new Error(
            "Unexpected content type: " +
            contentType +
            ". Expected JSON."
          );
        }


        const data = await response.json();


        if (!controller.signal.aborted) {

          setResult({
            status: "success",
            message: "HTTP request successful. Valid JSON received.",
            code: response.status,
            contentType,
            preview: JSON.stringify(data, null, 2).slice(0, 350)
          });

        }

      } catch (error) {

        if (!controller.signal.aborted) {

          setResult({
            status: "error",
            message: error.message
          });

        }
      }

    }


    inspectResponse();


    return () => controller.abort();

  }, [endpoint]);


  return html`

    <article className="card exercise-card">

      <span className="eyebrow">E4 / HTTP VALIDATION</span>

      <h3>Checking status and content-type.</h3>

      <p className="muted">
        Test how an application should handle different
        HTTP responses before attempting to parse JSON.
      </p>


      <div className="exercise-buttons">

        <button
          className="filter-button"
          type="button"
          aria-pressed=${endpoint.endsWith("/posts/1")}
          onClick=${() => setEndpoint(
            "https://jsonplaceholder.typicode.com/posts/1"
          )}
        >
          JSON 200
        </button>


        <button
          className="filter-button"
          type="button"
          aria-pressed=${endpoint === "https://httpbin.org/html"}
          onClick=${() => setEndpoint(
            "https://httpbin.org/html"
          )}
        >
          HTML 200
        </button>


        <button
          className="filter-button"
          type="button"
          aria-pressed=${endpoint.endsWith("/posts/999999999")}
          onClick=${() => setEndpoint(
            "https://jsonplaceholder.typicode.com/posts/999999999"
          )}
        >
          JSON 404
        </button>

      </div>


      <div
        className=${result.status === "success"
          ? "notice"
          : result.status === "error"
            ? "error-message"
            : "exercise-output"}
        aria-live="polite"
      >

        <strong>
          ${result.status === "success"
            ? "Validation passed"
            : result.status === "error"
              ? "Validation failed"
              : result.status === "loading"
                ? "Checking response"
                : "Waiting"}
        </strong>

        <p>${result.message}</p>

        ${result.code && html`
          <p>HTTP status: ${result.code}</p>
          <p>Content-Type: ${result.contentType}</p>
        `}

      </div>


      ${result.preview && html`
        <pre className="code-sample">
          ${result.preview}
        </pre>
      `}


      <pre className="code-sample">
        ${statusCode}
      </pre>

    </article>

  `;
}


// ======================================================
// PRACTICE PAGE
// ======================================================

function Practice() {

  return html`

    <section className="page-heading">

      <span className="eyebrow">
        WEEK 14 / PRACTICE LAB
      </span>

      <h1>Working with APIs.</h1>

      <p>
        Practical demonstrations of React effects,
        asynchronous requests, JSON parsing and
        HTTP response validation.
      </p>

    </section>


    <${RepoExplorer}/>


    <section className="section-block">

      <div className="section-heading">

        <div>
          <span className="eyebrow">STUDY GUIDE / EXERCISES</span>
          <h2>Understand the Fetch API.</h2>
        </div>

        <p>
          Four interactive demonstrations.
          Test both successful and unsuccessful requests.
        </p>

      </div>


      <div className="practice-grid">

        <${EffectExercise}/>

        <${FirstPostExercise}/>

        <${ParseExercise}/>

        <${StatusCheckExercise}/>

      </div>

    </section>

  `;
}


// ======================================================
// 404 PAGE
// ======================================================

function NotFound() {

  return html`

    <section className="empty-state">

      <span className="eyebrow">ERROR / 404</span>

      <h1>Page not found.</h1>

      <p className="muted">
        This route does not exist in the Week 14 application.
      </p>

      <${Link} className="button-primary" to="/">
        Return home →
      </${Link}>

    </section>

  `;
}


// ======================================================
// APPLICATION ROUTES
// ======================================================

function App() {

  return html`

    <${BrowserRouter} basename=${basename}>

      <${Routes}>

        <${Route}
          path="/"
          element=${html`<${Layout}/>`}
        >

          <${Route}
            index
            element=${html`<${Home}/>`}
          />


          <${Route}
            path="about"
            element=${html`<${About}/>`}
          />


          <${Route}
            path="projects"
            element=${html`<${Projects}/>`}
          />


          <${Route}
            path="projects/:name"
            element=${html`<${RepoDetail}/>`}
          />


          <${Route}
            path="practice"
            element=${html`<${Practice}/>`}
          />


          <${Route}
            path="*"
            element=${html`<${NotFound}/>`}
          />

        </${Route}>

      </${Routes}>

    </${BrowserRouter}>

  `;
}


// ======================================================
// MOUNT REACT APPLICATION
// ======================================================

const rootElement = document.getElementById("root");

if (!rootElement) {

  throw new Error(
    "React root element was not found."
  );

}

createRoot(rootElement).render(
  html`<${App}/>`
);
