import React, { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import htm from "htm";

const html = htm.bind(React.createElement);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function FieldError({ id, children }) {
  return children
    ? html`<p className="lab-error" id=${id} role="alert">${children}</p>`
    : null;
}

function ControlledLab() {
  const [name, setName] = useState("");
  const [readValue, setReadValue] = useState("");
  const noteRef = useRef(null);
  const fileRef = useRef(null);
  const [fileName, setFileName] = useState("No file selected");

  function readUncontrolled() {
    const value = noteRef.current?.value.trim() || "";
    setReadValue(value ? `Read from the DOM: ${value}` : "Type a note first.");
  }

  function readFile() {
    const file = fileRef.current?.files?.[0];
    setFileName(
      file
        ? `${file.name} · ${Math.round(file.size / 1024)} KB`
        : "No file selected"
    );
  }

  return html`<div className="lab-grid">
    <section className="lab-card">
      <h2>Controlled input</h2>
      <p className="lab-muted">
        React owns this value. Typing updates state, and the same state
        is rendered back into the field.
      </p>
      <label className="lab-label" htmlFor="controlled-name">Your name</label>
      <input className="lab-field" id="controlled-name"
        value=${name}
        onChange=${e => setName(e.target.value)}
        autoComplete="name" />
      <div className="lab-preview">
        <strong>State value:</strong> ${name || "(empty)"}
      </div>
      <label className="lab-label" htmlFor="read-only-example">Read-only controlled value</label>
      <input className="lab-field" id="read-only-example"
        value="This field cannot be edited" readOnly />
      <p className="lab-help">
        A controlled field needs an update handler unless it is
        intentionally read-only.
      </p>
    </section>

    <section className="lab-card">
      <h2>Uncontrolled input with useRef</h2>
      <p className="lab-muted">
        The DOM owns this value. A ref reads it only when the button
        is pressed.
      </p>
      <label className="lab-label" htmlFor="uncontrolled-note">One-time note</label>
      <input className="lab-field" id="uncontrolled-note"
        ref=${noteRef} placeholder="Write a short note" />
      <div className="lab-actions">
        <button className="lab-btn" type="button" onClick=${readUncontrolled}>
          Read with ref
        </button>
      </div>
      ${readValue && html`
        <p className="lab-notice" role="status">${readValue}</p>
      `}
    </section>

    <section className="lab-card">
      <h2>File input with useRef</h2>
      <p className="lab-muted">
        File inputs cannot be controlled with a normal React value.
        Keep a ref to inspect the selected file.
      </p>
      <label className="lab-label" htmlFor="ref-file">Choose a file</label>
      <input id="ref-file" type="file" ref=${fileRef} onChange=${readFile} />
      <p className="lab-notice" role="status">${fileName}</p>
    </section>
  </div>`;
}

function PreferencesLab() {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("KR");
  const [bio, setBio] = useState("");
  const [updates, setUpdates] = useState(false);
  const [topics, setTopics] = useState(["React"]);
  const [year, setYear] = useState("1");

  const allTopics = [
    "HTML", "CSS", "JavaScript", "React", "Accessibility"
  ];

  function toggleTopic(topic, checked) {
    setTopics(current =>
      checked
        ? [...current, topic]
        : current.filter(item => item !== topic)
    );
  }

  return html`<div className="lab-grid">
    <section className="lab-card">
      <h2>Controlled search field</h2>
      <label className="lab-label" htmlFor="search-value">Search phrase</label>
      <input className="lab-field" id="search-value"
        value=${query}
        onChange=${e => setQuery(e.target.value)}
        placeholder="Try typing React" />
      <div className="lab-counter">
        <span>Current state</span>
        <strong>${query.length} characters</strong>
      </div>
      <button className="lab-btn secondary" type="button"
        onClick=${() => setQuery("")}>
        Clear search
      </button>
    </section>

    <section className="lab-card">
      <h2>Select and textarea</h2>
      <label className="lab-label" htmlFor="country-select">Country</label>
      <select className="lab-field" id="country-select"
        value=${country}
        onChange=${e => setCountry(e.target.value)}>
        <option value="KR">South Korea</option>
        <option value="UZ">Uzbekistan</option>
        <option value="JP">Japan</option>
        <option value="US">United States</option>
      </select>

      <label className="lab-label" htmlFor="preference-bio">Short introduction</label>
      <textarea className="lab-field" id="preference-bio" rows="4"
        value=${bio}
        onChange=${e => setBio(e.target.value)}
        placeholder="Write a few words" />
    </section>

    <section className="lab-card">
      <h2>Checkboxes and radio buttons</h2>
      <label className="lab-option">
        <input type="checkbox" checked=${updates}
          onChange=${e => setUpdates(e.target.checked)} />
        Receive a reminder
      </label>

      <fieldset>
        <legend>Topics (multiple choices)</legend>
        <div className="lab-options">
          ${allTopics.map(topic => html`
            <label className="lab-option" key=${topic}>
              <input type="checkbox"
                checked=${topics.includes(topic)}
                onChange=${e => toggleTopic(topic, e.target.checked)} />
              ${topic}
            </label>
          `)}
        </div>
      </fieldset>

      <fieldset>
        <legend>Study year (one choice)</legend>
        <div className="lab-options">
          ${["1","2","3","4"].map(value => html`
            <label className="lab-option" key=${value}>
              <input type="radio" name="study-year" value=${value}
                checked=${year === value}
                onChange=${e => setYear(e.target.value)} />
              ${value}
            </label>
          `)}
        </div>
      </fieldset>
    </section>

    <aside className="lab-card">
      <h2>State preview</h2>
      <dl className="lab-kv">
        <dt>Search</dt><dd>${query || "—"}</dd>
        <dt>Country</dt><dd>${country}</dd>
        <dt>Introduction</dt><dd>${bio || "—"}</dd>
        <dt>Reminder</dt><dd>${updates ? "On" : "Off"}</dd>
        <dt>Topics</dt><dd>${topics.join(", ") || "None"}</dd>
        <dt>Year</dt><dd>${year}</dd>
      </dl>
    </aside>
  </div>`;
}

function SharedHandlerLab() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    year: "1",
    updates: false
  });
  const [submitted, setSubmitted] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm(current => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
    setSubmitted(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    console.log("Shared-handler practice submission:", form);
    setSubmitted(true);
  }

  return html`<div className="lab-grid">
    <form className="lab-card" onSubmit=${handleSubmit}>
      <h2>One handler, many controls</h2>
      <p className="lab-muted">
        Every control has a name. The handler reads that name and
        updates one property in the state object.
      </p>

      <label className="lab-label" htmlFor="shared-first">First name</label>
      <input className="lab-field" id="shared-first" name="firstName"
        value=${form.firstName} onChange=${handleChange} />

      <label className="lab-label" htmlFor="shared-last">Last name</label>
      <input className="lab-field" id="shared-last" name="lastName"
        value=${form.lastName} onChange=${handleChange} />

      <label className="lab-label" htmlFor="shared-email">Email</label>
      <input className="lab-field" id="shared-email" name="email"
        type="email" value=${form.email} onChange=${handleChange} />

      <label className="lab-label" htmlFor="shared-year">Year</label>
      <select className="lab-field" id="shared-year" name="year"
        value=${form.year} onChange=${handleChange}>
        <option value="1">1st</option>
        <option value="2">2nd</option>
        <option value="3">3rd</option>
        <option value="4">4th</option>
      </select>

      <label className="lab-option">
        <input type="checkbox" name="updates"
          checked=${form.updates} onChange=${handleChange} />
        Send me course updates
      </label>

      <div className="lab-actions">
        <button className="lab-btn" type="submit">Submit practice form</button>
      </div>

      ${submitted && html`
        <p className="lab-notice" role="status">
          Submitted locally. The object was also written to the browser console.
        </p>
      `}
    </form>

    <section className="lab-card">
      <h2>Current form object</h2>
      <pre className="lab-code">${JSON.stringify(form, null, 2)}</pre>
      <p className="lab-help">
        The spread copy creates a new object instead of mutating
        the previous state.
      </p>
    </section>
  </div>`;
}

