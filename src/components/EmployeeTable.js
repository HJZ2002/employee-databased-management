import React from 'react';
import '../styles/EmployeeTable.css';

function initials(name) {
  if (!name) return '?';
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

const DEPT_COLORS = {
  Engineering: { bg: '#E6F1FB', color: '#185FA5' },
  Sales:       { bg: '#E1F5EE', color: '#0F6E56' },
  Design:      { bg: '#EEEDFE', color: '#534AB7' },
  Marketing:   { bg: '#FAECE7', color: '#993C1D' },
  HR:          { bg: '#FBEAF0', color: '#993556' },
  Ops:         { bg: '#F1EFE8', color: '#5F5E5A' },
  IT:          { bg: '#E6F1FB', color: '#185FA5' },
  Icu:         { bg: '#FAEEDA', color: '#854F0B' },
};

function getDeptStyle(dept) {
  return DEPT_COLORS[dept] || { bg: '#F1EFE8', color: '#5F5E5A' };
}
function avatarColor(name) {
  const colors = [
    { bg: '#E6F1FB', color: '#185FA5' },
    { bg: '#E1F5EE', color: '#0F6E56' },
    { bg: '#EEEDFE', color: '#534AB7' },
    { bg: '#FAECE7', color: '#993C1D' },
    { bg: '#FBEAF0', color: '#993556' },
    { bg: '#FAEEDA', color: '#854F0B' },
  ];
  const idx = (name?.charCodeAt(0) || 0) % colors.length;
  return colors[idx];
}
function EmployeeTable({ employees, onDelete, onEdit, loading }) {
  if (!employees || employees.length === 0) return null;
  return (
    <div className="emp-table-wrap">
      <table className="emp-table">
        <thead>
          <tr>
            <th className="col-employee">Employee</th>
            <th className="col-email">Email</th>
            <th className="col-contact">Contact</th>
            <th className="col-dept">Department</th>
            <th className="col-salary">Salary</th>
            <th className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => {
            const av = avatarColor(emp.name || emp.first_name);
            const deptName = emp.department_name || emp.department || emp.dept || '';
            const ds = getDeptStyle(deptName);

            const name = emp.name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim();
            return (
              <tr key={emp.id} className="emp-row">
                <td className="col-employee">
                  <div className="emp-name-cell">
                    <div
                      className="emp-avatar"
                      style={{ background: av.bg, color: av.color }}
                    >
                      {initials(name)}
                    </div>
                    <div>
                      <div className="emp-fullname">{name}</div>
                      <div className="emp-id">ID #{emp.id}</div>
                    </div>
                  </div>
                </td>
                <td className="col-email">
                  <span className="emp-email">{emp.email}</span>
                </td>
                <td className="col-contact">
                  <span className="emp-contact">
                    {emp.contact_number || emp.contact || emp.phone || '—'}
                  </span>
                </td>
                <td className="col-dept">
                  <span
                    className="emp-badge"
                    style={{ background: ds.bg, color: ds.color }}
                  >
                    {deptName || '—'}
                  </span>
                </td>
                <td className="col-salary">
                  <span className="emp-salary">
                    {emp.salary != null
                      ? `$${Number(emp.salary).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                      : '—'}
                  </span>
                </td>
                <td className="col-actions">
                  <div className="emp-actions">
                    <button
                      className="btn-edit"
                      onClick={() => onEdit && onEdit(emp.id)}
                    >
                      ✎ Edit
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => onDelete && onDelete(emp.id)}
                    >
                      ✕ Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default EmployeeTable;
