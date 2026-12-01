import api from './axios';

// Get all courses -> GET /courses
export async function getAllCourses() {
  const response = await api.get('/courses');
  return response.data;
}

// Get one course by ID -> GET /courses/:id
export async function getCourseById(id) {
  const response = await api.get(`/courses/${id}`);
  return response.data;
}

// Create new course -> POST /courses
export async function createCourse(courseData) {
  const response = await api.post('/courses', courseData);
  return response.data;
}

// Update course -> PUT /courses/:id
export async function updateCourse(id, courseData) {
  const response = await api.put(`/courses/${id}`, courseData);
  return response.data;
}

// Delete course -> DELETE /courses/:id
export async function deleteCourse(id) {
  const response = await api.delete(`/courses/${id}`);
  return response.data;
}
