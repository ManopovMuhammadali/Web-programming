import { useEffect, useRef, useState } from 'react';

const projects = [
  { title: 'Interactive To-Do List', description: 'A task manager with filters.', tech: 'JavaScript', github: 'https://github.com/ManopovMuhammadali/Web-programming', demo: '../../Week%203/Week%203%20Assignment%202/E4_ToDoList.html' },
  { title: 'Color Palette', description: 'An interactive palette with saved colors.', tech: 'JavaScript', github: 'https://github.com/ManopovMuhammadali/Web-programming', demo: '../../Week%204/Week%204/ColorPalette.html' },
  { title: 'Book Search', description: 'Search books using the Open Library API.', tech: 'Fetch API', github: 'https://github.com/ManopovMuhammadali/Web-programming', demo: '../../Week%207/book-search.html' },
];

const students = [
  { name: 'Muhammadali Manopov', studentId: '202537299', major: 'Computer Engineering', year: 1, gpa: '3.8' },
  { name: 'Student Example A', studentId: '202600001', major: 'Computer Science', year: 2, gpa: '3.6' },
  { name: 'Student Example B', studentId: '202600002', major: 'Software Engineering', year: 3, gpa: '3.9' },
];

const products = [
  { id: 1, name: 'Coffee', price: 4500 },
  { id: 2, name: 'Sandwich', price: 7000 },
  { id: 3, name: 'Water', price: 1000 },
  { id: 4, name: 'Salad', price: 6500 },
  { id: 5, name: 'Tea', price: 3500 },
];

function ProjectCard({ project }) {
  return (
    <article className="card">
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <p><strong>{project.tech}</strong></p>
      <a href={project.github} target="_blank" rel="noreferrer">GitHub</a>
      {' · '}
      <a href={project.demo}>Demo</a>
    </article>
  );
}

function Gallery() {
  const [filter, setFilter] = useState('All');
  const techs = ['All', ...new Set(projects.map(project => project.tech))];
  const shown = filter === 'All' ? projects : projects.filter(project => project.tech === filter);

  return (
    <section>
      <h2>Week 11 · Portfolio Gallery</h2>
      <label htmlFor="tech-filter">Filter by technology</label>{' '}
      <select id="tech-filter" value={filter} onChange={event => setFilter(event.target.value)}>
        {techs.map(tech => <option key={tech}>{tech}</option>)}
      </select>
      <div className="grid">{shown.map(project => <ProjectCard key={project.title} project={project} />)}</div>
    </section>
  );
}

function StudentProfileCard({ name, studentId, major, year, gpa }) {
  return (
    <article className="card">
      <h3>{name}</h3>
      <p>Student ID: {studentId}</p>
      <p>{major} · Year {year}</p>
      <p>GPA: {gpa}</p>
    </article>
  );
}

function StudentDirectory() {
  return (
    <section>
      <h2>Week 11 · Student Directory (assumed task)</h2>
      <div className="grid">
        {students.map(student => <StudentProfileCard key={student.studentId} {...student} />)}
      </div>
    </section>
  );
}

function ShoppingCart() {
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('week12-cart') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('week12-cart', JSON.stringify(cart));
  }, [cart]);

  function changeQuantity(id, amount) {
    setCart(current => current
      .map(item => item.id === id ? { ...item, quantity: Math.max(0, item.quantity + amount) } : item)
      .filter(item => item.quantity > 0));
  }

  function addProduct(product) {
    setCart(current => {
      const existing = current.find(item => item.id === product.id);
      if (existing) return current.map(item => item.id === product.id
        ? { ...item, quantity: item.quantity + 1 } : item);
      return [...current, { ...product, quantity: 1 }];
    });
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <section>
      <h2>Week 12 · Shopping Cart</h2>
      <div className="grid">
        <div>
          <h3>Products</h3>
          {products.map(product => (
            <article className="card" key={product.id}>
              <h4>{product.name}</h4>
              <p>₩{product.price.toLocaleString()}</p>
              <button type="button" onClick={() => addProduct(product)}>Add</button>
            </article>
          ))}
        </div>
        <div>
          <h3>Your cart</h3>
          {cart.length === 0 && <p>Your cart is empty.</p>}
          {cart.map(item => (
            <article className="card" key={item.id}>
              <strong>{item.name}</strong> — ₩{item.price.toLocaleString()}
              <p>
                <button type="button" onClick={() => changeQuantity(item.id, -1)} aria-label={`Decrease ${item.name}`}>−</button>
                {' '}{item.quantity}{' '}
                <button type="button" onClick={() => changeQuantity(item.id, 1)} aria-label={`Increase ${item.name}`}>+</button>
                {' '}
                <button type="button" onClick={() => setCart(current => current.filter(row => row.id !== item.id))}>Remove</button>
              </p>
            </article>
          ))}
          <p><strong>Total: ₩{total.toLocaleString()}</strong></p>
        </div>
      </div>
    </section>
  );
}

