import api from './axios';

// Get all faculty -> GET /faculty
export async function getAllFaculty() {
  const response = await api.get('/faculty');
  return response.data;
}

// Get one faculty member by ID -> GET /faculty/:id
export async function getFacultyById(id) {
  const response = await api.get(`/faculty/${id}`);
  return response.data;
}

// Create new faculty -> POST /faculty
export async function createFaculty(facultyData) {
  const response = await api.post('/faculty', facultyData);
  return response.data;
}

// Update faculty -> PUT /faculty/:id
export async function updateFaculty(id, facultyData) {
  const response = await api.put(`/faculty/${id}`, facultyData);
  return response.data;
}

// Delete faculty -> DELETE /faculty/:id
export async function deleteFaculty(id) {
  const response = await api.delete(`/faculty/${id}`);
  return response.data;
}
