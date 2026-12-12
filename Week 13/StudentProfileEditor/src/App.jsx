import { useEffect, useRef, useState } from 'react';

const initialForm = {
  name: '',
  studentId: '',
  major: '',
  year: '',
  bio: '',
};

function validate(form, photo) {
  const errors = {};

  if (!form.name.trim()) errors.name = 'Enter your name.';
  if (!/^\d{10}$/.test(form.studentId)) {
    errors.studentId = 'Student ID must contain exactly 10 digits.';
  }
  if (!form.major) errors.major = 'Choose a major.';
  if (!form.year) errors.year = 'Choose your year.';
  if (!form.bio.trim()) errors.bio = 'Enter a short bio.';
  if (form.bio.length > 200) errors.bio = 'Bio must be 200 characters or fewer.';
  if (!photo) errors.photo = 'Choose a profile photo.';

  return errors;
}

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [photo, setPhoto] = useState(null);
  const [photoUrl, setPhotoUrl] = useState('');
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const fileInput = useRef(null);

  useEffect(() => {
    if (!photo) {
      setPhotoUrl('');
      return undefined;
    }

    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setSubmitted(false);
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0] ?? null;
    setPhoto(file);
    setErrors((current) => ({ ...current, photo: undefined }));
    setSubmitted(false);
  }

  function addSkill(event) {
    event.preventDefault();
    const skill = skillInput.trim();
    if (!skill) return;

    if (!skills.some((item) => item.toLowerCase() === skill.toLowerCase())) {
      setSkills((current) => [...current, skill]);
    }
    setSkillInput('');
  }

  function removeSkill(skillToRemove) {
    setSkills((current) => current.filter((skill) => skill !== skillToRemove));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(form, photo);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(true);
    }
  }

  function fieldProps(name) {
    return {
      id: name,
      name,
      value: form[name],
      onChange: handleChange,
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? `${name}-error` : undefined,
    };
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">React forms · Week 13</p>
        <h1>Student Profile Editor</h1>
        <p>Complete the form to preview your student profile.</p>
      </header>

      <div className="layout">
        <form className="panel form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="name">Name</label>
            <input {...fieldProps('name')} autoComplete="name" />
            {errors.name && <p className="error" id="name-error">{errors.name}</p>}
          </div>

          <div className="field">
            <label htmlFor="studentId">Student ID</label>
            <input
              {...fieldProps('studentId')}
              inputMode="numeric"
              autoComplete="off"
              maxLength={10}
              placeholder="10 digits"
            />
            {errors.studentId && (
              <p className="error" id="studentId-error">{errors.studentId}</p>
            )}
          </div>

          <div className="field">
            <label htmlFor="major">Major</label>
            <select {...fieldProps('major')}>
              <option value="">Choose a major</option>
              <option>Computer Engineering</option>
              <option>Computer Science</option>
              <option>Software Engineering</option>
              <option>Other</option>
            </select>
            {errors.major && <p className="error" id="major-error">{errors.major}</p>}
          </div>

          <fieldset className="field">
            <legend>Year</legend>
            <div className="radio-row">
              {[1, 2, 3, 4].map((year) => (
                <label key={year} className="radio-option">
                  <input
                    type="radio"
                    name="year"
                    value={String(year)}
                    checked={form.year === String(year)}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.year)}
                    aria-describedby={errors.year ? 'year-error' : undefined}
                  />
                  Year {year}
                </label>
              ))}
            </div>
            {errors.year && <p className="error" id="year-error">{errors.year}</p>}
          </fieldset>

          <div className="field">
            <label htmlFor="bio">Bio</label>
            <textarea
              {...fieldProps('bio')}
              rows="4"
              maxLength="200"
              aria-describedby={errors.bio ? 'bio-count bio-error' : 'bio-count'}
            />
            <p className="hint" id="bio-count">{form.bio.length} / 200 characters</p>
            {errors.bio && <p className="error" id="bio-error">{errors.bio}</p>}
          </div>

          <div className="field">
            <label htmlFor="photo">Profile photo</label>
            <input
              ref={fileInput}
              id="photo"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              aria-invalid={Boolean(errors.photo)}
              aria-describedby={errors.photo ? 'photo-error' : undefined}
            />
            {errors.photo && <p className="error" id="photo-error">{errors.photo}</p>}
          </div>

          <fieldset className="field">
            <legend>Skills <span className="hint">(stretch goal)</span></legend>
            <div className="skill-entry">
              <label className="visually-hidden" htmlFor="skillInput">Add a skill</label>
              <input
                id="skillInput"
                value={skillInput}
                onChange={(event) => setSkillInput(event.target.value)}
                placeholder="Type a skill and press Enter"
              />
              <button type="button" onClick={addSkill}>Add</button>
            </div>
            <ul className="skill-list">
              {skills.map((skill) => (
                <li key={skill}>
                  {skill}
                  <button
                    type="button"
                    className="remove-skill"
                    aria-label={`Remove ${skill}`}
                    onClick={() => removeSkill(skill)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>

          <button className="submit-button" type="submit">Preview profile</button>
        </form>

        <section className="panel preview" aria-labelledby="preview-title" aria-live="polite">
          <h2 id="preview-title">Profile Preview</h2>
          {submitted ? (
            <article className="profile-card">
              {photoUrl && <img className="avatar" src={photoUrl} alt={`Profile of ${form.name}`} />}
              <h3>{form.name}</h3>
              <p className="muted">{form.major} · Year {form.year}</p>
              <p><strong>Student ID:</strong> {form.studentId}</p>
              <p>{form.bio}</p>
              {skills.length > 0 && (
                <ul className="preview-skills">
                  {skills.map((skill) => <li key={skill}>{skill}</li>)}
                </ul>
              )}
            </article>
          ) : (
            <p className="hint">Your completed profile will appear here after validation.</p>
          )}
        </section>
      </div>
    </main>
  );
}
