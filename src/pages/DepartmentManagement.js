import React, { useState, useEffect } from 'react';
import { departmentAPI } from '../services/api';
import '../styles/DepartmentManagement.css';

function DepartmentManagement() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await departmentAPI.getAll();
      setDepartments(response.data);
    } catch (err) {
      setError('Failed to fetch departments: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Department name is required';
    }
    if (formData.name.trim().length < 2) {
      newErrors.name = 'Department name must be at least 2 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { value } = e.target;
    setFormData({ name: value });
    if (errors.name) {
      setErrors({});
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      if (editingId) {
        await departmentAPI.update(editingId, formData);
        setSuccess('Department updated successfully');
      } else {
        await departmentAPI.create(formData);
        setSuccess('Department created successfully');
      }
      
      setFormData({ name: '' });
      setEditingId(null);
      setShowForm(false);
      await fetchDepartments();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to save department: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (dept) => {
    setEditingId(dept.id);
    setFormData({ name: dept.name });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await departmentAPI.delete(id);
        setSuccess('Department deleted successfully');
        await fetchDepartments();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError('Failed to delete department: ' + err.message);
        console.error(err);
      }
    }
  };

  const handleCancel = () => {
    setFormData({ name: '' });
    setEditingId(null);
    setShowForm(false);
    setErrors({});
  };

  return (
    <div className="department-management">
      <div className="dept-header">
        <h1>Department Management</h1>
        {!showForm && (
          <button 
            className="btn-add-dept"
            onClick={() => setShowForm(true)}
          >
            + Add Department
          </button>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {showForm && (
        <div className="dept-form-container">
          <form onSubmit={handleSubmit} className="dept-form">
            <div className="form-group">
              <label htmlFor="dept-name">Department Name *</label>
              <input
                type="text"
                id="dept-name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter department name"
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn-submit"
                disabled={loading}
              >
                {loading ? 'Saving...' : (editingId ? 'Update Department' : 'Add Department')}
              </button>
              <button 
                type="button" 
                className="btn-cancel"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="dept-list-container">
        {loading && !showForm ? (
          <p className="loading">Loading departments...</p>
        ) : departments.length === 0 ? (
          <p className="no-data">No departments found. Create one to get started!</p>
        ) : (
          <div className="dept-list">
            {departments.map((dept) => (
              <div key={dept.id} className="dept-card">
                <div className="dept-info">
                  <h3>{dept.name}</h3>
                  <p className="dept-id">ID: {dept.id}</p>
                </div>
                <div className="dept-actions">
                  <button 
                    className="btn-edit-dept"
                    onClick={() => handleEdit(dept)}
                  >
                    Edit
                  </button>
                  <button 
                    className="btn-delete-dept"
                    onClick={() => handleDelete(dept.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DepartmentManagement;
