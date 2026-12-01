import { useContext, useEffect, useState } from 'react';
import AuthContext from '../../context/AuthContext';
import { deleteStudent, getAllStudents } from '../../api/studentApi';
import { demoStudents } from '../../data/mockData';
import Modal from '../../components/Modal';
import Table from '../../components/Table';
import Button from '../../components/Button';
import StudentForm from './StudentForm';

function StudentList() {
  const { role, isDemo } = useContext(AuthContext);
  const canManage = role === 'admin' || role === 'faculty';

  const [students, setStudents] = useState(() => (isDemo ? demoStudents : []));
  const [loading, setLoading] = useState(!isDemo);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [error, setError] = useState('');

  const loadStudents = async () => {
    if (isDemo) return;
    try {
      const res = await getAllStudents();
      setStudents(res?.students || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isDemo) return;

    let cancelled = false;
    getAllStudents()
      .then((res) => {
        if (!cancelled) {
          setStudents(res?.students || []);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load students.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isDemo]);

  const openCreate = () => {
    setEditingStudent(null);
    setModalOpen(true);
  };

  const openEdit = (student) => {
    setEditingStudent(student);
    setModalOpen(true);
  };

  const handleFormSuccess = async (savedRecord) => {
    setModalOpen(false);
    if (isDemo && savedRecord) {
      setStudents((prev) => {
        const exists = prev.some((s) => s._id === savedRecord._id);
        return exists
          ? prev.map((s) => (s._id === savedRecord._id ? savedRecord : s))
          : [savedRecord, ...prev];
      });
      return;
    }
    await loadStudents();
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete student "${name}"?`)) return;

    if (isDemo) {
      setStudents((prev) => prev.filter((s) => s._id !== id));
      return;
    }

    try {
      await deleteStudent(id);
      setStudents((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete student.');
    }
  };

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      s.name?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q) ||
      s.enrollmentNumber?.toLowerCase().includes(q) ||
      s.department?.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const columns = [
    {
      key: 'name',
      label: 'Student',
      render: (student) => (
        <div>
          <p className="font-medium text-slate-900">{student.name}</p>
          <p className="text-xs text-slate-500">{student.email}</p>
        </div>
      ),
    },
    {
      key: 'enrollmentNumber',
      label: 'Enrollment No',
      render: (student) => (
        <span className="font-mono text-xs text-slate-700">{student.enrollmentNumber}</span>
      ),
    },
    { key: 'department', label: 'Department' },
    {
      key: 'semester',
      label: 'Semester',
      render: (student) => `Sem ${student.semester}`,
    },
    { key: 'phone', label: 'Phone' },
    {
      key: 'status',
      label: 'Status',
      render: (student) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
            student.status === 'Active'
              ? 'bg-emerald-50 text-emerald-700'
              : student.status === 'Graduated'
              ? 'bg-indigo-50 text-indigo-700'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {student.status || 'Active'}
        </span>
      ),
    },
    ...(canManage
      ? [
          {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (student) => (
              <div className="inline-flex gap-2">
                <Button
                  variant="secondary"
                  className="px-2.5 py-1 text-xs"
                  onClick={() => openEdit(student)}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  className="px-2.5 py-1 text-xs"
                  onClick={() => handleDelete(student._id, student.name)}
                >
                  Delete
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Students</h2>
          <p className="text-sm text-slate-500">
            {students.length} enrolled student{students.length === 1 ? '' : 's'}
          </p>
        </div>
        {canManage && <Button onClick={openCreate}>+ Add Student</Button>}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
        <input
          type="search"
          placeholder="Search by name, enrollment no, email, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Graduated">Graduated</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <Table
        columns={columns}
        data={filtered}
        loading={loading}
        emptyMessage="No matching students found."
      />

      <Modal
        isOpen={modalOpen}
        title={editingStudent ? 'Edit Student' : 'Add New Student'}
        onClose={() => setModalOpen(false)}
      >
        <StudentForm
          key={editingStudent?._id || 'new-student'}
          initialData={editingStudent}
          onSuccess={handleFormSuccess}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}

export default StudentList;
