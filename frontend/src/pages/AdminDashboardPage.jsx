import { useCallback, useEffect, useState } from 'react';
import { fetchAdminDashboard } from '../api/adminApi';
import AdminStoresSection from '../components/admin/AdminStoresSection';
import AdminUsersSection from '../components/admin/AdminUsersSection';
import { getApiErrorMessage } from '../utils/validation';

function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminDashboard();
      setStats(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard summary'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const isEmpty =
    stats &&
    stats.totalUsers === 0 &&
    stats.totalStores === 0 &&
    stats.totalRatings === 0;

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            Platform overview, user accounts, and store directory
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={loadDashboard}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh Overview'}
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading && !stats ? (
        <section className="card section-card">
          <p className="muted" style={{ marginBottom: 0 }}>
            Loading platform summary...
          </p>
        </section>
      ) : stats ? (
        <>
          <section className="stats-grid" aria-label="Platform statistics">
            <div className="stat-card">
              <div className="stat-label">Total Registered Users</div>
              <div className="stat-value">{stats.totalUsers}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Registered Stores</div>
              <div className="stat-value">{stats.totalStores}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Submitted Ratings</div>
              <div className="stat-value">{stats.totalRatings}</div>
            </div>
          </section>
          {isEmpty && (
            <div className="alert" style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
              No users, stores, or ratings have been recorded yet.
            </div>
          )}
        </>
      ) : null}

      <AdminUsersSection onDataChanged={loadDashboard} />
      <AdminStoresSection onDataChanged={loadDashboard} />
    </main>
  );
}

export default AdminDashboardPage;