function WeatherDashboard() {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!location) return undefined;
    const controller = new AbortController();

    async function loadWeather() {
      setLoading(true);
      setError('');
      setWeather(null);

      try {
        let latitude = location.latitude;
        let longitude = location.longitude;
        let label = location.label;

        if (location.city) {
          const geoUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
          geoUrl.search = new URLSearchParams({ name: location.city, count: '1', language: 'en', format: 'json' });
          const geoResponse = await fetch(geoUrl, { signal: controller.signal });
          if (!geoResponse.ok) throw new Error(`Geocoding failed (${geoResponse.status}).`);
          const geoData = await geoResponse.json();
          const place = geoData.results?.[0];
          if (!place) throw new Error('City not found.');
          latitude = place.latitude;
          longitude = place.longitude;
          label = `${place.name}${place.country ? `, ${place.country}` : ''}`;
        }

        const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');
        weatherUrl.search = new URLSearchParams({
          latitude: String(latitude),
          longitude: String(longitude),
          current: 'temperature_2m,wind_speed_10m,weather_code',
          timezone: 'auto',
        });
        const response = await fetch(weatherUrl, { signal: controller.signal });
        if (!response.ok) throw new Error(`Weather request failed (${response.status}).`);
        const data = await response.json();
        setWeather({ label, current: data.current });
      } catch (caught) {
        if (caught.name !== 'AbortError') setError(caught.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadWeather();
    return () => controller.abort();
  }, [location]);

  function submit(event) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    const pair = value.split(',').map(part => part.trim());
    if (pair.length === 2 && pair.every(part => Number.isFinite(Number(part)))) {
      setLocation({ latitude: Number(pair[0]), longitude: Number(pair[1]), label: `${pair[0]}, ${pair[1]}` });
    } else {
      setLocation({ city: value });
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => setLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        label: 'Your location',
      }),
      () => setError('Could not access your location. Enter a city or coordinates instead.'),
    );
  }

  return (
    <section>
      <h2>Week 12 · Weather Dashboard</h2>
      <form onSubmit={submit}>
        <label htmlFor="weather-query">City or latitude, longitude</label>{' '}
        <input id="weather-query" value={query} onChange={event => setQuery(event.target.value)} placeholder="Seoul or 37.56, 126.98" required />
        <button type="submit">Search</button>
        <button type="button" onClick={useMyLocation}>Use my location</button>
      </form>
      {loading && <p role="status">Loading weather…</p>}
      {error && <p role="alert">{error}</p>}
      {weather && (
        <article className="card">
          <h3>{weather.label}</h3>
          <p>Temperature: {weather.current.temperature_2m} °C</p>
          <p>Wind: {weather.current.wind_speed_10m} km/h</p>
          <p>Weather code: {weather.current.weather_code}</p>
        </article>
      )}
    </section>
  );
}

