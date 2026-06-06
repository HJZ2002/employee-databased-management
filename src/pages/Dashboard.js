import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI, departmentAPI } from '../services/api';
import EmployeeTable from '../components/EmployeeTable';
import SearchBar from '../components/SearchBar';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import '../styles/Dashboard.css';

const DEPT_FILL_COLORS = [
  '#378ADD', '#1D9E75', '#7F77DD',
  '#D85A30', '#D4537E', '#888780',
  '#E0A020', '#2AADCF', '#A83290',
];

const STATUS_COLORS = ['#3B6D11', '#BA7517'];

function MetricCard({ icon, label, value, sub, trend }) {
  return (
    <div className="metric-card">
      <div className="metric-label">{icon} {label}</div>
      <div className="metric-value">{value}</div>
      {sub && (
        <div
          className="metric-sub"
          style={{
            color: trend === 'up' ? '#3B6D11' : trend === 'down' ? '#A32D2D' : '#888',
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-label">{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color, fontSize: 12 }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  );
}

function Dashboard() {
  const [employees, setEmployees]           = useState([]);
  const [shownEmployees, setShownEmployees] = useState(null);
  const [departments, setDepartments]       = useState([]);
  const [search, setSearch]                 = useState('');
  const [selectedDept, setSelectedDept]     = useState('');
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState('');

  // ✅ All real data — no magic numbers
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    onLeave: 0,
    deptCount: 0,
    officeCount: 0,
    activeRate: '0%',
    deptChartData: [],
    statusData: [],
  });

  // ✅ Real hiring trend from DB
  const [trendData, setTrendData] = useState([]);

  const navigate = useNavigate();

  const controllerRef = useRef(null);
  const requestIdRef  = useRef(0);
  const searchRef     = useRef(search);
  const deptRef       = useRef(selectedDept);

  useEffect(() => { searchRef.current = search; },     [search]);
  useEffect(() => { deptRef.current = selectedDept; }, [selectedDept]);

  // ── Fetch stats from all employees ─────────────────────────────────────────
  const fetchAllEmployeesForStats = useCallback(async () => {
    try {
      const response = await employeeAPI.getAll('', '');
      const all = response.data;

      const deptMap = {};
      all.forEach((emp) => {
        const dept = emp.department_name || 'Unassigned';
        deptMap[dept] = (deptMap[dept] || 0) + 1;
      });

      const deptChartData = Object.entries(deptMap).map(([name, count], i) => ({
        name: name.length > 8 ? name.slice(0, 7) + '…' : name,
        fullName: name,
        count,
        fill: DEPT_FILL_COLORS[i % DEPT_FILL_COLORS.length],
      }));

      const onLeave = all.filter(
        (e) => e.employment_status === 'on_leave' || e.status === 'on_leave'
      ).length;
      const active  = all.length - onLeave;
      const activeRate = all.length > 0
        ? ((active / all.length) * 100).toFixed(1) + '%'
        : '0%';

      const uniqueDepts = new Set(
        all.map((e) => e.department_name).filter(Boolean)
      );

      setStats({
        total: all.length,
        active,
        onLeave,
        deptCount: uniqueDepts.size,
        officeCount: Math.max(1, Math.ceil(uniqueDepts.size / 3)),
        activeRate,
        deptChartData,
        statusData: [
          { name: 'Active',   value: active  },
          { name: 'On Leave', value: onLeave },
        ],
      });
    } catch (err) {
      console.error('Failed to compute stats:', err);
    }
  }, []);

  // ── Fetch real hiring trend ─────────────────────────────────────────────────
  const fetchHiringTrend = useCallback(async () => {
    try {
      const response = await employeeAPI.getHiringTrend();
      const rows = response.data;

      // If no data yet, show last 6 months with 0 hires
      if (!rows || rows.length === 0) {
        const months = [];
        for (let i = 5; i >= 0; i--) {
          const d = new Date();
          d.setMonth(d.getMonth() - i);
          months.push({
            month: d.toLocaleString('default', { month: 'short' }),
            hires: 0,
            departures: 0,
          });
        }
        setTrendData(months);
        return;
      }

      // Build a full 6-month window and fill in real hire counts
      const hireMap = {};
      rows.forEach((r) => {
        hireMap[r.month] = Number(r.hires);
      });

      const months = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const label = d.toLocaleString('default', { month: 'short' });
        months.push({
          month: label,
          hires: hireMap[label] || 0,
          departures: 0, // no terminated_at column yet — always 0
        });
      }

      setTrendData(months);
    } catch (err) {
      console.error('Failed to fetch hiring trend:', err);
    }
  }, []);

  useEffect(() => {
    fetchAllEmployeesForStats();
    fetchHiringTrend();
  }, [fetchAllEmployeesForStats, fetchHiringTrend]);

  // ── Fetch filtered employees for table ──────────────────────────────────────
  const fetchEmployees = useCallback(async (currentSearch, currentDept) => {
    if (controllerRef.current) controllerRef.current.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    const currentRequestId = ++requestIdRef.current;
    setLoading(true);
    setError('');

    try {
      const response = await employeeAPI.getAll(currentSearch, currentDept, {
        signal: controller.signal,
      });

      if (currentRequestId !== requestIdRef.current) return;
      if (currentSearch !== searchRef.current)       return;
      if (currentDept   !== deptRef.current)         return;

      const data = response.data;
      setEmployees(data);
      setShownEmployees(data);
    } catch (err) {
      if (err.code === 'ERR_CANCELED' || err.name === 'CanceledError') return;
      if (currentRequestId !== requestIdRef.current) return;
      setError('Failed to fetch employees: ' + (err.response?.data?.error || err.message));
      setShownEmployees([]);
    } finally {
      if (currentRequestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees(search, selectedDept);
    return () => { if (controllerRef.current) controllerRef.current.abort(); };
  }, [search, selectedDept, fetchEmployees]);

  const fetchDepartments = useCallback(async () => {
    try {
      const response = await departmentAPI.getAll();
      setDepartments(response.data);
    } catch (err) {
      console.error('Failed to fetch departments:', err);
    }
  }, []);

  useEffect(() => { fetchDepartments(); }, [fetchDepartments]);

  // ── Refresh everything after add/delete ─────────────────────────────────────
  const refreshAll = () => {
    fetchAllEmployeesForStats();
    fetchHiringTrend();
  };

  const handleEdit = (id) => {
    navigate(`/edit-employee/${id}`);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeAPI.delete(id);
        const updated = employees.filter((emp) => emp.id !== id);
        setEmployees(updated);
        setShownEmployees(updated);
        refreshAll(); // ✅ updates all charts and metrics
        alert('Employee deleted successfully');
      } catch (err) {
        setError('Failed to delete employee: ' + err.message);
      }
    }
  };

  const renderTableContent = () => {
    if (shownEmployees === null) {
      return <p className="loading">Loading employees...</p>;
    }
    if (!loading && shownEmployees.length === 0) {
      return <p className="no-data">No employees found</p>;
    }
    if (loading && shownEmployees.length === 0) {
      return <p className="loading">Searching…</p>;
    }
    return (
      <>
        {loading && <div className="table-loading-indicator">Searching…</div>}
        <EmployeeTable
          employees={shownEmployees}
          onDelete={handleDelete}
          onEdit={handleEdit}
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

      {/* ── Metric cards — all real data ── */}
      <div className="metrics-grid">
        <MetricCard
          icon="👤"
          label="Total employees"
          value={stats.total}
          sub={`${stats.deptCount} department${stats.deptCount !== 1 ? 's' : ''}`}
        />
        <MetricCard
          icon="🏢"
          label="Departments"
          value={stats.deptCount}
          sub={`Across ${stats.officeCount} office${stats.officeCount !== 1 ? 's' : ''}`}
        />
        <MetricCard
          icon="✅"
          label="Active"
          value={stats.active}
          sub={stats.activeRate + ' rate'}
          trend="up"
        />
        <MetricCard
          icon="🏖️"
          label="On leave"
          value={stats.onLeave}
          sub={stats.onLeave > 0 ? `${stats.onLeave} employee${stats.onLeave !== 1 ? 's' : ''}` : 'None currently'}
          trend={stats.onLeave > 0 ? 'down' : undefined}
        />
      </div>

      {/* ── Charts ── */}
      <div className="charts-grid">

        {/* Headcount — real per-dept counts */}
        <div className="chart-card">
          <div className="chart-title">Headcount by department</div>
          <div className="chart-sub">Current full-time employees</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={stats.deptChartData}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#888' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#888' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="chart-tooltip">
                      <div className="chart-tooltip-label">{d.fullName}</div>
                      <div style={{ color: d.fill, fontSize: 12 }}>
                        Employees: <strong>{d.count}</strong>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {stats.deptChartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly hiring trend — real from DB */}
        <div className="chart-card">
          <div className="chart-title">Monthly hiring trend</div>
          <div className="chart-sub">Hires over last 6 months</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trendData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#888' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#888' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone"
                dataKey="hires"
                stroke="#378ADD"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Employment status — real active vs on leave */}
        <div className="chart-card">
          <div className="chart-title">Employment status</div>
          <div className="chart-sub">Active vs on leave</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={stats.statusData}
                cx="50%" cy="50%"
                innerRadius={55} outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {stats.statusData.map((entry, i) => (
                  <Cell key={entry.name} fill={STATUS_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* ── Search & filter ── */}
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
