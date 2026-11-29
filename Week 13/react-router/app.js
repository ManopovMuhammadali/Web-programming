
import React, { useState } from "https://esm.sh/react@18.3.1";
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";

import htm from "https://esm.sh/htm@3.1.1";

import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  Outlet,
  useParams,
  useNavigate
} from "https://esm.sh/react-router-dom@6.30.1?external=react,react-dom";

import { projects } from "./data.js";

const html = htm.bind(React.createElement);

// Shared navigation and page layout
function Layout() {
  return html`
    <div>
      <header className="nav">
        <${Link} className="brand" to="/">
          MM / PORTFOLIO
        </${Link}>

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
        </nav>
      </header>

      <main>
        <${Outlet} />
      </main>

      <footer>
        <p>© 2026 Muhammadali Manopov</p>
        <p>Web Programming · Gachon University</p>
        <${Link} to="/">Back to home ↑</${Link}>
      </footer>
    </div>
  `;
}

// PAGE 1: Home
function Home() {
  return html`
    <section className="hero">
      <p className="eyebrow">Gachon University · Web Programming</p>

      <h1>
        Building useful<br />
        digital experiences.
      </h1>

      <p className="muted">
        Hello, I'm Muhammadali Manopov, a web development student
        interested in responsive interfaces, JavaScript and
        practical software projects.
      </p>

      <${Link} className="button" to="/projects">
        Explore projects →
      </${Link}>

      <${Link} className="button secondary" to="/about">
        About me
      </${Link}>
    </section>

    <section className="stats">
      <article className="card stat">
        <strong>${projects.length}</strong>
        <span className="muted">Featured projects</span>
      </article>

      <article className="card stat">
        <strong>6+</strong>
        <span className="muted">Technologies explored</span>
      </article>

      <article className="card stat">
        <strong>2026</strong>
        <span className="muted">Development journey</span>
      </article>
    </section>
  `;
}

// PAGE 2: About
function About() {
  const skills = [
    "HTML5", "CSS3", "JavaScript",
    "React", "Fetch API", "Git",
    "GitHub", "Responsive Design"
  ];

  return html`
    <section>
      <p className="eyebrow">01 / About</p>
      <h1>A little about me.</h1>

      <article className="card">
        <h2>Muhammadali Manopov</h2>

        <p className="muted">
          I'm studying web programming at Gachon University.
          I enjoy learning by building real interfaces, experimenting
          with JavaScript and improving the usability of my projects.
        </p>

        <h3>Education</h3>
        <p>Gachon University · Web Programming</p>

        <h3>Technical skills</h3>

        <div className="tags">
          ${skills.map(skill => html`
            <span className="tag" key=${skill}>${skill}</span>
          `)}
        </div>
      </article>
    </section>
  `;
}

// Reusable project card
function ProjectCard({ project }) {
  return html`
    <article className="card">
      <p className="eyebrow">${project.category}</p>

      <h2>${project.title}</h2>

      <p className="muted">${project.description}</p>

      <div className="tags">
        ${project.tech.map(technology => html`
          <span className="tag" key=${technology}>
            ${technology}
          </span>
        `)}
      </div>

      <${Link}
        className="button"
        to=${"/projects/" + project.id}>
        View details →
      </${Link}>
    </article>
  `;
}

// PAGE 3: Projects with state-based filtering
function Projects() {
  const [filter, setFilter] = useState("All");

  const categories = [
    "All",
    "Web Development",
    "Team Project",
    "API Integration",
    "React"
  ];

  const filteredProjects = projects.filter(project =>
    filter === "All" || project.category === filter
  );

  return html`
    <section>
      <p className="eyebrow">02 / Selected work</p>
      <h1>My projects.</h1>

      <p className="muted">
        Explore my coursework and practical development projects.
      </p>

      <div className="filters">
        ${categories.map(category => html`
          <button
            key=${category}
            type="button"
            className=${filter === category ? "selected" : ""}
            aria-pressed=${filter === category}
            onClick=${() => setFilter(category)}>
            ${category}
          </button>
        `)}
      </div>

      <div className="grid">
        ${filteredProjects.length
          ? filteredProjects.map(project => html`
              <${ProjectCard}
                key=${project.id}
                project=${project}
              />
            `)
          : html`<p>No projects found.</p>`
        }
      </div>
    </section>
  `;
}

