export const STATUSES = ['Applied', 'Shortlisted', 'Interview', 'Offer', 'Rejected'];

export function normaliseApplication(input, now = new Date()) {
  const company = String(input.company || '').trim();
  const role = String(input.role || '').trim();
  if (!company || !role) throw new Error('Company and role are required.');
  return {
    id: input.id || `app-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    company,
    role,
    location: String(input.location || '').trim(),
    status: STATUSES.includes(input.status) ? input.status : 'Applied',
    appliedOn: input.appliedOn || now.toISOString().slice(0, 10),
    link: String(input.link || '').trim(),
    notes: String(input.notes || '').trim(),
  };
}

export function filterApplications(applications, { query = '', status = 'All' } = {}) {
  const q = query.trim().toLowerCase();
  return applications.filter((app) => {
    const matchesStatus = status === 'All' || app.status === status;
    const haystack = `${app.company} ${app.role} ${app.location} ${app.notes}`.toLowerCase();
    return matchesStatus && (!q || haystack.includes(q));
  });
}

export function sortApplications(applications, sortBy = 'newest') {
  const copy = [...applications];
  if (sortBy === 'company') return copy.sort((a, b) => a.company.localeCompare(b.company));
  if (sortBy === 'oldest') return copy.sort((a, b) => a.appliedOn.localeCompare(b.appliedOn));
  return copy.sort((a, b) => b.appliedOn.localeCompare(a.appliedOn));
}

export function summarise(applications) {
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  for (const app of applications) if (app.status in byStatus) byStatus[app.status] += 1;
  const total = applications.length;
  const progressed = byStatus.Shortlisted + byStatus.Interview + byStatus.Offer;
  return {
    total,
    byStatus,
    responseRate: total ? Math.round((progressed / total) * 100) : 0,
    active: total - byStatus.Rejected,
  };
}

export function toCsv(applications) {
  const escape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const rows = [['Company', 'Role', 'Location', 'Status', 'Applied on', 'Link', 'Notes']];
  for (const app of applications) {
    rows.push([app.company, app.role, app.location, app.status, app.appliedOn, app.link, app.notes]);
  }
  return rows.map((row) => row.map(escape).join(',')).join('\n');
}