function ValidationLab() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: "" }));
    setDone(false);
  }

  function validate() {
    const next = {};

    if (!form.name.trim()) {
      next.name = "Name is required.";
    } else if (form.name.trim().length < 2) {
      next.name = "Enter at least two characters.";
    }

    if (!form.email.trim()) {
      next.email = "Email is required.";
    } else if (!emailPattern.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }

    if (!form.password) {
      next.password = "Password is required.";
    } else if (form.password.length < 8) {
      next.password = "Use at least 8 characters.";
    }

    return next;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setDone(Object.keys(next).length === 0);

    if (Object.keys(next).length === 0) {
      console.log("Validated registration:", form);
    }
  }

  return html`<form className="lab-card" onSubmit=${handleSubmit} noValidate>
    <h2>Validate before accepting input</h2>
    <p className="lab-muted">
      Errors are stored by field name. Each error is connected to the
      relevant field with aria-describedby.
    </p>

    <div className="lab-grid">
      <div>
        <label className="lab-label" htmlFor="valid-name">Name</label>
        <input className="lab-field" id="valid-name" name="name"
          value=${form.name} onChange=${handleChange}
          aria-invalid=${Boolean(errors.name)}
          aria-describedby=${errors.name ? "valid-name-error" : undefined} />
        <${FieldError} id="valid-name-error">${errors.name}</${FieldError}>
      </div>

      <div>
        <label className="lab-label" htmlFor="valid-email">Email</label>
        <input className="lab-field" id="valid-email" name="email"
          type="email" value=${form.email} onChange=${handleChange}
          aria-invalid=${Boolean(errors.email)}
          aria-describedby=${errors.email ? "valid-email-error" : undefined} />
        <${FieldError} id="valid-email-error">${errors.email}</${FieldError}>
      </div>

      <div>
        <label className="lab-label" htmlFor="valid-password">Password</label>
        <input className="lab-field" id="valid-password" name="password"
          type="password" value=${form.password} onChange=${handleChange}
          aria-invalid=${Boolean(errors.password)}
          aria-describedby=${errors.password ? "valid-password-error" : undefined} />
        <${FieldError} id="valid-password-error">${errors.password}</${FieldError}>
      </div>
    </div>

    <div className="lab-actions">
      <button className="lab-btn" type="submit">Validate and submit</button>
    </div>

    ${done && html`
      <p className="lab-notice" role="status">
        All fields passed validation. The form object was logged to the console.
      </p>
    `}
  </form>`;
}

