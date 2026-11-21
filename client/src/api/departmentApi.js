import client from './client.js'

export async function listDepartments() {
  const { data } = await client.get('/api/departments')
  return data.data.departments
}

export async function getDepartment(id) {
  const { data } = await client.get(`/api/departments/${id}`)
  return data.data.department
}

export async function createDepartment(payload) {
  const { data } = await client.post('/api/departments', payload)
  return data.data.department
}

export async function updateDepartment(id, payload) {
  const { data } = await client.patch(`/api/departments/${id}`, payload)
  return data.data.department
}
