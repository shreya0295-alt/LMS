import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { getAllStudents } from '../api/studentApi';
import { getAllCourses } from '../api/courseApi';
import { getAllFaculty } from '../api/facultyApi';
import { demoCourses, demoFaculty, demoStudents } from '../data/mockData';

function Dashboard() {
  const { user, role, isDemo } = useContext(AuthContext);
  const [students, setStudents] = useState(() => (isDemo ? demoStudents : []));
  const [courses, setCourses] = useState(() => (isDemo ? demoCourses : []));
  const [faculty, setFaculty] = useState(() => (isDemo ? demoFaculty : []));
  const [loading, setLoading] = useState(!isDemo);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isDemo) return;

    let cancelled = false;

    async function loadDashboard() {
      const requests =
        role === 'student'
          ? [Promise.resolve({ students: [] }), getAllCourses(), Promise.resolve({ faculty: [] })]
          : [getAllStudents(), getAllCourses(), getAllFaculty()];

      const results = await Promise.allSettled(requests);
      if (cancelled) return;

      const [studentsRes, coursesRes, facultyRes] = results;

      if (studentsRes.status === 'fulfilled') {
        setStudents(studentsRes.value?.students || []);
      }
      if (coursesRes.status === 'fulfilled') {
        setCourses(coursesRes.value?.courses || []);
      }
      if (facultyRes.status === 'fulfilled') {
        setFaculty(facultyRes.value?.faculty || []);
      }

      if (results.every((r) => r.status === 'rejected')) {
        setError('Unable to reach the LMS API. Make sure the backend server is running on port 5000.');
      }

      setLoading(false);
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [isDemo, role]);

  const myDepartmentCourses = user?.department
    ? courses.filter((c) => c.department?.toLowerCase() === user.department.toLowerCase())
    : courses;

  const enrolledCourses =
    role === 'student' && user?.semester
      ? myDepartmentCourses.filter((c) => Number(c.semester) === Number(user.semester))
      : myDepartmentCourses;

  const adminStats = [
    {
      label: 'Total Students',
      value: students.length,
      sub: `${students.filter((s) => s.status === 'Active').length} active`,
      to: '/students',
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Faculty',
      value: faculty.length,
      sub: 'Academic staff',
      to: '/faculty',
      accent: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Total Courses',
      value: courses.length,
      sub: 'Across all semesters',
      to: '/courses',
      accent: 'bg-emerald-50 text-emerald-600',
    },
  ];

  const facultyStats = [
    {
      label: 'My Department Courses',
      value: myDepartmentCourses.length,
      sub: user?.department || 'Assigned courses',
      to: '/faculty/courses',
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Students',
      value: students.length,
      sub: 'Manage enrollments',
      to: '/students',
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'All Catalog Courses',
      value: courses.length,
      sub: 'Curriculum overview',
      to: '/courses',
      accent: 'bg-violet-50 text-violet-600',
    },
  ];

  const studentStats = [
    {
      label: 'Enrolled Courses',
      value: enrolledCourses.length,
      sub: user?.semester ? `Semester ${user.semester}` : 'Current semester',
      to: '/student/courses',
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Department',
      value: user?.department || '—',
      sub: user?.enrollmentNumber || 'Student record',
      to: '/profile',
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'All Catalog Courses',
      value: courses.length,
      sub: 'Browse campus courses',
      to: '/student/courses',
      accent: 'bg-amber-50 text-amber-600',
    },
  ];

  const cards = role === 'admin' ? adminStats : role === 'student' ? studentStats : facultyStats;

  const displayedCourses =
    role === 'student'
      ? enrolledCourses
      : role === 'faculty'
      ? myDepartmentCourses
      : courses;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium capitalize text-indigo-50">
              {role} Portal {isDemo ? '• Demo Mode' : ''}
            </span>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              Welcome back, {user?.name || 'User'}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-indigo-100">
              {role === 'admin'
                ? 'Manage students, faculty members, and academic courses from one place.'
                : role === 'student'
                ? 'View your enrolled courses, check course details, and manage your profile.'
                : 'Review your department courses, inspect student records, and update course details.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {role === 'student' ? (
              <Link
                to="/student/courses"
                className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-xs transition hover:bg-indigo-50"
              >
                My Courses
              </Link>
            ) : (
              <>
                <Link
                  to="/students"
                  className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-xs transition hover:bg-indigo-50"
                >
                  Manage Students
                </Link>
                <Link
                  to={role === 'admin' ? '/faculty' : '/faculty/courses'}
                  className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  {role === 'admin' ? 'Manage Faculty' : 'My Courses'}
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((item) => (
          <Link
            key={item.label}
            to={item.to}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-200 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">{item.label}</p>
              <span className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${item.accent}`}>
                Open
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {loading ? '—' : item.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{item.sub}</p>
          </Link>
        ))}
      </section>

      <section className={`grid grid-cols-1 gap-6 ${role !== 'student' ? 'lg:grid-cols-2' : ''}`}>
        {role !== 'student' && (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Recent Students</h3>
                <p className="text-xs text-slate-500">Latest student enrollments</p>
              </div>
              <Link to="/students" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                View all →
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {loading ? (
                <div className="p-6 text-sm text-slate-500">Loading students...</div>
              ) : students.length === 0 ? (
                <div className="p-6 text-sm text-slate-500">No students found yet.</div>
              ) : (
                students.slice(0, 5).map((student) => (
                  <div key={student._id} className="flex items-center justify-between px-6 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{student.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {student.enrollmentNumber} • {student.department} (Sem {student.semester})
                      </p>
                    </div>
                    <span
                      className={`ml-3 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        student.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {student.status || 'Active'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {role === 'student'
                  ? 'My Enrolled Courses'
                  : role === 'faculty'
                  ? 'Courses Taught'
                  : 'Courses Overview'}
              </h3>
              <p className="text-xs text-slate-500">
                {role === 'student'
                  ? 'Your current semester subjects'
                  : 'Active curriculum by department & semester'}
              </p>
            </div>
            <Link
              to={role === 'student' ? '/student/courses' : role === 'faculty' ? '/faculty/courses' : '/courses'}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 text-sm text-slate-500">Loading courses...</div>
            ) : displayedCourses.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">No courses available right now.</div>
            ) : (
              displayedCourses.slice(0, 5).map((course) => (
                <div key={course._id} className="flex items-center justify-between px-6 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
                        {course.courseCode}
                      </span>
                      {course.courseName}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {course.department} • Semester {course.semester}
                    </p>
                  </div>
                  <Link
                    to={
                      role === 'student'
                        ? `/student/courses/${course._id}`
                        : `/faculty/courses/${course._id}`
                    }
                    className="ml-3 shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Details
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