function ProfileEditor() {
  const [form, setForm] = useState({ name: '', studentId: '', major: '', year: '', bio: '' });
  const [photo, setPhoto] = useState(null);
  const [photoUrl, setPhotoUrl] = useState('');
  const [skills, setSkills] = useState([]);
  const [skill, setSkill] = useState('');
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (!photo) { setPhotoUrl(''); return undefined; }
    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function update(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: '' }));
    setSubmitted(false);
  }

  function addSkill() {
    const value = skill.trim();
    if (value && !skills.some(item => item.toLowerCase() === value.toLowerCase())) {
      setSkills(current => [...current, value]);
    }
    setSkill('');
  }

  function submit(event) {
    event.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Enter your name.';
    if (!/^\d{10}$/.test(form.studentId)) next.studentId = 'Use exactly 10 digits.';
    if (!form.major) next.major = 'Choose a major.';
    if (!form.year) next.year = 'Choose a year.';
    if (!form.bio.trim() || form.bio.length > 200) next.bio = 'Enter a bio of 1–200 characters.';
    if (!photo) next.photo = 'Choose a photo.';
    setErrors(next);
    if (Object.keys(next).length === 0) setSubmitted(true);
  }

  return (
    <section>
      <h2>Week 13 · Student Profile Editor</h2>
      <form className="stack" onSubmit={submit} noValidate>
        <label>Name <input name="name" value={form.name} onChange={update} /></label>
        {errors.name && <p className="error">{errors.name}</p>}

        <label>Student ID <input name="studentId" inputMode="numeric" maxLength="10" value={form.studentId} onChange={update} /></label>
        {errors.studentId && <p className="error">{errors.studentId}</p>}

        <label>Major
          <select name="major" value={form.major} onChange={update}>
            <option value="">Choose one</option>
            <option>Computer Engineering</option>
            <option>Computer Science</option>
            <option>Software Engineering</option>
            <option>Other</option>
          </select>
        </label>
        {errors.major && <p className="error">{errors.major}</p>}

        <fieldset>
          <legend>Year</legend>
          {[1, 2, 3, 4].map(year => (
            <label key={year} className="inline">
              <input type="radio" name="year" value={String(year)} checked={form.year === String(year)} onChange={update} />
              Year {year}
            </label>
          ))}
        </fieldset>
        {errors.year && <p className="error">{errors.year}</p>}

        <label>Bio ({form.bio.length}/200)
          <textarea name="bio" maxLength="200" value={form.bio} onChange={update} />
        </label>
        {errors.bio && <p className="error">{errors.bio}</p>}

        <label>Photo <input ref={fileRef} type="file" accept="image/*" onChange={event => setPhoto(event.target.files?.[0] || null)} /></label>
        {errors.photo && <p className="error">{errors.photo}</p>}

        <label>Skills (stretch goal)
          <input value={skill} onChange={event => setSkill(event.target.value)}
            onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addSkill(); } }} />
        </label>
        <button type="button" onClick={addSkill}>Add skill</button>
        <ul>{skills.map(item => (
          <li key={item}>{item} <button type="button" onClick={() => setSkills(current => current.filter(value => value !== item))}>Remove</button></li>
        ))}</ul>

        <button type="submit">Preview profile</button>
      </form>

      <div aria-live="polite">
        {submitted && (
          <article className="card">
            <h3>Profile Preview</h3>
            {photoUrl && <img className="avatar" src={photoUrl} alt={`Profile of ${form.name}`} />}
            <p><strong>{form.name}</strong> · {form.major} · Year {form.year}</p>
            <p>Student ID: {form.studentId}</p>
            <p>{form.bio}</p>
            <p>{skills.join(' · ')}</p>
          </article>
        )}
      </div>
    </section>
  );
}

export default function App() {
  const [page, setPage] = useState('gallery');
  const pages = {
    gallery: <Gallery />,
    directory: <StudentDirectory />,
    cart: <ShoppingCart />,
    weather: <WeatherDashboard />,
    profile: <ProfileEditor />,
  };

  return (
    <main className="container">
      <header>
        <h1>Web Programming React Assignments</h1>
        <nav aria-label="Assignment navigation">
          {Object.keys(pages).map(key => (
            <button type="button" key={key} onClick={() => setPage(key)}>
              {key[0].toUpperCase() + key.slice(1)}
            </button>
          ))}
        </nav>
      </header>
      {pages[page]}
    </main>
  );
}
