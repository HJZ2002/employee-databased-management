import React, { useState, useEffect, useRef } from 'react';
import '../styles/SearchBar.css';

function SearchBar({ search, setSearch, selectedDept, setSelectedDept, departments, loading }) {
  const [local, setLocal] = useState(search || '');
  const debounceRef = useRef(null);

  useEffect(() => {
    setLocal(search || '');
  }, [search]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearch(local);
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [local, setSearch]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      setSearch(local);
    }
  };

  const handleClear = () => {
    setLocal('');
    setSearch('');
  };

  return (
    <div className="search-bar">
      <div className="search-input-wrap">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onKeyDown={handleKeyDown}
          className="search-input"
          aria-label="Search employees"
        />
        {local && (
          <button
            className="btn-clear"
            onClick={handleClear}
            aria-label="Clear search"
            title="Clear"
          >
            ×
          </button>
        )}
        {loading && <div className="search-loading" aria-hidden="true" />}
      </div>
      
      <select
        value={selectedDept}
        onChange={(e) => setSelectedDept(e.target.value)}
        className="dept-filter"
      >
        <option value="">All Departments</option>
        {departments.map((dept) => (
          <option key={dept.id} value={dept.id}>
            {dept.name}
          </option>
        ))}
      </select>

      <button 
        className="btn-reset"
        onClick={() => {
          setLocal('');
          setSearch('');
          setSelectedDept('');
        }}
      >
        Reset
      </button>
    </div>
  );
}

export default SearchBar;
