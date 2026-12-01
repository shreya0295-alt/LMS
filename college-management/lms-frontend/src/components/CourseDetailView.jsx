import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { getCourseById } from '../api/courseApi';
import { demoCourses } from '../data/mockData';

function CourseDetailView({ backPath, backLabel }) {
  const { id } = useParams();
  const { isDemo } = useContext(AuthContext);
  const [course, setCourse] = useState(() =>
    isDemo ? demoCourses.find((c) => c._id === id) || null : null
  );
  const [loading, setLoading] = useState(!isDemo);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isDemo) return;

    let cancelled = false;

    getCourseById(id)
      .then((res) => {
        if (!cancelled) setCourse(res?.course || null);
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Unable to load course details.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isDemo]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading course details...
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="space-y-4">
        <Link to={backPath} className="inline-flex items-center text-sm font-medium text-indigo-600 hover:underline">
          ← {backLabel}
        </Link>
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error || 'Course not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to={backPath} className="inline-flex items-center text-sm font-medium text-indigo-600 hover:underline">
        ← {backLabel}
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-lg bg-indigo-50 px-3 py-1 font-mono text-xs font-semibold text-indigo-700">
            {course.courseCode}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            Semester {course.semester}
          </span>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            {course.department}
          </span>
        </div>

        <h2 className="mt-4 text-2xl font-bold text-slate-900">{course.courseName}</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{course.description}</p>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Course Code</p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-800">{course.courseCode}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Department</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{course.department}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Semester</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">Semester {course.semester}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CourseDetailView;
