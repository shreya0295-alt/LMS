import { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';
import { getCurrentUser, updateCurrentUser } from '../api/authApi';
import Input from '../components/Input';
import Button from '../components/Button';

function Profile() {
  const { user, role, isDemo, updateUser } = useContext(AuthContext);

  const [form, setForm] = useState({
    name: user?.name || '',
    department: user?.department || '',
    specialization: user?.specialization || '',
    experience: user?.experience ?? '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [profileMeta, setProfileMeta] = useState({
    email: user?.email || '',
    employeeId: user?.employeeId || '',
    enrollmentNumber: user?.enrollmentNumber || '',
    semester: user?.semester || '',
  });
  const [loading, setLoading] = useState(!isDemo && role !== 'student');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (isDemo || role === 'student') return;

    let cancelled = false;

    getCurrentUser()
      .then((res) => {
        if (cancelled) return;
        const faculty = res?.faculty;
        if (faculty) {
          setForm((prev) => ({
            ...prev,
            name: faculty.name || '',
            department: faculty.department || '',
            specialization: faculty.specialization || '',
            experience: faculty.experience ?? '',
          }));
          setProfileMeta((prev) => ({
            ...prev,
            email: faculty.email || '',
            employeeId: faculty.employeeId || '',
          }));
          updateUser(faculty);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMessage({ type: 'error', text: 'Could not refresh profile from server.' });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isDemo, role, updateUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      if (role === 'student') {
        if (isDemo) {
          updateUser({
            ...user,
            phone: form.phone.trim(),
            address: form.address.trim(),
          });
        } else {
          const res = await updateCurrentUser({
            phone: form.phone.trim(),
            address: form.address.trim(),
          });
          if (res?.student) updateUser(res.student);
        }
        setMessage({ type: 'success', text: 'Contact details updated.' });
        return;
      }

      const payload = {
        name: form.name.trim(),
        department: form.department.trim(),
        specialization: form.specialization.trim(),
        experience: Number(form.experience),
      };

      if (isDemo) {
        updateUser({ ...user, ...payload });
        setMessage({ type: 'success', text: 'Demo profile updated.' });
        return;
      }

      const res = await updateCurrentUser(payload);
      if (res?.faculty) {
        updateUser(res.faculty);
      }
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white">
              {(form.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{form.name || 'User Profile'}</h2>
              <p className="text-sm text-slate-500">{profileMeta.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {profileMeta.employeeId && (
              <span className="rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-xs font-medium text-slate-700">
                ID: {profileMeta.employeeId}
              </span>
            )}
            {profileMeta.enrollmentNumber && (
              <span className="rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-xs font-medium text-slate-700">
                Roll: {profileMeta.enrollmentNumber}
              </span>
            )}
            <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold capitalize text-indigo-700">
              {role}
            </span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            {role === 'student' ? 'My Profile & Contact Info' : 'Edit Profile Details'}
          </h3>
          <p className="text-xs text-slate-500">
            {role === 'student'
              ? 'You can update your phone number and address below.'
              : 'Update your name, department, specialization, and teaching experience.'}
          </p>
        </div>

        {message.text && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm ${
              message.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            {message.text}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-slate-500">Loading profile details...</p>
        ) : role === 'student' ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Full Name" name="name" value={form.name} disabled />
              <Input label="Email" name="email" value={profileMeta.email} disabled />
              <Input label="Department" name="department" value={form.department} disabled />
              <Input
                label="Semester"
                name="semester"
                value={profileMeta.semester ? `Semester ${profileMeta.semester}` : ''}
                disabled
              />
              <Input
                label="Phone (10 digits)"
                name="phone"
                type="tel"
                pattern="[0-9]{10}"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                required
              />
              <Input
                label="Address"
                name="address"
                minLength={5}
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                required
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Update Contact Details'}
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                className="sm:col-span-2"
                label="Full Name"
                name="name"
                minLength={3}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
              <Input
                label="Department"
                name="department"
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                required
              />
              <Input
                label="Specialization"
                name="specialization"
                value={form.specialization}
                onChange={(e) => setForm((p) => ({ ...p, specialization: e.target.value }))}
                required
              />
              <Input
                label="Experience (Years)"
                name="experience"
                type="number"
                min={0}
                max={50}
                value={form.experience}
                onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
                required
              />
              <Input label="Email (read-only)" name="email" type="email" value={profileMeta.email} disabled />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}

export default Profile;