function BioExercise() {
  const [bio, setBio] = useState("");
  const limit = 200;

  return html`<section className="lab-card">
    <h2>Bio with a 200-character limit</h2>
    <p className="lab-muted">
      The value is controlled and sliced to the maximum length while
      the user types.
    </p>
    <label className="lab-label" htmlFor="bio-limit">Biography</label>
    <textarea className="lab-field" id="bio-limit" rows="5"
      maxLength=${limit} value=${bio}
      onChange=${e => setBio(e.target.value.slice(0, limit))}
      placeholder="Tell us something about yourself" />
    <div className="lab-counter">
      <span>Live character count</span>
      <strong>${bio.length} / ${limit}</strong>
    </div>
    <div className="lab-preview">
      ${bio || "Your bio preview will appear here."}
    </div>
  </section>`;
}

function ContactExercise() {
  const EMPTY = { name: "", email: "", message: "" };
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submittedName, setSubmittedName] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: "" }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const next = {};

    if (!form.name.trim()) next.name = "Name is required.";
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!emailPattern.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!form.message.trim()) next.message = "Message is required.";

    setErrors(next);
    if (Object.keys(next).length) return;

    console.log("Contact demo submission:", form);
    setSubmittedName(form.name.trim());
    setForm(EMPTY);
  }

  if (submittedName) {
    return html`<section className="lab-card">
      <h2>Thank you, ${submittedName}.</h2>
      <p className="lab-notice" role="status">
        Your sample message passed validation. Nothing was sent to a server.
      </p>
      <button className="lab-btn" type="button"
        onClick=${() => { setSubmittedName(""); setErrors({}); }}>
        Send another demo message
      </button>
    </section>`;
  }

  return html`<form className="lab-card" onSubmit=${handleSubmit} noValidate>
    <h2>Accessible contact form</h2>
    <p className="lab-muted">
      Name, email and message are required. Validation errors appear
      beside their fields.
    </p>

    <div className="lab-grid">
      <div>
        <label className="lab-label" htmlFor="contact-ex-name">Name</label>
        <input className="lab-field" id="contact-ex-name" name="name"
          value=${form.name} onChange=${handleChange}
          aria-invalid=${Boolean(errors.name)}
          aria-describedby=${errors.name ? "contact-ex-name-error" : undefined} />
        <${FieldError} id="contact-ex-name-error">${errors.name}</${FieldError}>
      </div>

      <div>
        <label className="lab-label" htmlFor="contact-ex-email">Email</label>
        <input className="lab-field" id="contact-ex-email" name="email"
          type="email" value=${form.email} onChange=${handleChange}
          aria-invalid=${Boolean(errors.email)}
          aria-describedby=${errors.email ? "contact-ex-email-error" : undefined} />
        <${FieldError} id="contact-ex-email-error">${errors.email}</${FieldError}>
      </div>
    </div>

    <label className="lab-label" htmlFor="contact-ex-message">Message</label>
    <textarea className="lab-field" id="contact-ex-message" name="message"
      rows="5" value=${form.message} onChange=${handleChange}
      aria-invalid=${Boolean(errors.message)}
      aria-describedby=${errors.message ? "contact-ex-message-error" : undefined} />
    <${FieldError} id="contact-ex-message-error">${errors.message}</${FieldError}>

    <div className="lab-actions">
      <button className="lab-btn" type="submit">
        Preview contact submission
      </button>
    </div>
  </form>`;
}

