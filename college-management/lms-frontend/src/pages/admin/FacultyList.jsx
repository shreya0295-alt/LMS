import { useContext, useEffect, useState } from 'react';
import AuthContext from '../../context/AuthContext';
import { deleteFaculty, getAllFaculty } from '../../api/facultyApi';
import { demoFaculty } from '../../data/mockData';
import Modal from '../../components/Modal';
import Table from '../../components/Table';
import Button from '../../components/Button';
import FacultyForm from './FacultyForm';

function FacultyList() {
  const { role, isDemo } = useContext(AuthContext);
  const canManage = role === 'admin' || role === 'faculty';

  const [facultyList, setFacultyList] = useState(() => (isDemo ? demoFaculty : []));
  const [loading, setLoading] = useState(!isDemo);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [error, setError] = useState('');

  const loadFaculty = async () => {
    if (isDemo) return;
    try {
      const res = await getAllFaculty();
      setFacultyList(res?.faculty || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load faculty directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isDemo) return;

    let cancelled = false;
    getAllFaculty()
      .then((res) => {
        if (!cancelled) {
          setFacultyList(res?.faculty || []);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load faculty directory.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isDemo]);

  const openCreate = () => {
    setEditingMember(null);
    setModalOpen(true);
  };

  const openEdit = (member) => {
    setEditingMember(member);
    setModalOpen(true);
  };

  const handleFormSuccess = async (savedRecord) => {
    setModalOpen(false);
    if (isDemo && savedRecord) {
      setFacultyList((prev) => {
        const exists = prev.some((f) => f._id === savedRecord._id);
        return exists
          ? prev.map((f) => (f._id === savedRecord._id ? savedRecord : f))
          : [savedRecord, ...prev];
      });
      return;
    }
    await loadFaculty();
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove faculty member "${name}"?`)) return;

    if (isDemo) {
      setFacultyList((prev) => prev.filter((f) => f._id !== id));
      return;
    }

    try {
      await deleteFaculty(id);
      setFacultyList((prev) => prev.filter((f) => f._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete faculty member.');
    }
  };

  const filtered = facultyList.filter((f) => {
    const q = search.toLowerCase();
    return (
      !q ||
      f.name?.toLowerCase().includes(q) ||
      f.email?.toLowerCase().includes(q) ||
      f.employeeId?.toLowerCase().includes(q) ||
      f.department?.toLowerCase().includes(q) ||
      f.specialization?.toLowerCase().includes(q)
    );
  });

  const columns = [
    {
      key: 'name',
      label: 'Faculty Member',
      render: (member) => (
        <div>
          <p className="font-medium text-slate-900">{member.name}</p>
          <p className="text-xs text-slate-500">{member.email}</p>
        </div>
      ),
    },
    {
      key: 'employeeId',
      label: 'Employee ID',
      render: (member) => (
        <span className="font-mono text-xs text-slate-700">{member.employeeId}</span>
      ),
    },
    { key: 'department', label: 'Department' },
    { key: 'specialization', label: 'Specialization' },
    {
      key: 'experience',
      label: 'Experience',
      render: (member) => `${member.experience} yrs`,
    },
    ...(canManage
      ? [
          {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (member) => (
              <div className="inline-flex gap-2">
                <Button
                  variant="secondary"
                  className="px-2.5 py-1 text-xs"
                  onClick={() => openEdit(member)}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  className="px-2.5 py-1 text-xs"
                  onClick={() => handleDelete(member._id, member.name)}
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
          <h2 className="text-xl font-bold text-slate-900">Faculty Directory</h2>
          <p className="text-sm text-slate-500">
            {facultyList.length} faculty member{facultyList.length === 1 ? '' : 's'}
          </p>
        </div>
        {canManage && <Button onClick={openCreate}>+ Add Faculty</Button>}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <input
          type="search"
          placeholder="Search by name, employee ID, department, or specialization..."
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

      <Table
        columns={columns}
        data={filtered}
        loading={loading}
        emptyMessage="No matching faculty found."
      />

      <Modal
        isOpen={modalOpen}
        title={editingMember ? 'Edit Faculty Member' : 'Add Faculty Member'}
        onClose={() => setModalOpen(false)}
      >
        <FacultyForm
          key={editingMember?._id || 'new-faculty'}
          initialData={editingMember}
          onSuccess={handleFormSuccess}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}

export default FacultyList;
