import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import './BursarDashboard.css';

const CLASSES_API_URL = 'http://localhost:5000/api/classes';

export function BursarClasses() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [className, setClassName] = useState('');
  const [schoolFees, setSchoolFees] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [editingClass, setEditingClass] = useState(null);
  const [deletingClassId, setDeletingClassId] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const loadClasses = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(CLASSES_API_URL, { signal: controller.signal });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || 'Failed to retrieve classes');
        setClasses(Array.isArray(data.classes) ? data.classes : []);
      } catch (loadError) {
        if (loadError.name !== 'AbortError') setError(loadError.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    loadClasses();
    return () => controller.abort();
  }, []);

  const addClass = async (event) => {
    event.preventDefault();
    if (!className.trim() || schoolFees === '') return;

    setSaving(true);
    setError('');
    try {
      const response = await fetch(
        editingClass?.id
          ? `${CLASSES_API_URL}/${encodeURIComponent(editingClass.id)}`
          : CLASSES_API_URL,
        {
          method: editingClass?.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          class_name: className.trim(),
          school_fees: Number(schoolFees),
        }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Failed to create class');

      const savedClass = data.class || data;
      setClasses((current) => editingClass?.id
        ? current.map((item) => item.id === editingClass.id ? savedClass : item)
        : [savedClass, ...current]);
      setCurrentPage(1);
      setClassName('');
      setSchoolFees('');
      setEditingClass(null);
      await Swal.fire({
        icon: 'success',
        title: editingClass?.id ? 'Class updated successfully' : 'Class created successfully',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(classes.length / rowsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * rowsPerPage;
  const visibleClasses = classes.slice(startIndex, startIndex + rowsPerPage);

  const openUpdateClass = (item) => {
    setEditingClass(item);
    setClassName(item.class_name || item.name || '');
    setSchoolFees(String(item.school_fees || 0));
  };

  const cancelUpdate = () => {
    setEditingClass(null);
    setClassName('');
    setSchoolFees('');
  };

  const deleteClass = async (item) => {
    const name = item.class_name || item.name || item.id;
    if (!window.confirm(`Delete class ${name}? This cannot be undone.`)) return;

    setDeletingClassId(item.id);
    setError('');
    try {
      const response = await fetch(
        `http://localhost:5000/api/bursar/classes/${encodeURIComponent(item.id)}`,
        { method: 'DELETE' },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Failed to delete class');

      setClasses((current) => current.filter((classItem) => classItem.id !== item.id));
      if (editingClass?.id === item.id) cancelUpdate();
      await Swal.fire({
        icon: 'success',
        title: 'Class deleted successfully',
        timer: 3000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setDeletingClassId('');
    }
  };

  return (
    <section className="bursar-content">
      <header className="bursar-page-header">
        <div>
          <p className="bursar-kicker">Academic setup</p>
          <h1>Manage classes</h1>
          <p>Create classes and open their student records.</p>
        </div>
      </header>

      {error && <div className="bursar-notice" role="alert">{error}</div>}

      <section className="bursar-panel">
        <div className="bursar-panel-toolbar">
          <h2>{editingClass ? 'Update class' : 'Add class'}</h2>
        </div>
        <form className="bursar-class-form" onSubmit={addClass}>
          <label>
            Class name
            <input
              required
              value={className}
              onChange={(event) => setClassName(event.target.value)}
              placeholder="Example: P6B"
            />
          </label>
          <label>
            Required fee (RWF)
            <input
              required
              type="number"
              min="0"
              step="1"
              value={schoolFees}
              onChange={(event) => setSchoolFees(event.target.value)}
              placeholder="Example: 50000"
            />
          </label>
          <div className="bursar-modal-actions">
            {editingClass && (
              <button type="button" className="bursar-modal-cancel" onClick={cancelUpdate}>
                Cancel
              </button>
            )}
            <button type="submit" className="bursar-primary" disabled={saving}>
              {saving ? 'Saving...' : editingClass ? 'Update class' : 'Add class'}
            </button>
          </div>
        </form>
      </section>

      <section className="bursar-panel">
        <div className="bursar-panel-toolbar">
          <h2>Class directory</h2>
        </div>
        <div className="bursar-table-wrap">
          <table className="bursar-table">
            <thead>
              <tr>
                <th>Class ID</th>
                <th>Class name</th>
                <th>Required fee</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleClasses.map((item) => (
                <tr key={item.id}>
                  <td data-label="Class ID"><strong>{item.id}</strong></td>
                  <td data-label="Class name">{item.class_name || item.name || '-'}</td>
                  <td data-label="Required fee">
                    RWF {Number(item.school_fees || 0).toLocaleString('en-US')}
                  </td>
                  <td data-label="Action">
                    <div className="bursar-table-actions">
                      <button
                        type="button"
                        className="table-action"
                        onClick={() => navigate(
                          `/dashboard/bursar/students?class_id=${encodeURIComponent(item.id)}`,
                        )}
                      >
                        View students
                      </button>
                      <button
                        type="button"
                        className="table-action bursar-update-action"
                        onClick={() => openUpdateClass(item)}
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        className="table-action bursar-delete-action"
                        onClick={() => deleteClass(item)}
                        disabled={deletingClassId === item.id}
                      >
                        {deletingClassId === item.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="bursar-empty">Loading classes...</p>}
          {!loading && classes.length === 0 && <p className="bursar-empty">No classes found.</p>}
        </div>
        {!loading && classes.length > 0 && (
          <div className="bursar-pagination">
            <span>
              Showing {startIndex + 1}-{Math.min(startIndex + rowsPerPage, classes.length)} of {classes.length}
            </span>
            <div className="bursar-pagination-controls">
              <label>
                Rows:
                <select
                  value={rowsPerPage}
                  onChange={(event) => {
                    setRowsPerPage(Number(event.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                </select>
              </label>
              <button
                type="button"
                disabled={safeCurrentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              >
                Previous
              </button>
              <strong>{safeCurrentPage} / {totalPages}</strong>
              <button
                type="button"
                disabled={safeCurrentPage === totalPages}
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </section>
  );
}