function SkillsExercise() {
  const [draft, setDraft] = useState("");
  const [skills, setSkills] = useState(["HTML", "CSS", "JavaScript"]);
  const [message, setMessage] = useState("");

  function addSkill(event) {
    event.preventDefault();
    const next = draft.trim();

    if (!next) {
      setMessage("Enter a skill name first.");
      return;
    }

    if (skills.some(skill => skill.toLowerCase() === next.toLowerCase())) {
      setMessage("That skill is already in the list.");
      return;
    }

    setSkills(current => [...current, next]);
    setDraft("");
    setMessage(`${next} added.`);
  }

  function removeSkill(skill) {
    setSkills(current => current.filter(item => item !== skill));
    setMessage(`${skill} removed.`);
  }

  return html`<section className="lab-card">
    <h2>Skill tags</h2>
    <p className="lab-muted">
      Press Enter to add a skill. Remove a tag with its × control.
    </p>

    <form className="lab-actions" onSubmit=${addSkill}>
      <label className="lab-label" htmlFor="skill-entry">New skill</label>
      <input className="lab-field" id="skill-entry"
        value=${draft} onChange=${e => setDraft(e.target.value)}
        placeholder="e.g. React" />
      <button className="lab-btn" type="submit">Add skill</button>
    </form>

    <div className="lab-tags" aria-label="Selected skills">
      ${skills.map(skill => html`
        <span className="lab-tag" key=${skill}>
          ${skill}
          <button type="button" aria-label=${`Remove ${skill}`}
            onClick=${() => removeSkill(skill)}>×</button>
        </span>
      `)}
    </div>

    <p className="lab-help" role="status">
      ${message || `${skills.length} skills selected.`}
    </p>
  </section>`;
}

