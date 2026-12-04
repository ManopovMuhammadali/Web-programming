import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import htm from "htm";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  Outlet,
  useParams,
   useNavigate,
  useLocation
} from "react-router-dom";

import { projects } from "./data.js";

const html = htm.bind(React.createElement);
const basename = new URL(".", import.meta.url).pathname.replace(/\/$/, "");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Layout() {
  return html`<div>
    <header className="nav">
      <${Link} className="brand" to="/">MM / PORTFOLIO</${Link}>

      <nav className="nav-links" aria-label="Main navigation">
        <${NavLink} to="/" end
          className=${({isActive}) => isActive ? "active" : ""}>
          Home
        </${NavLink}>

        <${NavLink} to="/about"
          className=${({isActive}) => isActive ? "active" : ""}>
          About
        </${NavLink}>

        <${NavLink} to="/projects"
          className=${({isActive}) => isActive ? "active" : ""}>
          Projects
        </${NavLink}>

        <${NavLink} to="/contact"
          className=${({isActive}) => isActive ? "active" : ""}>
          Contact
        </${NavLink}>

        <${NavLink} to="/practice"
          className=${({isActive}) => isActive ? "active" : ""}>
          Router exercises
        </${NavLink}>
      </nav>
    </header>

    <main className="main">
      <${Outlet} />
    </main>

    <footer className="footer">
      <p>© 2026 Muhammadali Manopov · Gachon University</p>
      <p><${Link} to="/">Back to the portfolio home ↑</${Link}></p>
    </footer>
  </div>`;
}

function Home() {
  const technologyCount = new Set(
    projects.flatMap(project => project.tech)
  ).size;

  // Change this to your actual years of coding experience.
  const yearsCoding = 1;

  return html`<section>
    <div className="hero">
      <p className="eyebrow">
        Gachon University · Web Programming
      </p>

      <h1>Building useful digital experiences.</h1>

      <p className="muted">
        I'm Muhammadali Manopov, a web development student interested
        in responsive interfaces, practical JavaScript and tools that
        make everyday tasks easier.
      </p>

      <${Link} className="button" to="/projects">
        Explore projects →
      </${Link}>

      <${Link} className="button secondary" to="/about">
        About me
      </${Link}>
    </div>

    <div className="stats">
      <article className="card stat">
        <strong>${projects.length}</strong>
        <span className="muted">Featured projects</span>
      </article>

      <article className="card stat">
        <strong>${technologyCount}</strong>
        <span className="muted">Technologies used</span>
      </article>

      <article className="card stat">
        <strong>${yearsCoding}+</strong>
        <span className="muted">Years coding</span>
      </article>
    </div>
  </section>`;
}

function About() {
  const skills = [
    "HTML5",
    "CSS3",
    "JavaScript",
    "React",
    "React Router",
    "Fetch API",
    "Git",
    "GitHub",
    "Responsive Design"
  ];

  return html`<section>
    <p className="eyebrow">01 / About</p>
    <h1>A little about me.</h1>

<article className="card about-profile">
  <div className="about-photo-wrap">
  <img
    className="about-photo"
    src=${new URL("./profile.png", import.meta.url).href}
    alt="Portrait of Muhammadali Manopov"
    loading="lazy"
    decoding="async"
    onError=${event => {
      event.currentTarget.hidden = true;
      event.currentTarget.nextElementSibling.hidden = false;
    }}
  />

  <div
    className="about-avatar-fallback"
    role="img"
    aria-label="Muhammadali Manopov initials"
    hidden
  >
    MM
  </div>
</div>

      <div className="about-details">
        <h2>Muhammadali Manopov</h2>

        <p className="muted">
          I'm a Web Programming student at Gachon University.
          I enjoy learning how websites work, building interactive
          interfaces and solving practical problems with code.
        </p>

        <h3>Education</h3>
        <p>Gachon University · Web Programming</p>

        <h3>Technical skills</h3>
        <div className="tag-row">
          ${skills.map(skill => html`
            <span className="tag" key=${skill}>
              ${skill}
            </span>
          `)}
        </div>

        <h3>Interests</h3>
        <p className="muted">
          Front-end development, interactive applications,
          browser technologies and collaborative projects.
        </p>
      </div>
    </article>
  </section>`;
}


