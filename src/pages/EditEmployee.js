import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { employeeAPI } from '../services/api';
import EmployeeForm from '../components/EmployeeForm';
import '../styles/EditEmployee.css';

function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const response = await employeeAPI.getById(id);
        const data = response.data;

        // ✅ FIX: Normalize dob to YYYY-MM-DD (date input requires this format)
        // ✅ FIX: Convert department_id to string so <select> value matches
        const normalized = {
          ...data,
          dob: data.dob ? data.dob.split('T')[0] : '',
          department_id: data.department_id ? String(data.department_id) : '',
          contact_number: data.contact_number || '',
          age: data.age ? String(data.age) : '',
          salary: data.salary ? String(data.salary) : '',
          image_url: data.image_url || 'default.png',
        };

        setEmployee(normalized);
        setLoading(false);
      } catch (err) {
        setError('Failed to load employee: ' + err.message);
        setLoading(false);
        console.error(err);
      }
    };
    fetchEmployee();
  }, [id]);

  const handleSubmit = async (formData) => {
    try {
      setLoading(true);
      setError('');
      await employeeAPI.update(id, formData);
      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      setError('Failed to update employee: ' + err.message);
      console.error(err);
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="edit-employee">
        <div className="success-message">
          ✓ Employee updated successfully! Redirecting...
        </div>
      </div>
    );
  }

  return (
    <div className="edit-employee">
      <div className="form-header">
        <a href="/" className="back-link" onClick={(e) => { e.preventDefault(); navigate('/'); }}>← Back to Dashboard</a>
        <h1>Edit Employee</h1>
      </div>
      {error && <div className="error-message">{error}</div>}
      {loading ? (
        <p className="loading">Loading employee details...</p>
      ) : employee ? (
        <EmployeeForm
          onSubmit={handleSubmit}
          loading={loading}
          isEditMode={true}
          initialData={employee}
        />
      ) : (
        <p className="error-message">Employee not found</p>
      )}
    </div>
  );
}

export default EditEmployee;
