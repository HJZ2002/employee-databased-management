import React, { useState, useEffect } from 'react';
import { departmentAPI } from '../services/api';
import '../styles/EmployeeForm.css';

function EmployeeForm({ onSubmit, loading, isEditMode, initialData }) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    contact_number: '',
    salary: '',
    address: '',
    dob: '',
    age: '',
    department_id: '',
    image_url: 'default.png',
  });

  const [departments, setDepartments] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await departmentAPI.getAll();
        setDepartments(response.data);
      } catch (err) {
        console.error('Failed to fetch departments:', err);
      }
    };
    fetchDepartments();
  }, []);

  useEffect(() => {
    // ✅ FIX: Only set form data when initialData actually has content
    if (isEditMode && initialData && initialData.first_name) {
      setFormData({
        first_name: initialData.first_name || '',
        last_name: initialData.last_name || '',
        email: initialData.email || '',
        contact_number: initialData.contact_number || '',
        salary: initialData.salary || '',
        address: initialData.address || '',
        dob: initialData.dob || '',
        age: initialData.age || '',
        department_id: initialData.department_id ? String(initialData.department_id) : '',
        image_url: initialData.image_url || 'default.png',
      });
    }
  }, [isEditMode, initialData]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.contact_number.trim()) newErrors.contact_number = 'Contact number is required';
    if (!formData.salary) newErrors.salary = 'Salary is required';
    else if (formData.salary < 0) newErrors.salary = 'Salary cannot be negative';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.dob) newErrors.dob = 'Date of birth is required';
    if (!formData.age) newErrors.age = 'Age is required';
    else if (formData.age < 18 || formData.age > 100) newErrors.age = 'Age must be between 18 and 100';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      const payload = {
        ...formData,
        department_id: formData.department_id !== '' ? parseInt(formData.department_id) : null,
        salary: parseFloat(formData.salary),
        age: parseInt(formData.age),
      };
      onSubmit(payload);
    }
  };
  return (
    <div className="employee-form-container">
      <form onSubmit={handleSubmit} className="employee-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="first_name">First Name *</label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              className={errors.first_name ? 'error' : ''}
              placeholder="John"
            />
            {errors.first_name && <span className="error-text">{errors.first_name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="last_name">Last Name *</label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              className={errors.last_name ? 'error' : ''}
              placeholder="Doe"
            />
            {errors.last_name && <span className="error-text">{errors.last_name}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? 'error' : ''}
              placeholder="john.doe@example.com"
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="contact_number">Contact Number *</label>
            <input
              type="tel"
              id="contact_number"
              name="contact_number"
              value={formData.contact_number}
              onChange={handleChange}
              className={errors.contact_number ? 'error' : ''}
              placeholder="(555) 123-4567"
            />
            {errors.contact_number && <span className="error-text">{errors.contact_number}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="salary">Salary *</label>
            <input
              type="number"
              id="salary"
              name="salary"
              value={formData.salary}
              onChange={handleChange}
              className={errors.salary ? 'error' : ''}
              placeholder="50000"
              step="0.01"
            />
            {errors.salary && <span className="error-text">{errors.salary}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="department_id">Department</label>
            <select
              id="department_id"
              name="department_id"
              value={formData.department_id}
              onChange={handleChange}
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={String(dept.id)}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="dob">Date of Birth *</label>
            <input
              type="date"
              id="dob"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              className={errors.dob ? 'error' : ''}
            />
            {errors.dob && <span className="error-text">{errors.dob}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="age">Age *</label>
            <input
              type="number"
              id="age"
              name="age"
              value={formData.age}
              onChange={handleChange}
              className={errors.age ? 'error' : ''}
              placeholder="30"
              min="18"
              max="100"
            />
            {errors.age && <span className="error-text">{errors.age}</span>}
          </div>
        </div>

        <div className="form-row full">
          <div className="form-group">
            <label htmlFor="address">Address *</label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className={errors.address ? 'error' : ''}
              placeholder="123 Main St, City, State, ZIP"
              rows="3"
            />
            {errors.address && <span className="error-text">{errors.address}</span>}
          </div>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn-submit"
            disabled={loading}
          >
            {loading ? 'Saving...' : (isEditMode ? 'Update Employee' : 'Add Employee')}
          </button>
          <a href="/" className="btn-cancel">Cancel</a>
        </div>
      </form>
    </div>
  );
}

export default EmployeeForm;