function WizardChallenge() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
    role: "",
    subscribe: false
  });
  const [complete, setComplete] = useState(false);

  function update(event) {
    const { name, value, type, checked } = event.target;
    setForm(current => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
    setComplete(false);
  }

  const errors = {};

  if (step === 1) {
    if (form.name.trim().length < 2) {
      errors.name = "Enter your name (at least 2 characters).";
    }
    if (!emailPattern.test(form.email.trim())) {
      errors.email = "Enter a valid email address.";
    }
  }

  if (step === 2) {
    if (form.username.trim().length < 3 || /\s/.test(form.username)) {
      errors.username = "Use at least 3 characters and no spaces.";
    }
    if (form.password.length < 8) {
      errors.password = "Use at least 8 characters.";
    }
    if (form.confirmPassword !== form.password || !form.confirmPassword) {
      errors.confirmPassword = "The confirmation must match the password.";
    }
  }

  if (step === 3 && !form.role) {
    errors.role = "Choose Student, TA or Instructor.";
  }

  const valid = Object.keys(errors).length === 0;

  function next(event) {
    event.preventDefault();
    if (valid) setStep(current => Math.min(3, current + 1));
  }

  function finish(event) {
    event.preventDefault();
    if (!valid) return;
    console.log("Completed registration object:", form);
    setComplete(true);
  }

  return html`<form className="lab-card"
    onSubmit=${step < 3 ? next : finish} noValidate>

    <div className="lab-row-between">
      <h2>Registration · Step ${step} of 3</h2>
      <strong>${Math.round(step / 3 * 100)}%</strong>
    </div>

    <div className="lab-progress" role="progressbar"
      aria-label="Registration progress"
      aria-valuemin="1" aria-valuemax="3" aria-valuenow=${step}>
      <span style=${{width: `${step / 3 * 100}%`}}></span>
    </div>

    <div className="lab-stepper">
      <span className=${`lab-step ${step >= 1 ? "active" : ""}`}></span>
      <span className=${`lab-step ${step >= 2 ? "active" : ""}`}></span>
      <span className=${`lab-step ${step >= 3 ? "active" : ""}`}></span>
    </div>

    ${step === 1 && html`<section>
      <h3>Personal information</h3>

      <label className="lab-label" htmlFor="wizard-name">Name</label>
      <input className="lab-field" id="wizard-name" name="name"
        value=${form.name} onChange=${update}
        aria-invalid=${Boolean(errors.name)}
        aria-describedby=${errors.name ? "wizard-name-error" : undefined} />
      <${FieldError} id="wizard-name-error">${errors.name}</${FieldError}>

      <label className="lab-label" htmlFor="wizard-email">Email</label>
      <input className="lab-field" id="wizard-email" name="email"
        type="email" value=${form.email} onChange=${update}
        aria-invalid=${Boolean(errors.email)}
        aria-describedby=${errors.email ? "wizard-email-error" : undefined} />
      <${FieldError} id="wizard-email-error">${errors.email}</${FieldError}>
    </section>`}

    ${step === 2 && html`<section>
      <h3>Account setup</h3>

      <label className="lab-label" htmlFor="wizard-username">Username</label>
      <input className="lab-field" id="wizard-username" name="username"
        value=${form.username} onChange=${update}
        autoComplete="username"
        aria-invalid=${Boolean(errors.username)}
        aria-describedby=${errors.username ? "wizard-username-error" : undefined} />
      <${FieldError} id="wizard-username-error">${errors.username}</${FieldError}>

      <label className="lab-label" htmlFor="wizard-password">Password</label>
      <input className="lab-field" id="wizard-password" name="password"
        type="password" value=${form.password} onChange=${update}
        autoComplete="new-password"
        aria-invalid=${Boolean(errors.password)}
        aria-describedby=${errors.password ? "wizard-password-error" : undefined} />
      <${FieldError} id="wizard-password-error">${errors.password}</${FieldError}>

      <label className="lab-label" htmlFor="wizard-confirm">Confirm password</label>
      <input className="lab-field" id="wizard-confirm" name="confirmPassword"
        type="password" value=${form.confirmPassword} onChange=${update}
        autoComplete="new-password"
        aria-invalid=${Boolean(errors.confirmPassword)}
        aria-describedby=${errors.confirmPassword ? "wizard-confirm-error" : undefined} />
      <${FieldError} id="wizard-confirm-error">${errors.confirmPassword}</${FieldError}>
    </section>`}

    ${step === 3 && html`<section>
      <h3>Preferences and review</h3>

      <fieldset aria-describedby=${errors.role ? "wizard-role-error" : undefined}>
        <legend>Choose a role</legend>
        <div className="lab-options">
          ${["Student","TA","Instructor"].map(role => html`
            <label className="lab-option" key=${role}>
              <input type="radio" name="role" value=${role}
                checked=${form.role === role} onChange=${update} />
              ${role}
            </label>
          `)}
        </div>
      </fieldset>

      <${FieldError} id="wizard-role-error">${errors.role}</${FieldError}>

      <label className="lab-option">
        <input type="checkbox" name="subscribe"
          checked=${form.subscribe} onChange=${update} />
        Subscribe to the newsletter
      </label>

      <h3>Read-only review</h3>
      <dl className="lab-kv">
        <dt>Name</dt><dd>${form.name}</dd>
        <dt>Email</dt><dd>${form.email}</dd>
        <dt>Username</dt><dd>${form.username}</dd>
        <dt>Role</dt><dd>${form.role || "Not selected"}</dd>
        <dt>Newsletter</dt><dd>${form.subscribe ? "Yes" : "No"}</dd>
      </dl>
    </section>`}

    <div className="lab-actions">
      ${step > 1 && html`
        <button className="lab-btn secondary" type="button"
          onClick=${() => {
            setStep(current => current - 1);
            setComplete(false);
          }}>
          Previous
        </button>
      `}

      ${step < 3
        ? html`<button className="lab-btn" type="submit" disabled=${!valid}>Next</button>`
        : html`<button className="lab-btn" type="submit" disabled=${!valid}>Complete registration</button>`
      }
    </div>

    <p className="lab-help">
      Next is disabled until the current step passes validation.
      Previous keeps all entered values.
    </p>

    ${complete && html`
      <p className="lab-notice" role="status">
        Registration complete. The full object has been logged to the console.
      </p>
    `}
  </form>`;
}

