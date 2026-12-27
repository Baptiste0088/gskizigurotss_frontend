import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import './BursarDashboard.css';

const CLASSES_API_URL = 'http://localhost:5000/api/classes';

export function BursarClasses() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [className, setClassName] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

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
    if (!className.trim()) return;

    setSaving(true);
    setError('');
    try {
      const response = await fetch(CLASSES_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ class_name: className.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Failed to create class');

      const createdClass = data.class || data;
      setClasses((current) => [createdClass, ...current]);
      setClassName('');
      await Swal.fire({
        icon: 'success',
        title: 'Class created successfully',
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
          <h2>Add class</h2>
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
          <div className="bursar-modal-actions">
            <button type="submit" className="bursar-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Add class'}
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
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((item) => (
                <tr key={item.id}>
                  <td data-label="Class ID"><strong>{item.id}</strong></td>
                  <td data-label="Class name">{item.class_name || item.name || '-'}</td>
                  <td data-label="Action">
                    <button
                      type="button"
                      className="table-action"
                      onClick={() => navigate(
                        `/dashboard/bursar/students?class_id=${encodeURIComponent(item.id)}`,
                      )}
                    >
                      View students
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <p className="bursar-empty">Loading classes...</p>}
          {!loading && classes.length === 0 && <p className="bursar-empty">No classes found.</p>}
        </div>
      </section>
    </section>
  );
}
