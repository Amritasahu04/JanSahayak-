import client from './client.js'

export async function listComplaints(params = {}) {
  const { data } = await client.get('/api/complaints', { params })
  return data.data
}

export async function getComplaint(id) {
  const { data } = await client.get(`/api/complaints/${id}`)
  return data.data.complaint
}

export async function submitComplaint(payload) {
  const { data } = await client.post('/api/complaints', payload)
  return data.data.complaint
}

export async function getComplaintHistory(id) {
  const { data } = await client.get(`/api/complaints/${id}/history`)
  return data.data.history
}

export async function assignComplaint(id, departmentId) {
  const { data } = await client.patch(`/api/complaints/${id}/assign`, { departmentId })
  return data.data.complaint
}

export async function updateComplaintStatus(id, status, note) {
  const { data } = await client.patch(`/api/complaints/${id}/status`, { status, note })
  return data.data.complaint
}