function ProfileHomework() {
  const [form, setForm] = useState({
    name: "",
    studentId: "",
    major: "",
    year: "",
    bio: ""
  });

  const [photo, setPhoto] = useState({ name: "", data: "" });
  const [skills, setSkills] = useState(["React", "Forms"]);
  const [skillDraft, setSkillDraft] = useState("");
  const [errors, setErrors] = useState({});
  const [profile, setProfile] = useState(null);
  const photoRef = useRef(null);

  function update(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: "" }));
    setProfile(null);
  }

  function choosePhoto() {
    const file = photoRef.current?.files?.[0];

    if (!file) {
      setPhoto({ name: "", data: "" });
      return;
    }

    if (!file.type.startsWith("image/")) {
      setPhoto({ name: "", data: "" });
      setErrors(current => ({
        ...current,
        photo: "Choose an image file."
      }));
      photoRef.current.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setPhoto({
        name: file.name,
        data: String(reader.result || "")
      });
      setErrors(current => ({ ...current, photo: "" }));
      setProfile(null);
    };

    reader.onerror = () => {
      setErrors(current => ({
        ...current,
        photo: "The selected image could not be read."
      }));
    };

    reader.readAsDataURL(file);
  }

  function addSkill(event) {
    if (event?.preventDefault) event.preventDefault();

    const next = skillDraft.trim();

    if (
      !next ||
      skills.some(item => item.toLowerCase() === next.toLowerCase())
    ) {
      return;
    }

    setSkills(current => [...current, next]);
    setSkillDraft("");
  }

  function submit(event) {
    event.preventDefault();
    const next = {};

    if (!form.name.trim()) next.name = "Name is required.";

    if (!/^\d{10}$/.test(form.studentId)) {
      next.studentId = "Student ID must contain exactly 10 digits.";
    }

    if (!form.major) next.major = "Choose a major.";
    if (!form.year) next.year = "Choose a study year.";
    if (!form.bio.trim()) next.bio = "Bio is required.";

    if (form.bio.length > 200) {
      next.bio = "Bio must be no longer than 200 characters.";
    }

    if (!photo.data) next.photo = "Choose a profile photo.";

    setErrors(next);
    if (Object.keys(next).length) return;

    const completeProfile = {
      ...form,
      photoName: photo.name,
      skills
    };

    console.log("Student profile preview:", completeProfile);

    setProfile({
      ...completeProfile,
      photoData: photo.data
    });
  }

  return html`<div className="lab-grid">
    <form className="lab-card" onSubmit=${submit} noValidate>
      <h2>Student Profile Editor</h2>
      <p className="lab-muted">
        Required fields: name, 10-digit ID, major, year, bio and a photo.
        The selected file is read through a ref.
      </p>

      <label className="lab-label" htmlFor="profile-name">Full name</label>
      <input className="lab-field" id="profile-name" name="name"
        value=${form.name} onChange=${update}
        aria-invalid=${Boolean(errors.name)}
        aria-describedby=${errors.name ? "profile-name-error" : undefined} />
      <${FieldError} id="profile-name-error">${errors.name}</${FieldError}>

      <label className="lab-label" htmlFor="profile-id">
        Student ID · exactly 10 digits
      </label>
      <input className="lab-field" id="profile-id" name="studentId"
        inputMode="numeric" maxLength="10"
        value=${form.studentId}
        onChange=${e => update({
          target: {
            name: "studentId",
            value: e.target.value.replace(/\D/g, "").slice(0, 10)
          }
        })}
        aria-invalid=${Boolean(errors.studentId)}
        aria-describedby=${errors.studentId ? "profile-id-error" : undefined} />
      <${FieldError} id="profile-id-error">${errors.studentId}</${FieldError}>

      <label className="lab-label" htmlFor="profile-major">Major</label>
      <select className="lab-field" id="profile-major" name="major"
        value=${form.major} onChange=${update}
        aria-invalid=${Boolean(errors.major)}
        aria-describedby=${errors.major ? "profile-major-error" : undefined}>
        <option value="">Choose your major</option>
        <option value="Computer Engineering">Computer Engineering</option>
        <option value="Computer Science">Computer Science</option>
        <option value="Software Engineering">Software Engineering</option>
        <option value="Other">Other</option>
      </select>
      <${FieldError} id="profile-major-error">${errors.major}</${FieldError}>

      <fieldset aria-describedby=${errors.year ? "profile-year-error" : undefined}>
        <legend>Year of study</legend>
        <div className="lab-options">
          ${["1","2","3","4"].map(value => html`
            <label className="lab-option" key=${value}>
              <input type="radio" name="year" value=${value}
                checked=${form.year === value} onChange=${update} />
              Year ${value}
            </label>
          `)}
        </div>
      </fieldset>
      <${FieldError} id="profile-year-error">${errors.year}</${FieldError}>

      <label className="lab-label" htmlFor="profile-bio">Bio</label>
      <textarea className="lab-field" id="profile-bio" name="bio"
        rows="4" maxLength="200" value=${form.bio}
        onChange=${update}
        aria-invalid=${Boolean(errors.bio)}
        aria-describedby="profile-bio-count${errors.bio ? " profile-bio-error" : ""}" />
      <div className="lab-counter" id="profile-bio-count" aria-live="polite">
        <span>Live character count</span>
        <strong>${form.bio.length} / 200</strong>
      </div>
      <${FieldError} id="profile-bio-error">${errors.bio}</${FieldError}>

      <label className="lab-label" htmlFor="profile-photo">Profile photo</label>
      <input id="profile-photo" type="file" accept="image/*"
        ref=${photoRef} onChange=${choosePhoto}
        aria-invalid=${Boolean(errors.photo)}
        aria-describedby=${errors.photo ? "profile-photo-error" : undefined} />
      <p className="lab-help">${photo.name || "No image selected"}</p>
      <${FieldError} id="profile-photo-error">${errors.photo}</${FieldError}>

      <h3>Skills · optional stretch task</h3>
      <div className="lab-actions">
        <input className="lab-field" aria-label="Add a skill"
          value=${skillDraft}
          onChange=${e => setSkillDraft(e.target.value)}
          onKeyDown=${e => {
            if (e.key === "Enter") addSkill(e);
          }}
          placeholder="Type a skill and press Enter" />
        <button className="lab-btn secondary" type="button" onClick=${addSkill}>
          Add
        </button>
      </div>

      <div className="lab-tags">
        ${skills.map(skill => html`
          <span className="lab-tag" key=${skill}>
            ${skill}
            <button type="button" aria-label=${`Remove ${skill}`}
              onClick=${() => setSkills(current =>
                current.filter(item => item !== skill)
              )}>×</button>
          </span>
        `)}
      </div>

      <div className="lab-actions">
        <button className="lab-btn" type="submit">Save profile preview</button>
      </div>
    </form>

    <aside className="lab-card">
      <h2>Profile Preview</h2>

      ${profile
        ? html`<div>
            <div className="lab-photo">
              <img src=${profile.photoData}
                alt=${`Profile photo of ${profile.name}`} />
            </div>
            <h3>${profile.name}</h3>
            <p className="lab-muted">
              ID ${profile.studentId} · Year ${profile.year}
            </p>
            <p><strong>${profile.major}</strong></p>
            <p>${profile.bio}</p>
            <p className="lab-help">Photo: ${profile.photoName}</p>
            <div className="lab-tags">
              ${profile.skills.map(skill => html`
                <span className="lab-tag" key=${skill}>${skill}</span>
              `)}
            </div>
            <p className="lab-notice" role="status">
              Profile preview created successfully. Nothing was uploaded to a server.
            </p>
          </div>`
        : html`<div className="lab-preview">
            <div className="lab-photo">MM</div>
            <p className="lab-muted">
              Complete all required fields and save to see your profile card here.
            </p>
          </div>`
      }
    </aside>
  </div>`;
}