function ProjectCard({ project }) {
  return html`<article className="card">
    <p className="eyebrow">${project.category}</p>
    <h2>${project.title}</h2>
    <p className="muted">${project.description}</p>

    <div className="tag-row">
      ${project.tech.map(item => html`
        <span className="tag" key=${item}>${item}</span>
      `)}
    </div>

    <${Link} className="button" to=${`/projects/${project.id}`}>
      View project details →
    </${Link}>
  </article>`;
}

function Projects() {
  const [filter, setFilter] = useState("All");

  const technologies = [
    "All",
    ...new Set(projects.flatMap(project => project.tech))
  ];

  const filtered = projects.filter(project =>
    filter === "All" || project.tech.includes(filter)
  );

  return html`<section>
    <p className="eyebrow">02 / Selected work</p>
    <h1>Projects.</h1>

    <p className="muted">
      Explore my projects and filter them by the technologies
      used to build each one. Project information comes from
      the separate data.js file.
    </p>

    <h3>Filter by technology</h3>

   <div
  className="filters"
  role="group"
  aria-label="Filter projects by technology"
>
      ${technologies.map(technology => html`
        <button
          type="button"
          key=${technology}
          aria-pressed=${filter === technology}
          onClick=${() => setFilter(technology)}
        >
          ${technology}
        </button>
      `)}
    </div>

    <p className="muted" aria-live="polite">
      Showing ${filtered.length} of ${projects.length} projects
    </p>

    <div className="grid">
      ${filtered.map(project => html`
        <${ProjectCard}
          key=${project.id}
          project=${project}
        />
      `)}
    </div>

    ${filtered.length === 0 && html`
      <p className="notice">
        No projects match this technology.
      </p>
    `}
  </section>`;
}

function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const project = projects.find(item => item.id === id);

  if (!project) {
    return html`<section className="card">
      <p className="eyebrow">Project lookup</p>
      <h1>Project not found</h1>
      <p className="muted">
        There is no project with the identifier “${id}”.
      </p>
      <${Link} className="button" to="/projects">Browse projects</${Link}>
    </section>`;
  }

  return html`<section>
    <p className="eyebrow">03 / Project details · ${project.id}</p>

    <article className="card">
      <h1>${project.title}</h1>
      <p className="muted">${project.description}</p>
      <p><strong>Category:</strong> ${project.category}</p>
      <p><strong>Year:</strong> ${project.year}</p>

      <h3>Technologies</h3>
      <div className="tag-row">
        ${project.tech.map(item => html`
          <span className="tag" key=${item}>${item}</span>
        `)}
      </div>

      <h3>Project highlights</h3>
      <ul>
        ${project.highlights.map(item => html`<li key=${item}>${item}</li>`)}
      </ul>

      <p>
        <a className="button" href=${project.github}
          target="_blank" rel="noopener noreferrer">
          GitHub source ↗
        </a>
        <a className="button secondary" href=${project.demo}
          target="_blank" rel="noopener noreferrer">
          Live demo ↗
        </a>
      </p>

      <button
  className="button secondary"
  type="button"
  onClick=${() => {
    if (location.state?.from === "/projects") {
      navigate(-1);
    } else {
      navigate("/projects", { replace: true });
    }
  }}
>
  ← Go back
</button>
    </article>
  </section>`;
}

