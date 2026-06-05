import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI } from '../services/api';
import EmployeeForm from '../components/EmployeeForm';
import '../styles/AddEmployee.css';

function AddEmployee() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (formData) => {
    try {
      setLoading(true);
      setError('');
      
      await employeeAPI.create(formData);
      setSuccess(true);
      
      // Redirect after 1.5 seconds
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      setError('Failed to add employee: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="add-employee">
        <div className="success-message">
          ✓ Employee added successfully! Redirecting...
        </div>
      </div>
    );
  }

  return (
    <div className="add-employee">
      <div className="form-header">
        <a href="/" className="back-link" onClick={(e) => { e.preventDefault(); navigate('/'); }}>← Back to Dashboard</a>
        <h1>Add New Employee</h1>
      </div>

      {error && <div className="error-message">{error}</div>}

      <EmployeeForm 
        onSubmit={handleSubmit}
        loading={loading}
        isEditMode={false}
      />
    </div>
  );
}

export default AddEmployee;