function CourseFeedbackLab() {
  const EMPTY = {
    name: "",
    studentId: "",
    rating: "",
    topics: [],
    comments: ""
  };

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submittedName, setSubmittedName] = useState("");

  const ratings = [
    { value: "1", label: "1 · Needs improvement" },
    { value: "2", label: "2 · Fair" },
    { value: "3", label: "3 · Good" },
    { value: "4", label: "4 · Very good" },
    { value: "5", label: "5 · Excellent" }
  ];

  const topics = [
    "Lecture clarity",
    "Hands-on examples",
    "Assignment difficulty",
    "Learning materials",
    "Course pace"
  ];

  function update(event) {
    const { name, value, type, checked } = event.target;

    if (name === "topics") {
      setForm(current => ({
        ...current,
        topics: checked
          ? [...current.topics, value]
          : current.topics.filter(item => item !== value)
      }));
    } else {
      setForm(current => ({
        ...current,
        [name]: type === "checkbox" ? checked : value
      }));
    }

    setErrors(current => ({ ...current, [name]: "" }));
  }

  function submit(event) {
    event.preventDefault();
    const next = {};

    if (!form.name.trim()) {
      next.name = "Student name is required.";
    }

    if (!/^\d{8}$/.test(form.studentId)) {
      next.studentId = "For this supplemental exercise, enter exactly 8 digits.";
    }

    if (!form.rating) next.rating = "Choose a star rating.";

    setErrors(next);
    if (Object.keys(next).length) return;

    console.log("Supplemental course feedback:", form);
    setSubmittedName(form.name.trim());
  }

  const canSubmit =
    Boolean(form.name.trim()) &&
    /^\d{8}$/.test(form.studentId) &&
    Boolean(form.rating);

  if (submittedName) {
    return html`<section className="lab-card">
      <p className="lab-eyebrow">Feedback preview</p>
      <h2>Thank you, ${submittedName}.</h2>
      <p className="lab-notice" role="status">
        Your sample feedback was validated and logged to the browser console.
        This page does not send it to the university.
      </p>
      <button className="lab-btn" type="button"
        onClick=${() => {
          setForm(EMPTY);
          setErrors({});
          setSubmittedName("");
        }}>
        Submit another response
      </button>
    </section>`;
  }

  return html`<form className="lab-card" onSubmit=${submit} noValidate>
    <h2>Course Feedback Form</h2>
    <p className="lab-muted">
      Supplemental practice: required identity and rating fields,
      optional topics, and a live comment counter.
    </p>

    <div className="lab-grid">
      <div>
        <label className="lab-label" htmlFor="feedback-name">Student name *</label>
        <input className="lab-field" id="feedback-name" name="name"
          value=${form.name} onChange=${update}
          aria-invalid=${Boolean(errors.name)}
          aria-describedby=${errors.name ? "feedback-name-error" : undefined} />
        <${FieldError} id="feedback-name-error">${errors.name}</${FieldError}>
      </div>

      <div>
        <label className="lab-label" htmlFor="feedback-id">Student ID · 8 digits *</label>
        <input className="lab-field" id="feedback-id" name="studentId"
          inputMode="numeric" maxLength="8"
          value=${form.studentId}
          onChange=${e => update({
            target: {
              name: "studentId",
              value: e.target.value.replace(/\D/g, "").slice(0, 8)
            }
          })}
          aria-invalid=${Boolean(errors.studentId)}
          aria-describedby=${errors.studentId ? "feedback-id-error" : undefined} />
        <${FieldError} id="feedback-id-error">${errors.studentId}</${FieldError}>
      </div>
    </div>

    <fieldset aria-describedby=${errors.rating ? "feedback-rating-error" : undefined}>
      <legend>Overall rating *</legend>
      <div className="lab-options">
        ${ratings.map(rating => html`
          <label className="lab-option" key=${rating.value}>
            <input type="radio" name="rating" value=${rating.value}
              checked=${form.rating === rating.value}
              onChange=${update} />
            ${rating.label}
          </label>
        `)}
      </div>
    </fieldset>
    <${FieldError} id="feedback-rating-error">${errors.rating}</${FieldError}>

    <fieldset>
      <legend>What helped you learn? (optional)</legend>
      <div className="lab-options">
        ${topics.map(topic => html`
          <label className="lab-option" key=${topic}>
            <input type="checkbox" name="topics" value=${topic}
              checked=${form.topics.includes(topic)}
              onChange=${update} />
            ${topic}
          </label>
        `)}
      </div>
    </fieldset>

    <label className="lab-label" htmlFor="feedback-comments">
      Comments · optional
    </label>
    <textarea className="lab-field" id="feedback-comments" rows="4"
      maxLength="300" name="comments" value=${form.comments}
      onChange=${update} />
    <div className="lab-counter" aria-live="polite">
      <span>Live comment count</span>
      <strong>${form.comments.length} / 300</strong>
    </div>

    <div className="lab-actions">
      <button className="lab-btn" type="submit" disabled=${!canSubmit}>
        Preview feedback
      </button>
    </div>

    <p className="lab-help">
      Complete name, 8-digit ID and rating to enable the button.
      This is supplemental peer-style practice. The official Monday
      homework remains the 10-digit Student Profile Editor above.
    </p>
  </form>`;
}

