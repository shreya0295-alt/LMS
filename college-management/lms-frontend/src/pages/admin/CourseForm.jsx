import { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import { createCourse, getCourseById, updateCourse } from '../../api/courseApi';
import { demoCourses } from '../../data/mockData';
import Input from '../../components/Input';
import Button from '../../components/Button';

const emptyForm = {
  courseName: '',
  courseCode: '',
  department: '',
  semester: '1',
  description: '',
};

function CourseForm({ initialData = null, onSuccess, onCancel }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDemo } = useContext(AuthContext);

  const isStandalone = !onSuccess;
  const editingId = initialData?._id || (isStandalone ? id : null);

  const [form, setForm] = useState(() => {
    const source =
      initialData ||
      (isStandalone && id && isDemo ? demoCourses.find((c) => c._id === id) : null);
    return source
      ? {
          courseName: source.courseName || '',
          courseCode: source.courseCode || '',
          department: source.department || '',
          semester: String(source.semester || 1),
          description: source.description || '',
        }
      : emptyForm;
  });
  const [loading, setLoading] = useState(Boolean(isStandalone && id && !isDemo));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isStandalone || !id || isDemo) return;

    let cancelled = false;
    getCourseById(id)
      .then((res) => {
        if (cancelled || !res?.course) return;
        const c = res.course;
        setForm({
          courseName: c.courseName || '',
          courseCode: c.courseCode || '',
          department: c.department || '',
          semester: String(c.semester || 1),
          description: c.description || '',
        });
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load course.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isStandalone, isDemo]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      courseName: form.courseName.trim(),
      courseCode: form.courseCode.trim().toUpperCase(),
      department: form.department.trim(),
      semester: Number(form.semester),
      description: form.description.trim(),
    };

    try {
      if (isDemo) {
        const savedRecord = { ...payload, _id: editingId || `crs-${Date.now()}` };
        if (onSuccess) {
          onSuccess(savedRecord);
        } else {
          navigate('/courses');
        }
        return;
      }

      const res = editingId
        ? await updateCourse(editingId, payload)
        : await createCourse(payload);

      if (onSuccess) {
        onSuccess(res?.course);
      } else {
        navigate('/courses');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save course.');
    } finally {
      setSaving(false);
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading course details...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Input
              className="sm:col-span-2"
              label="Course Name (3–100 chars)"
              name="courseName"
              minLength={3}
              maxLength={100}
              placeholder="Data Structures & Algorithms"
              value={form.courseName}
              onChange={handleChange('courseName')}
              required
            />
            <Input
              label="Course Code"
              name="courseCode"
              pattern="[a-zA-Z0-9-]+"
              placeholder="CS-201"
              value={form.courseCode}
              onChange={handleChange('courseCode')}
              required
            />
            <Input
              label="Semester (1–8)"
              name="semester"
              type="number"
              min={1}
              max={8}
              value={form.semester}
              onChange={handleChange('semester')}
              required
            />
            <Input
              className="sm:col-span-2"
              label="Department"
              name="department"
              placeholder="Computer Science"
              value={form.department}
              onChange={handleChange('department')}
              required
            />

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Description (10–500 chars)<span className="ml-0.5 text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                minLength={10}
                maxLength={500}
                placeholder="Core concepts of arrays, trees, graphs, and algorithm analysis."
                value={form.description}
                onChange={handleChange('description')}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={onCancel || (() => navigate('/courses'))}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Course' : 'Create Course'}
            </Button>
          </div>
        </>
      )}
    </form>
  );

  if (!isStandalone) return formContent;

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <h2 className="mb-4 text-xl font-bold text-slate-900">
        {editingId ? 'Edit Course' : 'Add New Course'}
      </h2>
      {formContent}
    </div>
  );
}

export default CourseForm;
