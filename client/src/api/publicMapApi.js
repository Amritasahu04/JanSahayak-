import { MOCK_COMPLAINTS, MOCK_DEPARTMENTS, MOCK_AREAS } from '../mocks/mockData.js'

/**
 * Public map data source.
 *
 * In production this maps to an unauthenticated endpoint such as
 * `GET /api/public/complaints`. That endpoint must:
 *   - return aggregated / anonymized complaint locations only,
 *   - never include complainant identity, contact details or internal notes,
 *   - apply MongoDB $geo queries for area / bounding-box filtering.
 *
 * Until that endpoint exists, the deterministic sample dataset is used and
 * every surface that renders it is labelled as sample data.
 */

function anonymizeComplaint(c) {
  return {
    id: c.id,
    title: c.title,
    description: c.description,
    category: c.category,
    status: c.status,
    priority: c.priority,
    location: c.location,
    assignedDepartmentId: c.assignedDepartmentId,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
    isSample: true,
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function getPublicComplaints() {
  await delay(320)
  return MOCK_COMPLAINTS.map(anonymizeComplaint)
}

export async function getPublicDepartments() {
  await delay(180)
  return MOCK_DEPARTMENTS.filter((d) => d.isActive)
}

export async function getPublicAreas() {
  await delay(120)
  return MOCK_AREAS
}

export const PUBLIC_MAP_NOTE =
  'Public map uses anonymized sample complaint locations while the dedicated public API endpoint is being built. No complainant identity or internal notes are ever shown.'
