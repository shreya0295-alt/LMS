import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import StudentList from './pages/admin/StudentList';
import StudentForm from './pages/admin/StudentForm';
import CourseList from './pages/admin/CourseList';
import CourseForm from './pages/admin/CourseForm';
import FacultyList from './pages/admin/FacultyList';
import FacultyForm from './pages/admin/FacultyForm';
import FacultyMyCourses from './pages/faculty/MyCourses';
import FacultyCourseDetails from './pages/faculty/CourseDetails';
import StudentMyCourses from './pages/student/MyCourses';
import StudentCourseDetails from './pages/student/CourseDetails';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />

        <Route
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />

          {/* Admin & Faculty Routes */}
          <Route
            path="/students"
            element={
              <PrivateRoute allowedRoles={['admin', 'faculty']}>
                <StudentList />
              </PrivateRoute>
            }
          />
          <Route
            path="/students/new"
            element={
              <PrivateRoute allowedRoles={['admin', 'faculty']}>
                <StudentForm />
              </PrivateRoute>
            }
          />
          <Route
            path="/students/edit/:id"
            element={
              <PrivateRoute allowedRoles={['admin', 'faculty']}>
                <StudentForm />
              </PrivateRoute>
            }
          />

          <Route
            path="/courses"
            element={
              <PrivateRoute allowedRoles={['admin', 'faculty']}>
                <CourseList />
              </PrivateRoute>
            }
          />
          <Route
            path="/courses/new"
            element={
              <PrivateRoute allowedRoles={['admin', 'faculty']}>
                <CourseForm />
              </PrivateRoute>
            }
          />
          <Route
            path="/courses/edit/:id"
            element={
              <PrivateRoute allowedRoles={['admin', 'faculty']}>
                <CourseForm />
              </PrivateRoute>
            }
          />

          {/* Admin-only Faculty Management */}
          <Route
            path="/faculty"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <FacultyList />
              </PrivateRoute>
            }
          />
          <Route
            path="/faculty/new"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <FacultyForm />
              </PrivateRoute>
            }
          />
          <Route
            path="/faculty/edit/:id"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <FacultyForm />
              </PrivateRoute>
            }
          />

          {/* Faculty Course Views */}
          <Route
            path="/faculty/courses"
            element={
              <PrivateRoute allowedRoles={['admin', 'faculty']}>
                <FacultyMyCourses />
              </PrivateRoute>
            }
          />
          <Route
            path="/faculty/courses/:id"
            element={
              <PrivateRoute allowedRoles={['admin', 'faculty']}>
                <FacultyCourseDetails />
              </PrivateRoute>
            }
          />

          {/* Student Course Views */}
          <Route
            path="/student/courses"
            element={
              <PrivateRoute allowedRoles={['student', 'admin', 'faculty']}>
                <StudentMyCourses />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/courses/:id"
            element={
              <PrivateRoute allowedRoles={['student', 'admin', 'faculty']}>
                <StudentCourseDetails />
              </PrivateRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
