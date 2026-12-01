import { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import { createFaculty, getFacultyById, updateFaculty } from '../../api/facultyApi';
import { demoFaculty } from '../../data/mockData';
import Input from '../../components/Input';
import Button from '../../components/Button';

const emptyForm = {
  name: '',
  email: '',
  employeeId: '',
  department: '',
  specialization: '',
  experience: '',
  password: '',
};

function FacultyForm({ initialData = null, onSuccess, onCancel }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDemo } = useContext(AuthContext);

  const isStandalone = !onSuccess;
  const editingId = initialData?._id || (isStandalone ? id : null);

  const [form, setForm] = useState(() => {
    const source =
      initialData ||
      (isStandalone && id && isDemo ? demoFaculty.find((f) => f._id === id) : null);
    return source
      ? {
          name: source.name || '',
          email: source.email || '',
          employeeId: source.employeeId || '',
          department: source.department || '',
          specialization: source.specialization || '',
          experience: String(source.experience ?? 0),
          password: '',
        }
      : emptyForm;
  });
  const [loading, setLoading] = useState(Boolean(isStandalone && id && !isDemo));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isStandalone || !id || isDemo) return;

    let cancelled = false;
    getFacultyById(id)
      .then((res) => {
        if (cancelled || !res?.faculty) return;
        const f = res.faculty;
        setForm({
          name: f.name || '',
          email: f.email || '',
          employeeId: f.employeeId || '',
          department: f.department || '',
          specialization: f.specialization || '',
          experience: String(f.experience ?? 0),
          password: '',
        });
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load faculty.');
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
      name: form.name.trim(),
      email: form.email.trim(),
      employeeId: form.employeeId.trim(),
      department: form.department.trim(),
      specialization: form.specialization.trim(),
      experience: Number(form.experience),
    };

    if (!editingId) {
      payload.password = form.password;
    }

    try {
      if (isDemo) {
        const savedRecord = {
          ...payload,
          _id: editingId || `fac-${Date.now()}`,
          role: 'faculty',
        };
        if (onSuccess) {
          onSuccess(savedRecord);
        } else {
          navigate('/faculty');
        }
        return;
      }

      const res = editingId
        ? await updateFaculty(editingId, payload)
        : await createFaculty(payload);

      if (onSuccess) {
        onSuccess(res?.faculty);
      } else {
        navigate('/faculty');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save faculty member.');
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
        <p className="text-sm text-slate-500">Loading faculty details...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Input
              label="Full Name"
              name="name"
              minLength={3}
              maxLength={50}
              value={form.name}
              onChange={handleChange('name')}
              required
            />
            <Input
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              required
            />
            <Input
              label="Employee ID"
              name="employeeId"
              value={form.employeeId}
              onChange={handleChange('employeeId')}
              required
            />
            <Input
              label="Experience (0–50 yrs)"
              name="experience"
              type="number"
              min={0}
              max={50}
              value={form.experience}
              onChange={handleChange('experience')}
              required
            />
            <Input
              label="Department"
              name="department"
              value={form.department}
              onChange={handleChange('department')}
              required
            />
            <Input
              label="Specialization"
              name="specialization"
              minLength={2}
              value={form.specialization}
              onChange={handleChange('specialization')}
              required
            />

            {!editingId && (
              <Input
                className="sm:col-span-2"
                label="Initial Password (min 6 chars)"
                name="password"
                type="password"
                minLength={6}
                value={form.password}
                onChange={handleChange('password')}
                required
              />
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={onCancel || (() => navigate('/faculty'))}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Faculty' : 'Create Faculty'}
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
        {editingId ? 'Edit Faculty Member' : 'Add Faculty Member'}
      </h2>
      {formContent}
    </div>
  );
}

export default FacultyForm;