function Contact() {
  const EMPTY = { name: "", email: "", message: "" };

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  function change(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: "" }));
    setSubmitted(false);
  }

  function submit(event) {
    event.preventDefault();

    const next = {};

    if (form.name.trim().length < 2) {
      next.name = "Enter your name (at least two characters).";
    }

    if (!emailPattern.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }

    if (!form.message.trim()) {
      next.message = "Write a message before submitting.";
    }

    setErrors(next);

    if (Object.keys(next).length) return;

    console.log("React Router contact form:", form);
    setSubmitted(true);
  }

  if (submitted) {
    return html`<section className="card">
      <p className="eyebrow">Message preview</p>
      <h1>Thank you, ${form.name.trim()}.</h1>
      <p className="notice" role="status">
        The form passed validation and the object was logged to the
        browser console. This demo does not send or store your message.
      </p>
      <button className="button" type="button"
        onClick=${() => {
          setForm(EMPTY);
          setSubmitted(false);
          setErrors({});
        }}>
        Write another message
      </button>
    </section>`;
  }

  return html`<section>
    <p className="eyebrow">04 / Contact</p>
    <h1>Let's connect.</h1>

    <form className="card" onSubmit=${submit} noValidate>
      <label className="label" htmlFor="router-name">Your name</label>
      <input className="field" id="router-name" name="name"
        value=${form.name} onChange=${change}
        autoComplete="name"
        aria-invalid=${Boolean(errors.name)}
        aria-describedby=${errors.name ? "router-name-error" : undefined} />

      ${errors.name && html`
        <p className="error" id="router-name-error" role="alert">
          ${errors.name}
        </p>
      `}

      <label className="label" htmlFor="router-email">Email address</label>
      <input className="field" id="router-email" name="email"
        type="email" value=${form.email} onChange=${change}
        autoComplete="email"
        aria-invalid=${Boolean(errors.email)}
        aria-describedby=${errors.email ? "router-email-error" : undefined} />

      ${errors.email && html`
        <p className="error" id="router-email-error" role="alert">
          ${errors.email}
        </p>
      `}

      <label className="label" htmlFor="router-message">Message</label>
   <textarea
  className="field"
  id="router-message"
  name="message"
  rows="5"
  value=${form.message}
  onChange=${change}
  aria-invalid=${Boolean(errors.message)}
  aria-describedby=${errors.message ? "router-message-error" : undefined}
/>

      ${errors.message && html`
        <p className="error" id="router-message-error" role="alert">
          ${errors.message}
        </p>
      `}

      <button className="button" type="submit">
        Preview contact submission
      </button>
    </form>
  </section>`;
}

function NotFound() {
  return html`<section className="hero">
    <p className="eyebrow">404 / Not found</p>
    <h1>This route does not exist.</h1>
    <p className="muted">
      Use the navigation to return to a page in this portfolio.
    </p>
    <${Link} className="button" to="/">Return home</${Link}>
  </section>`;
}

// Week 13 Friday — Practice Exercises 1–5

function PracticeLayout() {
  const exercises = [
    { path: "/practice/setup", label: "E1 · Routes setup" },
    { path: "/practice/link-vs-navlink", label: "E2 · Link vs NavLink" },
    { path: "/practice/params/project-7/reviews/review-2", label: "E3 · useParams" },
    { path: "/practice/navigate", label: "E4 · useNavigate" },
    { path: "/practice/outlet", label: "E5 · Nested Outlet" }
  ];

  return html`<section>
    <p className="eyebrow">Practice challenge · React Router v6</p>
    <h1>Routing exercises.</h1>
    <p className="muted">
      Five demonstrations of route configuration, client-side
      navigation, dynamic URL parameters, programmatic navigation
      and nested layouts.
    </p>

    <nav className="practice-tabs" aria-label="Router exercises">
      ${exercises.map(item => html`
        <${NavLink}
          key=${item.path}
          to=${item.path}
          className=${({isActive}) => isActive ? "active" : ""}>
          ${item.label}
        </${NavLink}>
      `)}
    </nav>

    <article className="card">
      <${Outlet}/>
    </article>
  </section>`;
}


