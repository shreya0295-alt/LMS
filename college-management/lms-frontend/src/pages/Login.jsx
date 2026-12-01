import { useState, useContext, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import api from '../api/axios';
import { loginUser, registerFaculty } from '../api/authApi';
import Input from '../components/Input';
import Button from '../components/Button';

const initialRegisterForm = {
  name: '',
  email: '',
  employeeId: '',
  department: '',
  specialization: '',
  experience: '',
  password: '',
};

function Login() {
  const [mode, setMode] = useState('login');
  const [loginRole, setLoginRole] = useState('faculty');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');

  const { user, token, login, loginDemo } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    api
      .get('/', { timeout: 3000 })
      .then(() => {
        if (!cancelled) setBackendStatus('online');
      })
      .catch(() => {
        if (!cancelled) setBackendStatus('offline');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (user && token) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const data = await loginUser({
        email: email.trim(),
        password,
        role: loginRole,
      });

      login(data[loginRole], data.token);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (!err.response) {
        setBackendStatus('offline');
        setError(
          'Backend server (http://localhost:5000) is not running or unreachable. Start it with "cd college-management && npm start", or use a Demo button below.'
        );
      } else {
        setError(
          err.response?.data?.message ||
            (loginRole === 'faculty'
              ? 'Invalid email or password. New faculty can use the Faculty Register tab.'
              : 'Invalid email or password. Ask Faculty/Admin to create or reset your student credentials.')
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const payload = {
        ...registerForm,
        name: registerForm.name.trim(),
        email: registerForm.email.trim(),
        employeeId: registerForm.employeeId.trim(),
        department: registerForm.department.trim(),
        specialization: registerForm.specialization.trim(),
        experience: Number(registerForm.experience),
      };

      await registerFaculty(payload);
      setSuccess('Account created! Sign in with your email and password.');
      setEmail(payload.email);
      setPassword('');
      setRegisterForm(initialRegisterForm);
      setMode('login');
    } catch (err) {
      if (!err.response) {
        setBackendStatus('offline');
        setError(
          'Backend server (http://localhost:5000) is not running. Start it with "cd college-management && npm start".'
        );
      } else {
        setError(err.response?.data?.message || 'Registration failed. Please verify all fields.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = (selectedRole) => {
    loginDemo(selectedRole);
    navigate('/dashboard', { replace: true });
  };

  const updateRegisterField = (field) => (e) => {
    setRegisterForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342" />
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight">CampusLMS</span>
        </div>

        <div className="max-w-md space-y-6">
          <h2 className="text-4xl font-bold leading-tight">
            Manage students, courses, and faculty in one workspace.
          </h2>
          <p className="text-base text-indigo-100 leading-relaxed">
            Built for academic departments with role-based views for Admin, Faculty, and Students.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur-xs">
              <p className="text-xl font-bold">Admin</p>
              <p className="mt-1 text-xs text-indigo-100">Full CRUD control</p>
            </div>
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur-xs">
              <p className="text-xl font-bold">Faculty</p>
              <p className="mt-1 text-xs text-indigo-100">Courses & students</p>
            </div>
            <div className="rounded-xl bg-white/10 p-4 backdrop-blur-xs">
              <p className="text-xl font-bold">Student</p>
              <p className="mt-1 text-xs text-indigo-100">Courses & profile</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-indigo-200">
          College Management System • Academic Portal
        </p>
      </div>

      <div className="flex w-full items-center justify-center p-6 sm:p-10 lg:w-1/2">
        <div className="w-full max-w-md space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
            <div className="mb-6 flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setSuccess('');
                }}
                className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Faculty Register
              </button>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
              <span className="font-medium text-slate-600">Backend API (:5000)</span>
              {backendStatus === 'checking' ? (
                <span className="font-medium text-slate-500">Checking...</span>
              ) : backendStatus === 'online' ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Offline
                </span>
              )}
            </div>

            {success && (
              <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {success}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Sign in to access your LMS dashboard.
                  </p>
                </div>

                <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
                  {['faculty', 'student'].map((roleOption) => (
                    <button
                      key={roleOption}
                      type="button"
                      onClick={() => {
                        setLoginRole(roleOption);
                        setError('');
                      }}
                      className={`rounded-lg py-2 text-sm font-semibold capitalize transition ${
                        loginRole === roleOption
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {roleOption} Login
                    </button>
                  ))}
                </div>

                <Input
                  label="Email address"
                  name="email"
                  type="email"
                  placeholder={loginRole === 'student' ? 'student@college.edu' : 'faculty@college.edu'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <div>
                  <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-slate-700">
                    Password<span className="ml-0.5 text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 pr-16 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-700"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <Button type="submit" disabled={submitting} className="w-full py-2.5">
                  {submitting ? 'Signing in...' : `Sign In to ${loginRole} Dashboard`}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Create faculty account</h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Register to manage courses and students.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <Input
                    className="sm:col-span-2"
                    label="Full Name"
                    name="reg-name"
                    placeholder="Dr. A. Sharma"
                    minLength={3}
                    value={registerForm.name}
                    onChange={updateRegisterField('name')}
                    required
                  />
                  <Input
                    className="sm:col-span-2"
                    label="Email"
                    name="reg-email"
                    type="email"
                    placeholder="sharma@college.edu"
                    value={registerForm.email}
                    onChange={updateRegisterField('email')}
                    required
                  />
                  <Input
                    label="Employee ID"
                    name="reg-emp"
                    placeholder="FAC-101"
                    value={registerForm.employeeId}
                    onChange={updateRegisterField('employeeId')}
                    required
                  />
                  <Input
                    label="Experience (yrs)"
                    name="reg-exp"
                    type="number"
                    min={0}
                    max={50}
                    placeholder="5"
                    value={registerForm.experience}
                    onChange={updateRegisterField('experience')}
                    required
                  />
                  <Input
                    label="Department"
                    name="reg-dept"
                    placeholder="Computer Science"
                    value={registerForm.department}
                    onChange={updateRegisterField('department')}
                    required
                  />
                  <Input
                    label="Specialization"
                    name="reg-spec"
                    placeholder="Machine Learning"
                    minLength={2}
                    value={registerForm.specialization}
                    onChange={updateRegisterField('specialization')}
                    required
                  />
                  <Input
                    className="sm:col-span-2"
                    label="Password (min 6 chars)"
                    name="reg-password"
                    type="password"
                    placeholder="••••••••"
                    minLength={6}
                    value={registerForm.password}
                    onChange={updateRegisterField('password')}
                    required
                  />
                </div>

                <Button type="submit" disabled={submitting} className="w-full py-2.5">
                  {submitting ? 'Creating account...' : 'Register Faculty Account'}
                </Button>
              </form>
            )}

            {/* Quick Demo Role Preview */}
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="mb-2.5 text-center text-xs font-medium text-slate-500">
                Or preview UI with temporary data by role:
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="secondary" className="px-2 py-1.5 text-xs" onClick={() => handleDemoLogin('admin')}>
                  Admin Demo
                </Button>
                <Button variant="secondary" className="px-2 py-1.5 text-xs" onClick={() => handleDemoLogin('faculty')}>
                  Faculty Demo
                </Button>
                <Button variant="secondary" className="px-2 py-1.5 text-xs" onClick={() => handleDemoLogin('student')}>
                  Student Demo
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