const labs = {
  controlled: ControlledLab,
  preferences: PreferencesLab,
  shared: SharedHandlerLab,
  validation: ValidationLab,
  bio: BioExercise,
  contact: ContactExercise,
  skills: SkillsExercise,
  wizard: WizardChallenge,
  profile: ProfileHomework,
  feedback: CourseFeedbackLab
};

const labItems = [
  { id: "controlled", label: "Topic 1 · Controlled vs uncontrolled" },
  { id: "preferences", label: "Topic 2 · Input types" },
  { id: "shared", label: "Topic 3 · One shared handler" },
  { id: "validation", label: "Topic 4 · Validation" },
  { id: "bio", label: "Exercise 1 · Bio field" },
  { id: "contact", label: "Exercise 2 · Contact form" },
  { id: "skills", label: "Exercise 3 · Skill picker" },
  { id: "wizard", label: "Challenge · Registration wizard" },
  { id: "profile", label: "Homework · Student Profile Editor" },
  { id: "feedback", label: "Extra · Course feedback" }
];

function LabApp() {
  const [active, setActive] = useState("controlled");
  const ActiveLab = labs[active];

  return html`<div>
    <nav className="lab-tabs" aria-label="Week 13 form topics and exercises">
      ${labItems.map(item => html`
        <button type="button" key=${item.id}
          className=${active === item.id ? "lab-tab active" : "lab-tab"}
          aria-pressed=${active === item.id}
          onClick=${() => setActive(item.id)}>
          ${item.label}
        </button>
      `)}
    </nav>

    <section className="lab-active" aria-live="polite">
      <${ActiveLab} />
    </section>
  </div>`;
}

const mount = document.getElementById("lab-root");

if (!mount) {
  throw new Error("The Week 13 lab root element was not found.");
}

createRoot(mount).render(html`<${LabApp} />`);
