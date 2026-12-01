import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { getAllCourses } from '../api/courseApi';
import { demoCourses } from '../data/mockData';

function CourseCatalogView({ title, subtitle, detailBasePath, filterDepartment }) {
  const { isDemo } = useContext(AuthContext);
  const [courses, setCourses] = useState(() => (isDemo ? demoCourses : []));
  const [loading, setLoading] = useState(!isDemo);
  const [search, setSearch] = useState('');
  const [onlyMyDept, setOnlyMyDept] = useState(Boolean(filterDepartment));
  const [error, setError] = useState('');

  useEffect(() => {
    if (isDemo) return;

    let cancelled = false;
    getAllCourses()
      .then((res) => {
        if (!cancelled) setCourses(res?.courses || []);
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

  const filtered = courses.filter((course) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      course.courseName?.toLowerCase().includes(q) ||
      course.courseCode?.toLowerCase().includes(q) ||
      course.department?.toLowerCase().includes(q);
    const matchesDept =
      !onlyMyDept ||
      !filterDepartment ||
      course.department?.toLowerCase() === filterDepartment.toLowerCase();
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>

        {filterDepartment && (
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={onlyMyDept}
              onChange={(e) => setOnlyMyDept(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Filter by {filterDepartment}</span>
          </label>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <input
          type="search"
          placeholder="Search courses by name, code, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        />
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
          No courses found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => (
            <Link
              key={course._id}
              to={`${detailBasePath}/${course._id}`}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-700">
                  {course.courseCode}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  Semester {course.semester}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-indigo-600">
                {course.courseName}
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-500">{course.department}</p>
              <p className="mt-2.5 line-clamp-3 text-sm text-slate-600">{course.description}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default CourseCatalogView;
