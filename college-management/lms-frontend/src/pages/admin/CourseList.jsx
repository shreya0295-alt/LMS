import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import { deleteCourse, getAllCourses } from '../../api/courseApi';
import { demoCourses } from '../../data/mockData';
import Modal from '../../components/Modal';
import Button from '../../components/Button';
import CourseForm from './CourseForm';

function CourseList() {
  const { role, isDemo } = useContext(AuthContext);
  const canManage = role === 'admin' || role === 'faculty';

  const [courses, setCourses] = useState(() => (isDemo ? demoCourses : []));
  const [loading, setLoading] = useState(!isDemo);
  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [error, setError] = useState('');

  const loadCourses = async () => {
    if (isDemo) return;
    try {
      const res = await getAllCourses();
      setCourses(res?.courses || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isDemo) return;

    let cancelled = false;
    getAllCourses()
      .then((res) => {
        if (!cancelled) {
          setCourses(res?.courses || []);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load courses.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isDemo]);

  const openCreate = () => {
    setEditingCourse(null);
    setModalOpen(true);
  };

  const openEdit = (course) => {
    setEditingCourse(course);
    setModalOpen(true);
  };

  const handleFormSuccess = async (savedRecord) => {
    setModalOpen(false);
    if (isDemo && savedRecord) {
      setCourses((prev) => {
        const exists = prev.some((c) => c._id === savedRecord._id);
        return exists
          ? prev.map((c) => (c._id === savedRecord._id ? savedRecord : c))
          : [savedRecord, ...prev];
      });
      return;
    }
    await loadCourses();
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete course "${name}"?`)) return;

    if (isDemo) {
      setCourses((prev) => prev.filter((c) => c._id !== id));
      return;
    }

    try {
      await deleteCourse(id);
      setCourses((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete course.');
    }
  };

  const filtered = courses.filter((c) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      c.courseName?.toLowerCase().includes(q) ||
      c.courseCode?.toLowerCase().includes(q) ||
      c.department?.toLowerCase().includes(q);
    const matchesSem = semesterFilter === 'All' || String(c.semester) === semesterFilter;
    return matchesSearch && matchesSem;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Courses</h2>
          <p className="text-sm text-slate-500">
            {courses.length} course{courses.length === 1 ? '' : 's'} in catalog
          </p>
        </div>
        {canManage && <Button onClick={openCreate}>+ Add Course</Button>}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
        <input
          type="search"
          placeholder="Search by course name, code, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        />
        <select
          value={semesterFilter}
          onChange={(e) => setSemesterFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="All">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <option key={s} value={String(s)}>
              Semester {s}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading courses...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No courses match your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => (
            <div
              key={course._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-700">
                    {course.courseCode}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    Sem {course.semester}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-slate-900">{course.courseName}</h3>
                <p className="mt-1 text-xs font-medium text-slate-500">{course.department}</p>
                <p className="mt-2.5 line-clamp-3 text-sm text-slate-600">{course.description}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                <Link
                  to={`/faculty/courses/${course._id}`}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View details →
                </Link>
                {canManage && (
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      className="px-2.5 py-1 text-xs"
                      onClick={() => openEdit(course)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      className="px-2.5 py-1 text-xs"
                      onClick={() => handleDelete(course._id, course.courseName)}
                    >
                      Delete
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        title={editingCourse ? 'Edit Course' : 'Add New Course'}
        onClose={() => setModalOpen(false)}
      >
        <CourseForm
          key={editingCourse?._id || 'new-course'}
          initialData={editingCourse}
          onSuccess={handleFormSuccess}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}

export default CourseList;
