import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI, departmentAPI } from '../services/api';
import EmployeeTable from '../components/EmployeeTable';
import SearchBar from '../components/SearchBar';
import '../styles/Dashboard.css';

function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [shownEmployees, setShownEmployees] = useState(null); // ✅ null = "not yet loaded"
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const controllerRef = useRef(null);
  const requestIdRef = useRef(0);
  const searchRef = useRef(search);
  const deptRef = useRef(selectedDept);

  useEffect(() => { searchRef.current = search; }, [search]);
  useEffect(() => { deptRef.current = selectedDept; }, [selectedDept]);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchEmployees = useCallback(async (currentSearch, currentDept) => {
    if (controllerRef.current) controllerRef.current.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    const currentRequestId = ++requestIdRef.current;

    setLoading(true);
    setError('');

    // ✅ Do NOT clear shownEmployees — keep previous rows visible while fetching.
    // This is the sole cause of flicker: clearing causes the table to vanish
    // for the duration of the network request, then reappear.

    try {
      const response = await employeeAPI.getAll(currentSearch, currentDept, {
        signal: controller.signal,
      });

      // Discard stale responses
      if (currentRequestId !== requestIdRef.current) return;
      if (currentSearch !== searchRef.current) return;
      if (currentDept !== deptRef.current) return;

      const data = response.data;
      setEmployees(data);
      setShownEmployees(data); // ✅ Only update what's visible when fresh data is ready
    } catch (err) {
      if (err.code === 'ERR_CANCELED' || err.name === 'CanceledError') return;
      if (currentRequestId !== requestIdRef.current) return;
      setError('Failed to fetch employees: ' + (err.response?.data?.error || err.message));
      setShownEmployees([]); // on real error, show empty
    } finally {
      if (currentRequestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees(search, selectedDept);
    return () => {
      if (controllerRef.current) controllerRef.current.abort();
    };
  }, [search, selectedDept, fetchEmployees]);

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
        const updated = employees.filter(emp => emp.id !== id);
        setEmployees(updated);
        setShownEmployees(updated);
        alert('Employee deleted successfully');
      } catch (err) {
        setError('Failed to delete employee: ' + err.message);
      }
    }
  };

  const renderTableContent = () => {
    // ✅ shownEmployees=null means first fetch hasn't returned yet — show spinner only.
    // This prevents the empty table header from flashing on initial page load.
    if (shownEmployees === null) {
      return <p className="loading">Loading employees...</p>;
    }

    // ✅ Only show "No employees found" when:
    // - We have confirmed results (shownEmployees is not null)
    // - Loading is finished (no pending fetch)
    // - The confirmed result is empty
    // While loading a new search, shownEmployees holds the previous rows → no flicker
    if (!loading && shownEmployees.length === 0) {
      return <p className="no-data">No employees found</p>;
    }

    // shownEmployees is [] (empty from a previous result) AND a new fetch is in flight.
    // Do NOT render the bare table header with no rows — that's the flicker the user sees.
    if (loading && shownEmployees.length === 0) {
      return <p className="loading">Searching…</p>;
    }

    return (
      <>
        {/* Subtle indicator — never hides or moves the table */}
        {loading && <div className="table-loading-indicator">Searching…</div>}
        <EmployeeTable
          employees={shownEmployees}
          onDelete={handleDelete}
          loading={loading}
        />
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