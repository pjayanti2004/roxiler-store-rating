import { useCallback, useEffect, useState } from 'react';
import { createAdminStore, fetchAdminStores } from '../../api/adminApi';
import {
  getApiErrorMessage,
  validateAddress,
  validateEmail,
  validatePositiveInt,
  validateStoreName,
} from '../../utils/validation';
import Modal from '../Modal';

const INITIAL_FILTERS = { name: '', email: '', address: '' };
const INITIAL_CREATE_FORM = {
  name: '',
  email: '',
  address: '',
  owner_id: '',
};

function AdminStoresSection({ onDataChanged }) {
  const [stores, setStores] = useState([]);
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

  const loadStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminStores({
        ...appliedFilters,
        sortBy: sort.sortBy,
        sortOrder: sort.sortOrder,
        page,
        limit: 10,
      });
      setStores(data.stores || []);
      setPagination(data.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load stores'));
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, sort, page]);

  useEffect(() => {
    loadStores();
  }, [loadStores]);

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
        sortOrder: column === 'averageRating' || column === 'created_at' ? 'DESC' : 'ASC',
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
    const nameErr = validateStoreName(createForm.name);
    if (nameErr) errors.name = nameErr;

    const emailErr = validateEmail(createForm.email);
    if (emailErr) errors.email = emailErr;

    const addressErr = validateAddress(createForm.address);
    if (addressErr) errors.address = addressErr;

    const ownerErr = validatePositiveInt(createForm.owner_id, 'Owner ID');
    if (ownerErr) errors.owner_id = ownerErr;

    setCreateErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleCreateSubmit(e) {
    e.preventDefault();
    setCreateApiError('');
    if (!validateCreateForm()) return;

    setCreating(true);
    try {
      const data = await createAdminStore({
        name: createForm.name.trim(),
        email: createForm.email.trim(),
        address: createForm.address.trim(),
        owner_id: Number(createForm.owner_id),
      });
      setIsCreateOpen(false);
      setSuccessMessage(`Store "${data.store.name}" created successfully.`);
      setPage(1);
      await loadStores();
      if (onDataChanged) onDataChanged();
    } catch (err) {
      setCreateApiError(getApiErrorMessage(err, 'Unable to create store'));
    } finally {
      setCreating(false);
    }
  }

  return (
    <section className="card section-card" aria-labelledby="admin-stores-heading">
      <div className="section-header">
        <div>
          <h2 id="admin-stores-heading">Store Management</h2>
          <p className="muted" style={{ marginBottom: 0 }}>
            Search, sort, and register stores assigned to existing STORE_OWNER accounts
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          + Add Store
        </button>
      </div>

      {successMessage && (
        <div className="alert alert-success" role="status">
          {successMessage}
        </div>
      )}

      <form className="filter-bar" onSubmit={handleFilterSubmit}>
        <div className="form-group">
          <label htmlFor="filter-store-name">Store Name</label>
          <input
            id="filter-store-name"
            type="text"
            value={filterInputs.name}
            onChange={(e) => setFilterInputs((p) => ({ ...p, name: e.target.value }))}
            placeholder="Filter by name"
          />
        </div>
        <div className="form-group">
          <label htmlFor="filter-store-email">Store Email</label>
          <input
            id="filter-store-email"
            type="text"
            value={filterInputs.email}
            onChange={(e) => setFilterInputs((p) => ({ ...p, email: e.target.value }))}
            placeholder="Filter by email"
          />
        </div>
        <div className="form-group">
          <label htmlFor="filter-store-address">Address</label>
          <input
            id="filter-store-address"
            type="text"
            value={filterInputs.address}
            onChange={(e) => setFilterInputs((p) => ({ ...p, address: e.target.value }))}
            placeholder="Filter by address"
          />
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
        <p className="muted">Loading stores...</p>
      ) : stores.length === 0 ? (
        <p className="muted">No stores found matching the current filters.</p>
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
                <th>Owner ID</th>
                <th>
                  <button
                    type="button"
                    className="sort-btn"
                    onClick={() => handleSort('averageRating')}
                  >
                    Avg Rating{renderSortIndicator('averageRating')}
                  </button>
                </th>
                <th>Total Ratings</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((store) => (
                <tr key={store.id}>
                  <td>{store.id}</td>
                  <td>{store.name}</td>
                  <td>{store.email}</td>
                  <td>{store.address}</td>
                  <td>{store.owner_id}</td>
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
        title="Add Store"
        onClose={() => !creating && setIsCreateOpen(false)}
      >
        {createApiError && (
          <div className="alert alert-error" role="alert">
            {createApiError}
          </div>
        )}
        <form onSubmit={handleCreateSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="create-store-name">Store Name</label>
            <input
              id="create-store-name"
              name="name"
              type="text"
              value={createForm.name}
              onChange={handleCreateInputChange}
              className={createErrors.name ? 'input-error' : ''}
              placeholder="Enter store name"
            />
            {createErrors.name && <p className="field-error">{createErrors.name}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="create-store-email">Store Email</label>
            <input
              id="create-store-email"
              name="email"
              type="email"
              value={createForm.email}
              onChange={handleCreateInputChange}
              className={createErrors.email ? 'input-error' : ''}
              placeholder="store@example.com"
            />
            {createErrors.email && <p className="field-error">{createErrors.email}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="create-store-address">Address</label>
            <textarea
              id="create-store-address"
              name="address"
              rows={2}
              value={createForm.address}
              onChange={handleCreateInputChange}
              className={createErrors.address ? 'input-error' : ''}
              placeholder="Enter store address (max 400 characters)"
            />
            {createErrors.address && <p className="field-error">{createErrors.address}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="create-store-owner-id">Owner User ID</label>
            <input
              id="create-store-owner-id"
              name="owner_id"
              type="number"
              min="1"
              step="1"
              value={createForm.owner_id}
              onChange={handleCreateInputChange}
              className={createErrors.owner_id ? 'input-error' : ''}
              placeholder="Enter existing STORE_OWNER user ID"
            />
            {createErrors.owner_id ? (
              <p className="field-error">{createErrors.owner_id}</p>
            ) : (
              <p className="field-hint">
                Must match an existing user with role STORE_OWNER (see User ID in User Management).
              </p>
            )}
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
              {creating ? 'Creating...' : 'Create Store'}
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}

export default AdminStoresSection;
