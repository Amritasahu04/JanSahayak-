import { CATEGORIES } from '../lib/constants.js'

/**
 * Deterministic sample dataset used ONLY for demo/insight views where the
 * backend has no dedicated analytics endpoint yet. Every page that renders
 * this data shows a "sample data" banner so it is never mistaken for live
 * backend truth.
 */

export const MOCK_CITY = 'Bhubaneswar'

export const MOCK_AREAS = [
  { area: 'Patia', lat: 20.3545, lng: 85.8195 },
  { area: 'Chandrasekharpur', lat: 20.3332, lng: 85.8189 },
  { area: 'Saheed Nagar', lat: 20.2934, lng: 85.8412 },
  { area: 'Jaydev Vihar', lat: 20.3006, lng: 85.8234 },
  { area: 'Nayapalli', lat: 20.2985, lng: 85.8032 },
  { area: 'Khandagiri', lat: 20.2492, lng: 85.7786 },
  { area: 'Rasulgarh', lat: 20.2968, lng: 85.8697 },
  { area: 'Bomikhal', lat: 20.2861, lng: 85.8562 },
  { area: 'Old Town', lat: 20.2395, lng: 85.8387 },
  { area: 'Mancheswar', lat: 20.3209, lng: 85.8661 },
  { area: 'Vani Vihar', lat: 20.2968, lng: 85.8302 },
  { area: 'Unit-4', lat: 20.2739, lng: 85.8322 },
]

export const MOCK_DEPARTMENTS = [
  { id: 'mock-dept-roads', name: 'Roads & Infrastructure', description: 'Road maintenance, potholes and footpaths.', supportedCategories: ['roads'], isActive: true, createdAt: '2024-02-01T09:00:00.000Z', updatedAt: '2024-02-01T09:00:00.000Z' },
  { id: 'mock-dept-sanitation', name: 'Sanitation & Waste Management', description: 'Waste collection and public hygiene.', supportedCategories: ['sanitation'], isActive: true, createdAt: '2024-02-01T09:00:00.000Z', updatedAt: '2024-02-01T09:00:00.000Z' },
  { id: 'mock-dept-water', name: 'Water Supply Board', description: 'Drinking water supply and pipelines.', supportedCategories: ['water', 'drainage'], isActive: true, createdAt: '2024-02-01T09:00:00.000Z', updatedAt: '2024-02-01T09:00:00.000Z' },
  { id: 'mock-dept-electricity', name: 'Electrical Services', description: 'Power distribution and public lighting.', supportedCategories: ['electricity', 'streetlights'], isActive: true, createdAt: '2024-02-01T09:00:00.000Z', updatedAt: '2024-02-01T09:00:00.000Z' },
  { id: 'mock-dept-drainage', name: 'Drainage & Sewerage', description: 'Storm water drains and sewer lines.', supportedCategories: ['drainage'], isActive: true, createdAt: '2024-02-01T09:00:00.000Z', updatedAt: '2024-02-01T09:00:00.000Z' },
  { id: 'mock-dept-general', name: 'General Civic Cell', description: 'Cross-cutting civic issues.', supportedCategories: ['other', 'streetlights'], isActive: false, createdAt: '2024-02-01T09:00:00.000Z', updatedAt: '2024-02-01T09:00:00.000Z' },
]

const TEMPLATES = {
  roads: [
    { title: 'Deep pothole near {area} square', body: 'A large pothole has formed at the junction and two-wheelers are skidding at night. Needs urgent patching before it causes an accident.' },
    { title: 'Broken road surface on {area} main road', body: 'The asphalt has worn off completely and the exposed concrete is damaging vehicles. Water collects here after every rain.' },
    { title: 'Damaged footpath tiles in {area}', body: 'Loose and broken paving stones on the footpath make it unsafe for pedestrians and senior citizens.' },
  ],
  sanitation: [
    { title: 'Garbage not cleared in {area}', body: 'The community bin has been overflowing for four days and rotting waste is spreading a foul smell across the street.' },
    { title: 'Illegal dumping behind {area} market', body: 'Waste is being dumped on open ground and stray animals scatter it across the road every morning.' },
    { title: 'Missing dustbin at {area} bus stop', body: 'No bin is available at the stop, so commuters throw waste on the road.' },
  ],
  water: [
    { title: 'No water supply in {area} since Monday', body: 'Residents have not received any piped water for three days and are forced to buy tankers. Please restore supply.' },
    { title: 'Major pipeline leak at {area}', body: 'Drinking water is gushing out of a broken pipeline and flooding the street while homes face low pressure.' },
    { title: 'Contaminated water from {area} tap', body: 'The water is muddy and has a strange odour. Residents report stomach issues after using it.' },
  ],
  electricity: [
    { title: 'Exposed electrical wire near {area} school', body: 'A low-hanging live wire is dangling near the school gate — a serious shock and fire hazard for children.' },
    { title: 'Frequent power outages in {area}', body: 'The transformer trips multiple times a day and voltage fluctuation has damaged appliances in several homes.' },
    { title: 'Sparking transformer at {area} grid', body: 'Loud sparks and smoke observed from the transformer. Emergency attention required.' },
  ],
  drainage: [
    { title: 'Blocked drain causing waterlogging in {area}', body: 'The main drain is choked with silt and plastic, so the road floods knee-deep during rain.' },
    { title: 'Sewage overflow on {area} road', body: 'Untreated sewage is overflowing from a manhole and flowing onto the street in front of residences.' },
    { title: 'Open manhole on {area} street', body: 'An uncovered manhole is a falling hazard, especially after dark.' },
  ],
  streetlights: [
    { title: 'Streetlights not working in {area}', body: 'The entire stretch is dark at night and feels unsafe for women and students returning late.' },
    { title: 'Flickering streetlight pole at {area}', body: 'The light flickers constantly and the pole has a damaged base.' },
  ],
  other: [
    { title: 'Stray cattle blocking {area} road', body: 'Stray cattle regularly block traffic during peak hours and cause accidents.' },
    { title: 'Broken public bench in {area} park', body: 'The bench is broken and unsafe to sit on; children play around the exposed metal.' },
  ],
}

