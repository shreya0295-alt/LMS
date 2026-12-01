import { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import { createStudent, getStudentById, updateStudent } from '../../api/studentApi';
import { demoStudents } from '../../data/mockData';
import Input from '../../components/Input';
import Button from '../../components/Button';

const emptyForm = {
  name: '',
  email: '',
  dob: '',
  phone: '',
  gender: 'Male',
  address: '',
  enrollmentNumber: '',
  department: '',
  semester: '1',
  admissionDate: '',
  status: 'Active',
};

function toDateInput(value) {
  if (!value) return '';
  return String(value).slice(0, 10);
}

function StudentForm({ initialData = null, onSuccess, onCancel }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDemo } = useContext(AuthContext);

  const isStandalone = !onSuccess;
  const editingId = initialData?._id || (isStandalone ? id : null);

  const [form, setForm] = useState(() => {
    const source =
      initialData ||
      (isStandalone && id && isDemo ? demoStudents.find((s) => s._id === id) : null);
    return source
      ? {
          name: source.name || '',
          email: source.email || '',
          dob: toDateInput(source.dob),
          phone: source.phone || '',
          gender: source.gender || 'Male',
          address: source.address || '',
          enrollmentNumber: source.enrollmentNumber || '',
          department: source.department || '',
          semester: String(source.semester || 1),
          admissionDate: toDateInput(source.admissionDate),
          status: source.status || 'Active',
        }
      : emptyForm;
  });
  const [loading, setLoading] = useState(Boolean(isStandalone && id && !isDemo));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (!isStandalone || !id || isDemo) return;

    let cancelled = false;
    getStudentById(id)
      .then((res) => {
        if (cancelled || !res?.student) return;
        const s = res.student;
        setForm({
          name: s.name || '',
          email: s.email || '',
          dob: toDateInput(s.dob),
          phone: s.phone || '',
          gender: s.gender || 'Male',
          address: s.address || '',
          enrollmentNumber: s.enrollmentNumber || '',
          department: s.department || '',
          semester: String(s.semester || 1),
          admissionDate: toDateInput(s.admissionDate),
          status: s.status || 'Active',
        });
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load student.');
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
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      enrollmentNumber: form.enrollmentNumber.trim(),
      department: form.department.trim(),
      semester: Number(form.semester),
    };
    if (password) payload.password = password;

    try {
      if (isDemo) {
        const savedRecord = { ...payload, _id: editingId || `stu-${Date.now()}` };
        if (onSuccess) {
          onSuccess(savedRecord);
        } else {
          navigate('/students');
        }
        return;
      }

      const res = editingId
        ? await updateStudent(editingId, payload)
        : await createStudent(payload);

      if (onSuccess) {
        onSuccess(res?.student);
      } else {
        navigate('/students');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save student.');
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
        <p className="text-sm text-slate-500">Loading student details...</p>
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
              label={editingId ? 'Reset Password (optional)' : 'Initial Password (min 6 characters)'}
              name="student-password"
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={!editingId}
            />
            <Input
              label="Enrollment Number"
              name="enrollmentNumber"
              value={form.enrollmentNumber}
              onChange={handleChange('enrollmentNumber')}
              required
            />
            <Input
              label="Phone (10 digits)"
              name="phone"
              type="tel"
              pattern="[0-9]{10}"
              placeholder="9876543210"
              value={form.phone}
              onChange={handleChange('phone')}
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
              label="Semester (1–8)"
              name="semester"
              type="number"
              min={1}
              max={8}
              value={form.semester}
              onChange={handleChange('semester')}
              required
            />

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Gender</label>
              <select
                value={form.gender}
                onChange={handleChange('gender')}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <Input
              label="Date of Birth"
              name="dob"
              type="date"
              value={form.dob}
              onChange={handleChange('dob')}
              required
            />
            <Input
              label="Admission Date"
              name="admissionDate"
              type="date"
              value={form.admissionDate}
              onChange={handleChange('admissionDate')}
              required
            />

            {editingId && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Status</label>
                <select
                  value={form.status}
                  onChange={handleChange('status')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Graduated">Graduated</option>
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Address (min 5 chars)<span className="ml-0.5 text-rose-500">*</span>
              </label>
              <textarea
                rows={2}
                minLength={5}
                value={form.address}
                onChange={handleChange('address')}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={onCancel || (() => navigate('/students'))}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Student' : 'Create Student'}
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
        {editingId ? 'Edit Student' : 'Add New Student'}
      </h2>
      {formContent}
    </div>
  );
}

export default StudentForm;