// E1 — Setup Routes
function SetupRoutesExercise() {
  const location = useLocation();

  const examples = [
    { path: "/", label: "Home" },
    { path: "/about", label: "About" },
    { path: "/projects", label: "Projects" },
    { path: "/contact", label: "Contact" }
  ];

  const routeCode = [
    "<BrowserRouter>",
    "  <Routes>",
    '    <Route path="/" element={<Layout />}>',
    '      <Route index element={<Home />} />',
    '      <Route path="about" element={<About />} />',
    '      <Route path="projects" element={<Projects />} />',
    '      <Route path="contact" element={<Contact />} />',
    "    </Route>",
    "  </Routes>",
    "</BrowserRouter>"
  ].join("\n");

  return html`<section>
    <h2>E1 · Routes and Route setup</h2>

    <p className="muted">
      BrowserRouter provides routing context. Routes contains
      Route elements that connect URL paths to React components.
    </p>

    <p><strong>Current URL:</strong> ${location.pathname}</p>

    <h3>Try the four portfolio routes</h3>

    <div className="practice-tabs">
      ${examples.map(item => html`
        <${Link} key=${item.path}
          className="button secondary"
          to=${item.path}>
          ${item.label}
        </${Link}>
      `)}
    </div>

    <h3>Basic route configuration</h3>
    <pre className="outlet-demo"><code>${routeCode}</code></pre>
  </section>`;
}


// E2 — Link vs NavLink
function LinkVsNavLink() {
  return html`<section>
    <h2>E2 · Link vs NavLink</h2>

    <p className="muted">
      Link performs client-side navigation without a full document
      reload. NavLink does the same and provides an isActive value
      that can be used to style the currently selected route.
    </p>

    <div className="practice-tabs">
      <${Link} className="button secondary" to="/about">
        Navigate with Link
      </${Link}>

      <${NavLink}
        end
        to="/practice/link-vs-navlink"
        className=${({isActive}) => isActive ? "active" : ""}>
        NavLink · Current exercise
      </${NavLink}>

      <${NavLink}
        to="/about"
        className=${({isActive}) => isActive ? "active" : ""}>
        About with NavLink
      </${NavLink}>
    </div>

    <div className="outlet-demo">
      <strong>What to observe</strong>
      <p>
        The NavLink receives its active class when its destination
        matches the current route. The ordinary Link does not provide
        that automatic active state.
      </p>
    </div>
  </section>`;
}


// E3 — useParams
function ParamsExercise() {
  const { projectId, reviewId } = useParams();

  return html`<section>
    <h2>E3 · Reading URL parameters</h2>

    <p className="muted">
      useParams reads the dynamic segments from the current URL.
      Parameter values are strings.
    </p>

    <div className="outlet-demo">
      <dl>
        <dt>Project ID</dt>
        <dd><strong>${projectId}</strong></dd>

        <dt>Review ID</dt>
        <dd><strong>${reviewId}</strong></dd>
      </dl>
    </div>

    <p>
      <${Link} to="/practice/params/portfolio/reviews/feedback-9">
        Try another parameter combination →
      </${Link}>
    </p>
  </section>`;
}


// E4 — useNavigate: push, replace and back
function NavigateExercise() {
  const [name, setName] = useState("");
  const navigate = useNavigate();

  function go(mode) {
    const cleaned = name.trim();

    if (!cleaned) return;

    const options = {
      state: {
        name: cleaned,
        mode
      }
    };

    if (mode === "replace") {
      navigate("/practice/navigation-result", {
        ...options,
        replace: true
      });
    } else {
      // Default useNavigate behaviour adds a history entry.
      navigate("/practice/navigation-result", options);
    }
  }

  return html`<section>
    <h2>E4 · Programmatic navigation</h2>

    <p className="muted">
      useNavigate allows a component to change routes after an event,
      such as submitting a form. The default behaviour pushes a new
      history entry; replace changes the current entry.
    </p>

    <label className="label" htmlFor="navigate-name">Your name</label>

    <input className="field"
      id="navigate-name"
      value=${name}
      onChange=${event => setName(event.target.value)}
      placeholder="Enter your name" />

    <div className="practice-tabs">
      <button className="button"
        type="button"
        disabled=${!name.trim()}
        onClick=${() => go("push")}>
        Navigate · Push
      </button>

      <button className="button secondary"
        type="button"
        disabled=${!name.trim()}
        onClick=${() => go("replace")}>
        Navigate · Replace
      </button>
    </div>

    <p className="muted">
      The destination page includes a Back button that calls
      navigate(-1).
    </p>
  </section>`;
}


