import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/EmployeeTable.css';

// ✅ Avatar component: shows image if valid URL, else shows initials placeholder
function Avatar({ imageUrl, firstName, lastName }) {
  const initials = `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase();

  // Only treat it as a real image if it's not empty/default
  const hasImage =
    imageUrl &&
    imageUrl.trim() !== '' &&
    imageUrl.trim().toLowerCase() !== 'default.png' &&
    imageUrl.trim().toLowerCase() !== 'default';

  if (hasImage) {
    return (
      <img
        className="avatar"
        src={imageUrl}
        alt={`${firstName} ${lastName}`}
        onError={(e) => {
          // If the image fails to load, replace with initials div
          e.target.onerror = null;
          e.target.style.display = 'none';
          e.target.parentNode.innerHTML = `<div class="avatar-initials">${initials}</div>`;
        }}
      />
    );
  }

  return <div className="avatar-initials">{initials}</div>;
}

function EmployeeTable({ employees, onDelete, loading }) {
  const navigate = useNavigate();

  const formatSalary = (s) => {
    if (s === null || s === undefined || s === '') return '0.00';
    const n = Number(s);
    return Number.isFinite(n) ? n.toFixed(2) : String(s);
  };

  return (
    <table className="employee-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Photo</th>
          <th>Name</th>
          <th>Email</th>
          <th>Contact</th>
          <th>Department</th>
          <th>Salary</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {employees.map((employee) => (
          <tr key={employee.id}>
            <td>{employee.id}</td>
            <td className="avatar-cell">
              <Avatar
                imageUrl={employee.image_url}
                firstName={employee.first_name}
                lastName={employee.last_name}
              />
            </td>
            <td>{employee.first_name} {employee.last_name}</td>
            <td>{employee.email}</td>
            <td>{employee.contact_number}</td>
            <td>{employee.department_name || 'N/A'}</td>
            <td>${formatSalary(employee.salary)}</td>
            <td className="actions">
              <button
                className="btn-edit"
                onClick={() => navigate(`/edit-employee/${employee.id}`)}
              >
                Edit
              </button>
              <button
                className="btn-delete"
                onClick={() => onDelete(employee.id)}
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default React.memo(EmployeeTable);
