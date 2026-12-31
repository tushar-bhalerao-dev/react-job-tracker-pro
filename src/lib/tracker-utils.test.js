import test from 'node:test';
import assert from 'node:assert/strict';
import { filterApplications, normaliseApplication, sortApplications, summarise, toCsv } from './tracker-utils.js';

const sample = [
  { id: '1', company: 'Acme', role: 'Frontend Developer', location: 'Pune', status: 'Interview', appliedOn: '2026-12-20', link: '', notes: 'React role' },
  { id: '2', company: 'Beta Labs', role: 'QA Engineer', location: 'Remote', status: 'Applied', appliedOn: '2026-12-28', link: '', notes: '' },
  { id: '3', company: 'CoreSoft', role: 'Web Developer', location: 'Bengaluru', status: 'Rejected', appliedOn: '2026-12-10', link: '', notes: '' },
];

test('normaliseApplication trims input and defaults status', () => {
  const app = normaliseApplication({ company: '  Acme ', role: ' Developer ', status: 'Unknown' }, new Date('2026-12-31T00:00:00Z'));
  assert.equal(app.company, 'Acme');
  assert.equal(app.status, 'Applied');
  assert.equal(app.appliedOn, '2026-12-31');
});

test('normaliseApplication rejects missing company or role', () => {
  assert.throws(() => normaliseApplication({ company: '', role: 'Developer' }), /required/);
});

test('filterApplications searches text and status together', () => {
  assert.deepEqual(filterApplications(sample, { query: 'react', status: 'Interview' }).map((a) => a.id), ['1']);
  assert.equal(filterApplications(sample, { status: 'All' }).length, 3);
});

test('sortApplications supports newest, oldest and company', () => {
  assert.deepEqual(sortApplications(sample, 'newest').map((a) => a.id), ['2', '1', '3']);
  assert.deepEqual(sortApplications(sample, 'oldest').map((a) => a.id), ['3', '1', '2']);
  assert.deepEqual(sortApplications(sample, 'company').map((a) => a.company), ['Acme', 'Beta Labs', 'CoreSoft']);
});

test('summarise counts statuses and response rate', () => {
  const summary = summarise(sample);
  assert.equal(summary.total, 3);
  assert.equal(summary.byStatus.Interview, 1);
  assert.equal(summary.responseRate, 33);
  assert.equal(summary.active, 2);
});

test('toCsv escapes quotes', () => {
  const csv = toCsv([{ company: 'A "quoted" Co', role: 'Dev', location: '', status: 'Applied', appliedOn: '2026-12-31', link: '', notes: '' }]);
  assert.match(csv, /"A ""quoted"" Co"/);
});
