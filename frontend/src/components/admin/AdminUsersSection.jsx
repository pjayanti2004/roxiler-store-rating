import { useCallback, useEffect, useState } from 'react';
import {
  createAdminUser,
  fetchAdminUserById,
  fetchAdminUsers,
} from '../../api/adminApi';
import {
  getApiErrorMessage,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
} from '../../utils/validation';
import Modal from '../Modal';

const INITIAL_FILTERS = { name: '', email: '', address: '', role: '' };
const INITIAL_CREATE_FORM = {
  name: '',
  email: '',
  address: '',
  password: '',
  role: 'USER',
};

const ROLE_BADGE_CLASS = {
  ADMIN: 'role-badge role-admin',
  STORE_OWNER: 'role-badge role-owner',
  USER: 'role-badge role-user',
};

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString();
}

function AdminUsersSection({ onDataChanged }) {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [filterInputs, setFilterInputs] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
  const [sort, setSort] = useState({ sortBy: 'created_at', sortOrder: 'DESC' });
  const [page, setPage] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(INITIAL_CREATE_FORM);
  const [createErrors, setCreateErrors] = useState({});
  const [createApiError, setCreateApiError] = useState('');
  const [creating, setCreating] = useState(false);

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminUsers({
        ...appliedFilters,
        sortBy: sort.sortBy,
        sortOrder: sort.sortOrder,
        page,
        limit: 10,
      });
      setUsers(data.users || []);
      setPagination(data.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load users'));
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, sort, page]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function handleFilterSubmit(e) {
    e.preventDefault();
    setPage(1);
    setAppliedFilters({ ...filterInputs });
  }

  function handleResetFilters() {
    setFilterInputs(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
    setSort({ sortBy: 'created_at', sortOrder: 'DESC' });
    setPage(1);
  }

  function handleSort(column) {
    setPage(1);
    setSort((prev) => {
      if (prev.sortBy === column) {
        return {
          sortBy: column,
          sortOrder: prev.sortOrder === 'ASC' ? 'DESC' : 'ASC',
        };
      }
      return {
        sortBy: column,
        sortOrder: column === 'created_at' ? 'DESC' : 'ASC',
      };
    });
  }

  function renderSortIndicator(column) {
    if (sort.sortBy !== column) return '';
    return sort.sortOrder === 'ASC' ? ' ↑' : ' ↓';
  }

  function openCreateModal() {
    setCreateForm(INITIAL_CREATE_FORM);
    setCreateErrors({});
    setCreateApiError('');
    setIsCreateOpen(true);
  }

  function handleCreateInputChange(e) {
    const { name, value } = e.target;
    setCreateForm((prev) => ({ ...prev, [name]: value }));
    if (createErrors[name]) {
      setCreateErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (createApiError) setCreateApiError('');
  }

  function validateCreateForm() {
    const errors = {};
    const nameErr = validateName(createForm.name);
    if (nameErr) errors.name = nameErr;

    const emailErr = validateEmail(createForm.email);
    if (emailErr) errors.email = emailErr;

    const addressErr = validateAddress(createForm.address);
    if (addressErr) errors.address = addressErr;

    const passwordErr = validatePassword(createForm.password, 'Password');
    if (passwordErr) errors.password = passwordErr;

    if (!['USER', 'ADMIN', 'STORE_OWNER'].includes(createForm.role)) {
      errors.role = 'Role must be USER, ADMIN, or STORE_OWNER';
    }

    setCreateErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleCreateSubmit(e) {
    e.preventDefault();
    setCreateApiError('');
    if (!validateCreateForm()) return;

    setCreating(true);
    try {
      const data = await createAdminUser({
        name: createForm.name.trim(),
        email: createForm.email.trim(),
        address: createForm.address.trim(),
        password: createForm.password,
        role: createForm.role,
      });
      setIsCreateOpen(false);
      setSuccessMessage(`Created ${data.user.role} account for ${data.user.name}.`);
      setPage(1);
      await loadUsers();
      if (onDataChanged) onDataChanged();
    } catch (err) {
      setCreateApiError(getApiErrorMessage(err, 'Unable to create user'));
    } finally {
      setCreating(false);
    }
  }

  async function handleViewDetails(userId) {
    setIsDetailsOpen(true);
    setSelectedUser(null);
    setDetailsError('');
    setDetailsLoading(true);
    try {
      const data = await fetchAdminUserById(userId);
      setSelectedUser(data.user);
    } catch (err) {
      setDetailsError(getApiErrorMessage(err, 'Failed to load user details'));
    } finally {
      setDetailsLoading(false);
    }
  }

  return (
    <section className="card section-card" aria-labelledby="admin-users-heading">
      <div className="section-header">
        <div>
          <h2 id="admin-users-heading">User Management</h2>
          <p className="muted" style={{ marginBottom: 0 }}>
            Search, sort, inspect, and create USER, ADMIN, or STORE_OWNER accounts
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          + Add User
        </button>
      </div>

      {successMessage && (
        <div className="alert alert-success" role="status">
          {successMessage}
        </div>
      )}

      <form className="filter-bar" onSubmit={handleFilterSubmit}>
        <div className="form-group">
          <label htmlFor="filter-user-name">Name</label>
          <input
            id="filter-user-name"
            type="text"
            value={filterInputs.name}
            onChange={(e) => setFilterInputs((p) => ({ ...p, name: e.target.value }))}
            placeholder="Filter by name"
          />
        </div>
        <div className="form-group">
          <label htmlFor="filter-user-email">Email</label>
          <input
            id="filter-user-email"
            type="text"
            value={filterInputs.email}
            onChange={(e) => setFilterInputs((p) => ({ ...p, email: e.target.value }))}
            placeholder="Filter by email"
          />
        </div>
        <div className="form-group">
          <label htmlFor="filter-user-address">Address</label>
          <input
            id="filter-user-address"
            type="text"
            value={filterInputs.address}
            onChange={(e) => setFilterInputs((p) => ({ ...p, address: e.target.value }))}
            placeholder="Filter by address"
          />
        </div>
        <div className="form-group">
          <label htmlFor="filter-user-role">Role</label>
          <select
            id="filter-user-role"
            value={filterInputs.role}
            onChange={(e) => setFilterInputs((p) => ({ ...p, role: e.target.value }))}
          >
            <option value="">All Roles</option>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
            <option value="STORE_OWNER">STORE_OWNER</option>
          </select>
        </div>
        <div className="filter-actions">
          <button type="submit" className="btn btn-primary">
            Filter
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
            Reset
          </button>
        </div>
      </form>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="muted">Loading users...</p>
      ) : users.length === 0 ? (
        <p className="muted">No users found matching the current filters.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>
                  <button type="button" className="sort-btn" onClick={() => handleSort('name')}>
                    Name{renderSortIndicator('name')}
                  </button>
                </th>
                <th>
                  <button type="button" className="sort-btn" onClick={() => handleSort('email')}>
                    Email{renderSortIndicator('email')}
                  </button>
                </th>
                <th>
                  <button type="button" className="sort-btn" onClick={() => handleSort('address')}>
                    Address{renderSortIndicator('address')}
                  </button>
                </th>
                <th>
                  <button type="button" className="sort-btn" onClick={() => handleSort('role')}>
                    Role{renderSortIndicator('role')}
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    className="sort-btn"
                    onClick={() => handleSort('created_at')}
                  >
                    Created{renderSortIndicator('created_at')}
                  </button>
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.address}</td>
                  <td>
                    <span className={ROLE_BADGE_CLASS[u.role] || 'role-badge'}>{u.role}</span>
                  </td>
                  <td>{formatDate(u.created_at)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleViewDetails(u.id)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="pagination-bar">
        <span className="muted">
          Page {pagination.page} of {Math.max(pagination.totalPages, 1)} ({pagination.total} total)
        </span>
        <div className="pagination-controls">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={loading || page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={loading || page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>

      <Modal
        isOpen={isCreateOpen}
        title="Create User"
        onClose={() => !creating && setIsCreateOpen(false)}
      >
        {createApiError && (
          <div className="alert alert-error" role="alert">
            {createApiError}
          </div>
        )}
        <form onSubmit={handleCreateSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="create-user-name">Full Name</label>
            <input
              id="create-user-name"
              name="name"
              type="text"
              value={createForm.name}
              onChange={handleCreateInputChange}
              className={createErrors.name ? 'input-error' : ''}
              placeholder="20 to 60 characters"
            />
            {createErrors.name && <p className="field-error">{createErrors.name}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="create-user-email">Email</label>
            <input
              id="create-user-email"
              name="email"
              type="email"
              value={createForm.email}
              onChange={handleCreateInputChange}
              className={createErrors.email ? 'input-error' : ''}
              placeholder="user@example.com"
            />
            {createErrors.email && <p className="field-error">{createErrors.email}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="create-user-address">Address</label>
            <textarea
              id="create-user-address"
              name="address"
              rows={2}
              value={createForm.address}
              onChange={handleCreateInputChange}
              className={createErrors.address ? 'input-error' : ''}
              placeholder="Max 400 characters"
            />
            {createErrors.address && <p className="field-error">{createErrors.address}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="create-user-password">Password</label>
            <input
              id="create-user-password"
              name="password"
              type="password"
              value={createForm.password}
              onChange={handleCreateInputChange}
              className={createErrors.password ? 'input-error' : ''}
              placeholder="8–16 chars, 1 uppercase, 1 special char"
            />
            {createErrors.password && <p className="field-error">{createErrors.password}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="create-user-role">Role</label>
            <select
              id="create-user-role"
              name="role"
              value={createForm.role}
              onChange={handleCreateInputChange}
              className={createErrors.role ? 'input-error' : ''}
            >
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
              <option value="STORE_OWNER">STORE_OWNER</option>
            </select>
            {createErrors.role && <p className="field-error">{createErrors.role}</p>}
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={creating}
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isDetailsOpen}
        title="User Details"
        onClose={() => setIsDetailsOpen(false)}
      >
        {detailsLoading ? (
          <p className="muted">Loading user details...</p>
        ) : detailsError ? (
          <div className="alert alert-error" role="alert">
            {detailsError}
          </div>
        ) : selectedUser ? (
          <div>
            <div className="detail-list">
              <div className="detail-row">
                <span className="detail-label">User ID</span>
                <span>{selectedUser.id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Name</span>
                <span>{selectedUser.name}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Email</span>
                <span>{selectedUser.email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Address</span>
                <span>{selectedUser.address}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Role</span>
                <span>
                  <span className={ROLE_BADGE_CLASS[selectedUser.role] || 'role-badge'}>
                    {selectedUser.role}
                  </span>
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Created</span>
                <span>{formatDate(selectedUser.created_at)}</span>
              </div>
            </div>

            {selectedUser.role === 'STORE_OWNER' && (
              <div>
                <h4 style={{ marginBottom: '0.5rem' }}>Assigned Stores</h4>
                {selectedUser.stores && selectedUser.stores.length > 0 ? (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Store Name</th>
                          <th>Address</th>
                          <th>Avg Rating</th>
                          <th>Total Ratings</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedUser.stores.map((store) => (
                          <tr key={store.id}>
                            <td>{store.id}</td>
                            <td>{store.name}</td>
                            <td>{store.address}</td>
                            <td>
                              {store.averageRating !== null
                                ? `${store.averageRating.toFixed(2)} / 5`
                                : 'No ratings'}
                            </td>
                            <td>{store.totalRatings}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="muted">No stores assigned to this Store Owner yet.</p>
                )}
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </section>
  );
}

export default AdminUsersSection;
