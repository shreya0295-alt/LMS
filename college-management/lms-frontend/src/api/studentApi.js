import api from './axios';

// Get all students -> GET /students
export async function getAllStudents() {
  const response = await api.get('/students');
  return response.data;
}

// Get one student by ID -> GET /students/:id
export async function getStudentById(id) {
  const response = await api.get(`/students/${id}`);
  return response.data;
}

// Create new student -> POST /students
export async function createStudent(studentData) {
  const response = await api.post('/students', studentData);
  return response.data;
}

// Update student -> PUT /students/:id
export async function updateStudent(id, studentData) {
  const response = await api.put(`/students/${id}`, studentData);
  return response.data;
}

// Delete student -> DELETE /students/:id
export async function deleteStudent(id) {
  const response = await api.delete(`/students/${id}`);
  return response.data;
}
