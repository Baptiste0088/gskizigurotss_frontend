import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import './Dashboard.css';

const ROLE_CONFIG = {
  bursar: {
    title: 'Bursar Dashboard',
    description: 'Manage fees, invoices, payments and financial records.',
    cards: [
      ['Fees collection', 'Track today’s payments'],
      ['Invoices', 'Generate and review invoices'],
      ['Student balances', 'Monitor outstanding balances'],
    ],
  },
  dos: {
    title: 'DOS Dashboard',
    description: 'Oversee academic records, student performance and departments.',
    cards: [
      ['Academic reports', 'Review term performance'],
      ['Students', 'Manage academic records'],
      ['Teachers', 'View teaching allocations'],
    ],
  },
  dod: {
    title: 'DOD Dashboard',
    description: 'Coordinate discipline, attendance and student welfare.',
    cards: [
      ['Attendance', 'Review daily attendance'],
      ['Discipline', 'Manage conduct records'],
      ['Student welfare', 'Track welfare activities'],
    ],
  },
  student: {
    title: 'Student Dashboard',
    description: 'Access your learning information, attendance and announcements.',
    cards: [
      ['My courses', 'View subjects and schedules'],
      ['Grades', 'Check academic results'],
      ['Attendance', 'Review attendance history'],
    ],
  },
  parent: {
    title: 'Parent Dashboard',
    description: 'Follow your child’s academic progress and school activities.',
    cards: [
      ['My children', 'View linked student profiles'],
      ['Academic progress', 'Review reports and grades'],
      ['Payments', 'Check fees and transactions'],
    ],
  },
  teacher: {
    title: 'Teacher Dashboard',
    description: 'Manage classes, lessons, attendance and assessments.',
    cards: [
      ['My classes', 'View assigned classes'],
      ['Attendance', 'Record student attendance'],
      ['Assessments', 'Create and review assessments'],
    ],
  },
  admin: {
    title: 'Administrator Dashboard',
    description: 'Manage users, roles, school settings and system operations.',
    cards: [
      ['Users', 'Manage school accounts'],
      ['Approvals', 'Review pending registrations'],
      ['Reports', 'View system reports'],
    ],
  },
};

const USERS_API_URL = 'http://localhost:5000/api/users';

