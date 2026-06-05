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

  const fetchEmployee = async () => {
    try {
      const response = await employeeAPI.getById(id);
      setEmployee(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load employee: ' + err.message);
      setLoading(false);
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEmployee();
  }, [id]);

  const handleSubmit = async (formData) => {
    try {
      setLoading(true);
      setError('');
      
      await employeeAPI.update(id, formData);
      setSuccess(true);
      
      // Redirect after 1.5 seconds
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
