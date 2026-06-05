import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI, departmentAPI } from '../services/api';
import EmployeeTable from '../components/EmployeeTable';
import SearchBar from '../components/SearchBar';
import '../styles/Dashboard.css';

function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const controllerRef = useRef(null);
  const requestIdRef = useRef(0);
  const searchRef = useRef(search);
  const deptRef = useRef(selectedDept);
  const applyTimeoutRef = useRef(null);
  // ✅ NEW: tracks whether the first successful load has completed
  const hasLoadedOnce = useRef(false);

  // Fetch departments on mount
  useEffect(() => {
    fetchDepartments();
  }, []);

  // keep refs in sync with state
  useEffect(() => { searchRef.current = search; }, [search]);
  useEffect(() => { deptRef.current = selectedDept; }, [selectedDept]);

  // Fetch employees when search or department changes
  useEffect(() => {
    // abort previous request
    if (controllerRef.current) controllerRef.current.abort();

    const controller = new AbortController();
    controllerRef.current = controller;

    const currentRequestId = ++requestIdRef.current;
    const requestedSearch = search;
    const requestedDept = selectedDept;

    const doFetch = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await employeeAPI.getAll(requestedSearch, requestedDept, { signal: controller.signal });

        if (
          currentRequestId === requestIdRef.current &&
          requestedSearch === searchRef.current &&
          requestedDept === deptRef.current
        ) {
          if (applyTimeoutRef.current) clearTimeout(applyTimeoutRef.current);
          applyTimeoutRef.current = window.setTimeout(() => {
            if (
              currentRequestId === requestIdRef.current &&
              requestedSearch === searchRef.current &&
              requestedDept === deptRef.current
            ) {
              setEmployees(response.data);
              // ✅ Mark that we've completed at least one successful fetch
              hasLoadedOnce.current = true;
            }
            applyTimeoutRef.current = null;
          }, 300);
        }
      } catch (err) {
        if (err.code === 'ERR_CANCELED' || err.name === 'CanceledError') return;
        if (currentRequestId !== requestIdRef.current) return;
        setError('Failed to fetch employees: ' + (err.response?.data?.error || err.message));
        console.error(err);
      } finally {
        if (currentRequestId === requestIdRef.current) setLoading(false);
      }
    };

    doFetch();

    return () => {
      if (controllerRef.current) controllerRef.current.abort();
      if (applyTimeoutRef.current) {
        clearTimeout(applyTimeoutRef.current);
        applyTimeoutRef.current = null;
      }
    };
  }, [search, selectedDept]);

  const fetchDepartments = async () => {
    try {
      const response = await departmentAPI.getAll();
      setDepartments(response.data);
    } catch (err) {
      console.error('Failed to fetch departments:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeAPI.delete(id);
        setEmployees((prev) => prev.filter(emp => emp.id !== id));
        alert('Employee deleted successfully');
      } catch (err) {
        setError('Failed to delete employee: ' + err.message);
      }
    }
  };

  // ✅ Determine what to show in the table area
  const renderTableContent = () => {
    // Still on initial load — never show "No employees found" yet
    if (!hasLoadedOnce.current && loading) {
      return <p className="loading">Loading employees...</p>;
    }

    // After first load: empty result
    if (hasLoadedOnce.current && employees.length === 0 && !loading) {
      return <p className="no-data">No employees found</p>;
    }

    // Has data (or still loading a subsequent search — keep showing previous rows)
    return (
      <>
        <div className="table-top">
          {loading && <div className="table-loading-indicator">Loading…</div>}
        </div>
        <EmployeeTable employees={employees} onDelete={handleDelete} loading={loading} />
      </>
    );
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Employee Management System</h1>
        <button className="btn-add" onClick={() => navigate('/add-employee')}>
          + Add Employee
        </button>
      </div>

      <SearchBar
        search={search}
        setSearch={setSearch}
        selectedDept={selectedDept}
        setSelectedDept={setSelectedDept}
        departments={departments}
        loading={loading}
      />

      {error && <div className="error-message">{error}</div>}

      <div className="table-container">
        {renderTableContent()}
      </div>
    </div>
  );
}

export default Dashboard;
