import React, { useState, useEffect, useCallback } from 'react';
import { departmentAPI } from '../services/api';
import '../styles/DepartmentManagement.css';

const DEPT_COLORS = [
  { bg: '#EBF4FF', accent: '#2563EB', light: '#DBEAFE' },
  { bg: '#F0FDF4', accent: '#16A34A', light: '#DCFCE7' },
  { bg: '#FFF7ED', accent: '#EA580C', light: '#FFEDD5' },
  { bg: '#FDF4FF', accent: '#9333EA', light: '#F3E8FF' },
  { bg: '#FFFBEB', accent: '#D97706', light: '#FEF3C7' },
  { bg: '#FFF1F2', accent: '#E11D48', light: '#FFE4E6' },
  { bg: '#F0FDFA', accent: '#0D9488', light: '#CCFBF1' },
  { bg: '#F8FAFC', accent: '#475569', light: '#E2E8F0' },
];

function getColor(index) {
  return DEPT_COLORS[index % DEPT_COLORS.length];
}

function DepartmentManagement() {
  const [departments, setDepartments]   = useState([]);
  const [search, setSearch]             = useState('');
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDeptName, setNewDeptName]   = useState('');
  const [addError, setAddError]         = useState('');
  const [addLoading, setAddLoading]     = useState(false);
  const [editingId, setEditingId]       = useState(null);
  const [editingName, setEditingName]   = useState('');
  const [editError, setEditError]       = useState('');
  const [editLoading, setEditLoading]   = useState(false);
  const [deletingId, setDeletingId]     = useState(null);

  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await departmentAPI.getAll();
      setDepartments(res.data);
    } catch (err) {
      setError('Failed to load departments');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDepartments(); }, [fetchDepartments]);

  const filtered = departments.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalEmployees = departments.reduce((sum, d) => sum + Number(d.employee_count || 0), 0);

  const handleAdd = async () => {
    if (!newDeptName.trim()) {
      setAddError('Department name is required');
      return;
    }
    setAddLoading(true);
    setAddError('');
    try {
      await departmentAPI.create({ name: newDeptName.trim() });
      setNewDeptName('');
      setShowAddModal(false);
      fetchDepartments();
    } catch (err) {
      setAddError(err.response?.data?.error || 'Failed to create department');
    } finally {
      setAddLoading(false);
    }
  };

  const startEdit = (dept) => {
    setEditingId(dept.id);
    setEditingName(dept.name);
    setEditError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName('');
    setEditError('');
  };

  const handleSaveEdit = async (id) => {
    if (!editingName.trim()) {
      setEditError('Name cannot be empty');
      return;
    }
    setEditLoading(true);
    setEditError('');
    try {
      await departmentAPI.update(id, { name: editingName.trim() });
      setEditingId(null);
      fetchDepartments();
    } catch (err) {
      setEditError(err.response?.data?.error || 'Failed to update department');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await departmentAPI.delete(id);
      setDeletingId(null);
      fetchDepartments();
    } catch (err) {
      setError('Failed to delete department: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="dm-page">
      <div className="dm-header">
        <div className="dm-header-left">
          <h1 className="dm-title">Department Management</h1>
          <p className="dm-subtitle">
            {filtered.length} department{filtered.length !== 1 ? 's' : ''} &nbsp;·&nbsp; {totalEmployees} total employees
          </p>
        </div>
        <button className="dm-btn-add" onClick={() => { setShowAddModal(true); setAddError(''); setNewDeptName(''); }}>
          + Add Department
        </button>
      </div>
      <div className="dm-divider" />
      <div className="dm-search-row">
        <div className="dm-search-wrap">
          <span className="dm-search-icon">🔍</span>
          <input
            className="dm-search"
            type="text"
            placeholder="Search departments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="dm-search-clear" onClick={() => setSearch('')}>✕</button>
          )}
        </div>
      </div>
      {error && <div className="dm-error-banner">{error}</div>}
      {loading ? (
        <div className="dm-loading">
          <div className="dm-spinner" />
          <p>Loading departments...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="dm-empty">
          <div className="dm-empty-icon">🏢</div>
          <p>{search ? 'No departments match your search' : 'No departments yet'}</p>
          {!search && (
            <button className="dm-btn-add" onClick={() => setShowAddModal(true)}>
              + Add your first department
            </button>
          )}
        </div>
      ) : (
        <div className="dm-grid">
          {filtered.map((dept, index) => {
            const color = getColor(index);
            const isEditing = editingId === dept.id;
            const isDeleting = deletingId === dept.id;
            const empCount = Number(dept.employee_count || 0);
            return (
              <div
                key={dept.id}
                className={`dm-card ${isEditing ? 'dm-card--editing' : ''}`}
                style={{ '--card-accent': color.accent, '--card-bg': color.bg, '--card-light': color.light }}
              >
                <div className="dm-card-bar" />
                <div className="dm-card-body">
                  {isEditing ? (
                    <div className="dm-edit-mode">
                      <input
                        className="dm-edit-input"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit(dept.id);
                          if (e.key === 'Escape') cancelEdit();
                        }}
                        autoFocus
                      />
                      {editError && <p className="dm-edit-error">{editError}</p>}
                      <div className="dm-edit-actions">
                        <button
                          className="dm-btn-save"
                          onClick={() => handleSaveEdit(dept.id)}
                          disabled={editLoading}
                        >
                          {editLoading ? 'Saving...' : '✓ Save'}
                        </button>
                        <button className="dm-btn-cancel-edit" onClick={cancelEdit}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : isDeleting ? (
                    <div className="dm-delete-confirm">
                      <p className="dm-delete-question">
                        Delete <strong>{dept.name}</strong>?
                      </p>
                      {empCount > 0 && (
                        <p className="dm-delete-warning">
                          ⚠️ {empCount} employee{empCount !== 1 ? 's' : ''} will be unassigned
                        </p>
                      )}
                      <div className="dm-delete-actions">
                        <button
                          className="dm-btn-confirm-delete"
                          onClick={() => handleDelete(dept.id)}
                        >
                          Yes, Delete
                        </button>
                        <button
                          className="dm-btn-cancel-edit"
                          onClick={() => setDeletingId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="dm-card-icon" style={{ background: color.light, color: color.accent }}>
                        🏢
                      </div>
                      <div className="dm-card-info">
                        <h3 className="dm-card-name">{dept.name}</h3>
                        <div className="dm-card-meta">
                          <span className="dm-emp-badge" style={{ background: color.light, color: color.accent }}>
                            👤 {empCount} employee{empCount !== 1 ? 's' : ''}
                          </span>
                          <span className="dm-card-id">ID #{dept.id}</span>
                        </div>
                      </div>
                      <div className="dm-card-actions">
                        <button
                          className="dm-btn-edit"
                          onClick={() => startEdit(dept)}
                          title="Edit department"
                        >
                          ✎ Edit
                        </button>
                        <button
                          className="dm-btn-delete"
                          onClick={() => setDeletingId(dept.id)}
                          title="Delete department"
                        >
                          🗑 Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {showAddModal && (
        <div className="dm-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowAddModal(false); }}>
          <div className="dm-modal">
            <div className="dm-modal-header">
              <h2>New Department</h2>
              <button className="dm-modal-close" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <div className="dm-modal-body">
              <label className="dm-modal-label">Department Name *</label>
              <input
                className="dm-modal-input"
                type="text"
                placeholder="e.g. Engineering, Marketing..."
                value={newDeptName}
                onChange={(e) => setNewDeptName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); }}
                autoFocus
              />
              {addError && <p className="dm-modal-error">{addError}</p>}
            </div>
            <div className="dm-modal-footer">
              <button className="dm-btn-add" onClick={handleAdd} disabled={addLoading}>
                {addLoading ? 'Creating...' : '+ Create Department'}
              </button>
              <button className="dm-btn-cancel-edit" onClick={() => setShowAddModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DepartmentManagement;
