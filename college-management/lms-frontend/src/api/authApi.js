import api from './axios';

// Login faculty/admin user -> POST /auth/login
export async function loginUser(credentials) {
  const response = await api.post('/auth/login', credentials);
  return response.data;
}

// Register new faculty -> POST /auth/register
export async function registerFaculty(facultyData) {
  const response = await api.post('/auth/register', facultyData);
  return response.data;
}

// Fetch logged-in user profile -> GET /auth/me
export async function getCurrentUser() {
  const response = await api.get('/auth/me');
  return response.data;
}

// Update logged-in user profile -> PUT /auth/me
export async function updateCurrentUser(updates) {
  const response = await api.put('/auth/me', updates);
  return response.data;
}