function NavigationResult() {
  const navigate = useNavigate();
  const location = useLocation();

  const name = location.state?.name || "Guest";
  const mode = location.state?.mode || "direct";

  return html`<section>
    <h2>Navigation complete</h2>

    <div className="notice" role="status">
      Welcome, ${name}. You arrived using the ${mode} navigation method.
    </div>

    <div className="practice-tabs">
      <button className="button secondary"
        type="button"
        onClick=${() => navigate("/practice/navigate")}>
        Return to navigation exercise
      </button>

      <button className="button"
        type="button"
        onClick=${() => navigate(-1)}>
        Go back · navigate(-1)
      </button>
    </div>
  </section>`;
}


// E5 — Nested routes and Outlet (additional practice)
function OutletDemoLayout() {
  return html`<section>
    <h2>E5 · Nested routes and Outlet</h2>

    <p className="muted">
      Outlet renders the matching child route while the parent
      layout remains visible.
    </p>

    <nav className="practice-tabs">
      <${NavLink} end to="/practice/outlet"
        className=${({isActive}) => isActive ? "active" : ""}>
        Overview
      </${NavLink}>

      <${NavLink} to="/practice/outlet/lesson"
        className=${({isActive}) => isActive ? "active" : ""}>
        Lesson details
      </${NavLink}>
    </nav>

    <div className="outlet-demo">
      <${Outlet}/>
    </div>
  </section>`;
}

function OutletOverview() {
  return html`<div>
    <h3>Parent route content</h3>
    <p>
      This is the index route rendered inside the parent's Outlet.
    </p>
  </div>`;
}

function OutletLesson() {
  return html`<div>
    <h3>Nested child route content</h3>
    <p>
      This component appears inside the same parent layout through
      the Outlet component.
    </p>
  </div>`;
}

function App() {
  return html`<${BrowserRouter} basename=${basename}>
    <${Routes}>
      <${Route} path="/" element=${html`<${Layout}/>`}>
        <${Route} index element=${html`<${Home}/>`}/>
        <${Route} path="about" element=${html`<${About}/>`}/>
        <${Route} path="projects" element=${html`<${Projects}/>`}/>
        <${Route} path="projects/:id" element=${html`<${ProjectDetail}/>`}/>
        <${Route} path="contact" element=${html`<${Contact}/>`}/>

        <${Route} path="practice" element=${html`<${PracticeLayout}/>`}>
          <${Route} index element=${html`<${SetupRoutesExercise}/>`}/>
          <${Route} path="setup" element=${html`<${SetupRoutesExercise}/>`}/>
          <${Route} path="link-vs-navlink" element=${html`<${LinkVsNavLink}/>`}/>

          <${Route}
            path="params/:projectId/reviews/:reviewId"
            element=${html`<${ParamsExercise}/>`}/>

          <${Route} path="navigate" element=${html`<${NavigateExercise}/>`}/>
          <${Route} path="navigation-result" element=${html`<${NavigationResult}/>`}/>

         <${Route} path="outlet" element=${html`<${OutletDemoLayout}/>`}>
  <${Route} index element=${html`<${OutletOverview}/>`}/>
  <${Route} path="lesson" element=${html`<${OutletLesson}/>`}/>
</${Route}>
        </${Route}>

        <${Route} path="*" element=${html`<${NotFound}/>`}/>
      </${Route}>
    </${Routes}>
  </${BrowserRouter}>`;
}

const mount = document.getElementById("root");

if (!mount) {
  throw new Error("The React Router root element was not found.");
}

createRoot(mount).render(html`<${App}/>`);