export function Dashboard() {
  const { role } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState('');
  const [usersNotice, setUsersNotice] = useState('');
  const [statusSelections, setStatusSelections] = useState({});
  const normalizedRole = String(role || '').toLowerCase();
  const config = ROLE_CONFIG[normalizedRole];

  useEffect(() => {
    if (normalizedRole !== 'admin') return;

    const controller = new AbortController();
    const loadUsers = async () => {
      setUsersLoading(true);
      setUsersError('');

      try {
        const token =
          localStorage.getItem('authToken') ||
          sessionStorage.getItem('authToken');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const response = await fetch(USERS_API_URL, {
          headers,
          signal: controller.signal,
        });
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.message || data.error || 'Unable to load users.');
        }

        setUsers(Array.isArray(data.users) ? data.users : []);
      } catch (error) {
        if (error.name === 'AbortError') return;
        setUsersError(
          error.message === 'Failed to fetch'
            ? 'Cannot reach the users API. Confirm the backend is running at http://localhost:5000.'
            : error.message,
        );
      } finally {
        if (!controller.signal.aborted) setUsersLoading(false);
      }
    };

    loadUsers();
    return () => controller.abort();
  }, [normalizedRole]);

  const updateUserStatus = async (userId, status) => {
    setUpdatingUserId(userId);
    setUsersError('');
    setUsersNotice('');

    try {
      const token =
        localStorage.getItem('authToken') ||
        sessionStorage.getItem('authToken');
      const response = await fetch(`http://localhost:5000/api/users/${encodeURIComponent(userId)}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Unable to approve this user.');
      }

      setUsers((currentUsers) =>
        currentUsers.map((userRecord) =>
          userRecord.id === userId
            ? { ...userRecord, status: data.user?.status || status }
            : userRecord,
        ),
      );
      setUsersNotice(data.message || `User status changed to ${status}.`);
    } catch (error) {
      setUsersError(
        error.message === 'Failed to fetch'
          ? 'Cannot reach the users API. Confirm the backend is running at http://localhost:5000.'
          : error.message,
      );
    } finally {
      setUpdatingUserId('');
    }
  };

  let user = location.state?.user;
  if (!user) {
    try {
      user = JSON.parse(
        localStorage.getItem('authenticatedUser') ||
        sessionStorage.getItem('authenticatedUser') ||
        '{}',
      );
    } catch {
      user = {};
    }
  }

  if (!config) {
    return (
      <main className="dashboard-page">
        <section className="dashboard-shell">
          <h1>Dashboard unavailable</h1>
          <button type="button" onClick={() => navigate('/login')}>Return to login</button>
        </section>
      </main>
    );
  }

  const displayName = user.full_name || user.fullName || user.username || 'School account';
  const roleLabel = location.state?.role || normalizedRole;

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
    localStorage.removeItem('authenticatedUser');
    sessionStorage.removeItem('authenticatedUser');
    navigate('/login', { replace: true });
  };

  return (
    <main className="dashboard-page">
      <section className="dashboard-shell">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-role">{roleLabel}</p>
            <h1>{config.title}</h1>
            <p>{config.description}</p>
          </div>
          <button type="button" className="dashboard-logout" onClick={handleLogout}>
            Sign out
          </button>
        </header>

        <div className="dashboard-welcome">
          <span>Welcome,</span>
          <strong>{displayName}</strong>
        </div>

        <div className="dashboard-grid">
          {config.cards.map(([title, description]) => (
            <article className="dashboard-card" key={title}>
              <h2>{title}</h2>
              <p>{description}</p>
              <button type="button">Open</button>
            </article>
          ))}
        </div>

        {normalizedRole === 'admin' && (
          <section className="users-panel" aria-labelledby="users-title">
            <div className="users-panel-header">
              <div>
                <p className="users-kicker">System users</p>
                <h2 id="users-title">All registered users</h2>
              </div>
              <strong className="users-count">
                {usersLoading ? 'Loading...' : `${users.length} user${users.length === 1 ? '' : 's'}`}
              </strong>
            </div>

            {usersError && <div className="users-error" role="alert">{usersError}</div>}
            {usersNotice && !usersError && (
              <div className="users-success" role="status">{usersNotice}</div>
            )}

            {!usersLoading && !usersError && users.length === 0 && (
              <p className="users-empty">No registered users found.</p>
            )}

            {!usersLoading && users.length > 0 && (
              <div className="users-table-wrap">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Full name</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((userRecord) => (
                      <tr key={userRecord.id}>
                        <td data-label="ID">{userRecord.id}</td>
                        <td data-label="Full name">{userRecord.full_name || '-'}</td>
                        <td data-label="Phone">{userRecord.phone_number || '-'}</td>
                        <td data-label="Email">{userRecord.email || '-'}</td>
                        <td data-label="Role">
                          <span className="user-role">{userRecord.role || '-'}</span>
                        </td>
                        <td data-label="Status">
                          <span className={`user-status ${String(userRecord.status || '').toLowerCase()}`}>
                            {userRecord.status || '-'}
                          </span>
                        </td>
                        <td data-label="Action">
                          <div className="status-action">
                            <select
                              value={statusSelections[userRecord.id] || userRecord.status || 'Pending'}
                              onChange={(event) =>
                                setStatusSelections((current) => ({
                                  ...current,
                                  [userRecord.id]: event.target.value,
                                }))
                              }
                              aria-label={`Status for ${userRecord.full_name || userRecord.id}`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Approved">Approved</option>
                              <option value="Rejected">Rejected</option>
                              <option value="Active">Active</option>
                            </select>
                            <button
                              type="button"
                              className="approve-user"
                              onClick={() =>
                                updateUserStatus(
                                  userRecord.id,
                                  statusSelections[userRecord.id] || userRecord.status || 'Pending',
                                )
                              }
                              disabled={updatingUserId === userRecord.id}
                            >
                              {updatingUserId === userRecord.id ? 'Saving...' : 'Update'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </section>
    </main>
  );
}