const STATUS_SEQUENCE = [
  'submitted',
  'submitted',
  'acknowledged',
  'acknowledged',
  'in_progress',
  'in_progress',
  'resolved',
  'resolved',
  'resolved',
  'rejected',
]

const DEPARTMENT_BY_CATEGORY = {
  roads: 'mock-dept-roads',
  sanitation: 'mock-dept-sanitation',
  water: 'mock-dept-water',
  electricity: 'mock-dept-electricity',
  drainage: 'mock-dept-drainage',
  streetlights: 'mock-dept-electricity',
  other: 'mock-dept-general',
}

function mulberry32(seed) {
  return function rand() {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildMockComplaints() {
  const rand = mulberry32(20260221)
  const categories = CATEGORIES.map((c) => c.value)
  const items = []
  const total = 54
  const now = Date.now()

  for (let i = 0; i < total; i += 1) {
    const category = categories[i % categories.length]
    const templates = TEMPLATES[category]
    const template = templates[i % templates.length]
    const areaMeta = MOCK_AREAS[i % MOCK_AREAS.length]
    const ageDays = Math.floor(rand() * 118) + 1
    const created = new Date(now - ageDays * 86400000)
    const status = STATUS_SEQUENCE[i % STATUS_SEQUENCE.length]

    const resolvedAt = new Date(created.getTime() + (Math.floor(rand() * 9) + 2) * 86400000)
    const updatedAt = status === 'resolved' ? resolvedAt : created
    const assigned = status !== 'submitted'

    const jitter = () => (rand() - 0.5) * 0.014
    items.push({
      id: `mock-${String(i + 1).padStart(3, '0')}`,
      title: template.title.replace('{area}', areaMeta.area),
      description: template.body,
      category,
      location: {
        area: areaMeta.area,
        city: MOCK_CITY,
        latitude: Number((areaMeta.lat + jitter()).toFixed(5)),
        longitude: Number((areaMeta.lng + jitter()).toFixed(5)),
      },
      status,
      priority: 'normal',
      createdBy: 'mock-citizen',
      assignedDepartmentId: assigned ? DEPARTMENT_BY_CATEGORY[category] : null,
      createdAt: created.toISOString(),
      updatedAt: updatedAt.toISOString(),
      isSample: true,
    })
  }

  return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export const MOCK_COMPLAINTS = buildMockComplaints()

export const MOCK_USERS = [
  { id: 'mock-user-1', name: 'Ananya Mohanty', email: 'ananya.m@example.in', role: 'citizen', isActive: true, createdAt: '2025-11-02T09:20:00.000Z' },
  { id: 'mock-user-2', name: 'Rakesh Panda', email: 'rakesh.p@example.in', role: 'citizen', isActive: true, createdAt: '2025-12-14T11:05:00.000Z' },
  { id: 'mock-user-3', name: 'Sneha Patnaik', email: 'sneha.p@example.in', role: 'citizen', isActive: true, createdAt: '2026-01-08T15:40:00.000Z' },
  { id: 'mock-user-4', name: 'Imran Khan', email: 'imran.k@example.in', role: 'citizen', isActive: false, createdAt: '2025-09-21T08:10:00.000Z' },
  { id: 'mock-user-5', name: 'Priya Das', email: 'priya.d@example.in', role: 'citizen', isActive: true, createdAt: '2026-02-17T10:00:00.000Z' },
  { id: 'mock-user-6', name: 'Debasis Nayak', email: 'debasis.n@jansahayak.gov', role: 'admin', isActive: true, createdAt: '2025-08-01T07:00:00.000Z' },
  { id: 'mock-user-7', name: 'Sunita Rath', email: 'sunita.r@jansahayak.gov', role: 'admin', isActive: true, createdAt: '2025-10-11T07:30:00.000Z' },
  { id: 'mock-user-8', name: 'Kunal Sethi', email: 'kunal.s@example.in', role: 'citizen', isActive: true, createdAt: '2026-03-05T13:15:00.000Z' },
]