// Dynamic project detail page: /projects/:id
function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const project = projects.find(item => item.id === id);

  if (!project) {
    return html`
      <section className="card">
        <h1>Project not found</h1>
        <p className="muted">
          The requested project does not exist.
        </p>
        <${Link} className="button" to="/projects">
          Browse projects
        </${Link}>
      </section>
    `;
  }

  return html`
    <section>
      <p className="eyebrow">Project details / ${project.id}</p>

      <article className="card">
        <h1>${project.title}</h1>

        <p className="muted">${project.description}</p>

        <p><strong>Category:</strong> ${project.category}</p>
        <p><strong>Year:</strong> ${project.year}</p>

        <h3>Technologies</h3>
        <div className="tags">
          ${project.tech.map(technology => html`
            <span className="tag" key=${technology}>
              ${technology}
            </span>
          `)}
        </div>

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
          onClick=${() => navigate(-1)}>
          ← Go back
        </button>
      </article>
    </section>
  `;
}

// PAGE 4: Controlled contact form
function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: ""
  });

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));

    setSubmitted(false);
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim() ||
        !form.email.trim() ||
        !form.message.trim()) {
      setError("Please complete all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    console.log("Contact form submission:", form);

    setError("");
    setSubmitted(true);
  }

  return html`
    <section>
      <p className="eyebrow">03 / Contact</p>
      <h1>Let's connect.</h1>

      <form className="card" onSubmit=${handleSubmit} noValidate>
        <label htmlFor="name">Your name</label>
        <input
          className="field"
          id="name"
          name="name"
          value=${form.name}
          onChange=${handleChange}
          autoComplete="name"
        />

        <label htmlFor="email">Email address</label>
        <input
          className="field"
          id="email"
          type="email"
          name="email"
          value=${form.email}
          onChange=${handleChange}
          autoComplete="email"
        />

        <label htmlFor="message">Your message</label>
        <textarea
          className="field"
          id="message"
          name="message"
          rows="5"
          value=${form.message}
          onChange=${handleChange}
        ></textarea>

        ${error && html`
          <p className="notice" role="alert">${error}</p>
        `}

        ${submitted && html`
          <p className="notice" role="status">
            Thank you, ${form.name}! Your demo submission
            was successful. Check the browser console.
          </p>
        `}

        <button className="button" type="submit">
          Submit message
        </button>
      </form>
    </section>
  `;
}

// 404 page
function NotFound() {
  return html`
    <section className="hero">
      <p className="eyebrow">404 / Page not found</p>
      <h1>Lost your way?</h1>

      <p className="muted">
        The page you requested does not exist.
      </p>

      <${Link} className="button" to="/">
        Return home
      </${Link}>
    </section>
  `;
}

// Main router configuration
function App() {
  return html`
    <${BrowserRouter} basename="/Web-programming/Week%2013/react-router">
      <${Routes}>
        <${Route} path="/" element=${html`<${Layout} />`}>
          <${Route} index element=${html`<${Home} />`} />
          <${Route} path="about" element=${html`<${About} />`} />
          <${Route} path="projects" element=${html`<${Projects} />`} />
          <${Route}
            path="projects/:id"
            element=${html`<${ProjectDetail} />`}
          />
          <${Route} path="contact" element=${html`<${Contact} />`} />
        </${Route}>

        <${Route} path="*" element=${html`<${NotFound} />`} />
      </${Routes}>
    </${BrowserRouter}>
  `;
}

createRoot(document.getElementById("root")).render(
  html`<${App} />`
);
