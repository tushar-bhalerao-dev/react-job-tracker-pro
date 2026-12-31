import { useEffect, useMemo, useState } from 'react';
import { STATUSES, filterApplications, normaliseApplication, sortApplications, summarise, toCsv } from './lib/tracker-utils.js';

const STORAGE_KEY = 'react-job-tracker-pro-v1';
const emptyForm = { company: '', role: '', location: '', status: 'Applied', appliedOn: '', link: '', notes: '' };
const seed = [
  { id: 'seed-1', company: 'Example Tech', role: 'Frontend Developer', location: 'Pune', status: 'Shortlisted', appliedOn: '2026-12-28', link: '', notes: 'Demo entry — replace with your applications.' },
  { id: 'seed-2', company: 'Remote Labs', role: 'React Developer', location: 'Remote', status: 'Applied', appliedOn: '2026-12-30', link: '', notes: 'Follow up after one week.' },
];

function loadApplications() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : seed;
  } catch {
    return seed;
  }
}

export default function App() {
  const [applications, setApplications] = useState(loadApplications);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  }, [applications]);

  const visible = useMemo(
    () => sortApplications(filterApplications(applications, { query, status: statusFilter }), sortBy),
    [applications, query, statusFilter, sortBy],
  );
  const summary = useMemo(() => summarise(applications), [applications]);

  function handleSubmit(event) {
    event.preventDefault();
    try {
      const application = normaliseApplication({ ...form, id: editingId || undefined });
      setApplications((current) => editingId
        ? current.map((app) => (app.id === editingId ? application : app))
        : [application, ...current]);
      setForm(emptyForm);
      setEditingId(null);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(app) {
    setForm(app);
    setEditingId(app.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function remove(id) {
    setApplications((current) => current.filter((app) => app.id !== id));
    if (editingId === id) { setEditingId(null); setForm(emptyForm); }
  }

  function exportCsv() {
    const blob = new Blob([toCsv(applications)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'job-applications.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">React · Vite · LocalStorage</p>
        <h1>Job Tracker Pro</h1>
        <p>Track every application, shortlist, interview and offer in one clean dashboard — with search, filters, stats and CSV export. Your data stays in your browser.</p>
      </header>

      <section className="stats" aria-label="Application summary">
        <article><strong>{summary.total}</strong><span>Total applications</span></article>
        <article><strong>{summary.active}</strong><span>Active</span></article>
        <article><strong>{summary.byStatus.Interview}</strong><span>Interviews</span></article>
        <article><strong>{summary.responseRate}%</strong><span>Progress rate</span></article>
      </section>

      <section className="panel">
        <h2>{editingId ? 'Edit application' : 'Add application'}</h2>
        <form onSubmit={handleSubmit} className="form">
          <label>Company<input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="e.g. Acme Technologies" required /></label>
          <label>Role<input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="e.g. Frontend Developer" required /></label>
          <label>Location<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Pune / Remote" /></label>
          <label>Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <label>Applied on<input type="date" value={form.appliedOn} onChange={(e) => setForm({ ...form, appliedOn: e.target.value })} /></label>
          <label>Job link<input type="url" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://…" /></label>
          <label className="wide">Notes<textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Referral, follow-up date, interview notes…" rows="3" /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="actions wide">
            <button type="submit">{editingId ? 'Save changes' : 'Add application'}</button>
            {editingId && <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel edit</button>}
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="toolbar">
          <input aria-label="Search applications" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search company, role, location or notes…" />
          <select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option>All</option>
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
          <select aria-label="Sort applications" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="company">Company A–Z</option>
          </select>
          <button type="button" className="secondary" onClick={exportCsv} disabled={!applications.length}>Export CSV</button>
        </div>

        <div className="pipeline" aria-label="Pipeline by status">
          {STATUSES.map((status) => (
            <button key={status} type="button" className={statusFilter === status ? 'chip active' : 'chip'} onClick={() => setStatusFilter(statusFilter === status ? 'All' : status)}>
              {status} · {summary.byStatus[status]}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="empty">No applications match. Add one above or clear the search/filter.</p>
        ) : (
          <ul className="cards">
            {visible.map((app) => (
              <li key={app.id} className="card">
                <div>
                  <h3>{app.role}</h3>
                  <p className="company">{app.company}{app.location ? ` · ${app.location}` : ''}</p>
                  <p className="meta">Applied {app.appliedOn}</p>
                  {app.notes && <p>{app.notes}</p>}
                  {app.link && <a href={app.link} target="_blank" rel="noreferrer">Open job link</a>}
                </div>
                <div className="card-actions">
                  <span className={`badge badge-${app.status.toLowerCase()}`}>{app.status}</span>
                  <button type="button" className="secondary" onClick={() => startEdit(app)}>Edit</button>
                  <button type="button" className="danger" onClick={() => remove(app.id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer>Built by Tushar Bhalerao · React hooks, tested utility logic, responsive accessible UI.</footer>
    </main>
  );
}
