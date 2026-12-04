import { useCallback, useEffect, useState } from 'react';
import { fetchUserStores, submitStoreRating } from '../api/userApi';
import { getApiErrorMessage } from '../utils/validation';

const INITIAL_FILTERS = {
  search: '',
  name: '',
  address: '',
};

const RATING_OPTIONS = [1, 2, 3, 4, 5];

function UserDashboardPage() {
  const [stores, setStores] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filterInputs, setFilterInputs] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
  const [sort, setSort] = useState({ sortBy: 'name', sortOrder: 'ASC' });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selectedRatings, setSelectedRatings] = useState({});
  const [submittingStoreId, setSubmittingStoreId] = useState(null);
  const [ratingFeedback, setRatingFeedback] = useState({});

  const loadStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchUserStores({
        ...appliedFilters,
        sortBy: sort.sortBy,
        sortOrder: sort.sortOrder,
        page,
        limit,
      });
      const fetchedStores = data.stores || [];
      setStores(fetchedStores);
      setPagination(data.pagination || { page: 1, limit, total: 0, totalPages: 0 });

      setSelectedRatings((prev) => {
        const next = { ...prev };
        for (const store of fetchedStores) {
          next[store.id] = store.userRating ?? null;
        }
        return next;
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load stores'));
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, sort, page, limit]);

  useEffect(() => {
    loadStores();
  }, [loadStores]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setAppliedFilters({ ...filterInputs });
  }

  function handleResetFilters() {
    setFilterInputs(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
    setSort({ sortBy: 'name', sortOrder: 'ASC' });
    setLimit(10);
    setPage(1);
  }

  function handleSortChange(field, value) {
    setPage(1);
    setSort((prev) => ({ ...prev, [field]: value }));
  }

  function handleLimitChange(e) {
    setPage(1);
    setLimit(Number(e.target.value));
  }

  function handleSelectRating(storeId, ratingValue) {
    setSelectedRatings((prev) => ({ ...prev, [storeId]: ratingValue }));
    setRatingFeedback((prev) => {
      if (!prev[storeId]) return prev;
      const next = { ...prev };
      delete next[storeId];
      return next;
    });
  }

  async function handleRatingSubmit(store) {
    const ratingValue = selectedRatings[store.id];
    if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) {
      setRatingFeedback((prev) => ({
        ...prev,
        [store.id]: {
          type: 'error',
          text: 'Please select a rating between 1 and 5.',
        },
      }));
      return;
    }

    setSubmittingStoreId(store.id);
    setRatingFeedback((prev) => {
      const next = { ...prev };
      delete next[store.id];
      return next;
    });

    try {
      const data = await submitStoreRating(store.id, ratingValue);
      await loadStores();
      setRatingFeedback((prev) => ({
        ...prev,
        [store.id]: {
          type: 'success',
          text: data.message || 'Rating saved successfully.',
        },
      }));
    } catch (err) {
      setRatingFeedback((prev) => ({
        ...prev,
        [store.id]: {
          type: 'error',
          text: getApiErrorMessage(err, 'Unable to save rating.'),
        },
      }));
    } finally {
      setSubmittingStoreId(null);
    }
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>Browse Stores</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            Search registered stores and submit or update your 1–5 rating
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={loadStores}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <section className="card section-card" aria-label="Search and sort stores">
        <form className="filter-bar" onSubmit={handleSearchSubmit}>
          <div className="form-group">
            <label htmlFor="store-search">Search (Name or Address)</label>
            <input
              id="store-search"
              type="text"
              value={filterInputs.search}
              onChange={(e) => setFilterInputs((p) => ({ ...p, search: e.target.value }))}
              placeholder="Search name or address"
            />
          </div>

          <div className="form-group">
            <label htmlFor="store-filter-name">Store Name</label>
            <input
              id="store-filter-name"
              type="text"
              value={filterInputs.name}
              onChange={(e) => setFilterInputs((p) => ({ ...p, name: e.target.value }))}
              placeholder="Exact/partial name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="store-filter-address">Address</label>
            <input
              id="store-filter-address"
              type="text"
              value={filterInputs.address}
              onChange={(e) => setFilterInputs((p) => ({ ...p, address: e.target.value }))}
              placeholder="Exact/partial address"
            />
          </div>

          <div className="form-group">
            <label htmlFor="store-sort-by">Sort By</label>
            <select
              id="store-sort-by"
              value={sort.sortBy}
              onChange={(e) => handleSortChange('sortBy', e.target.value)}
            >
              <option value="name">Store Name</option>
              <option value="address">Address</option>
              <option value="averageRating">Average Rating</option>
              <option value="userRating">Your Rating</option>
              <option value="created_at">Created Date</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="store-sort-order">Order</label>
            <select
              id="store-sort-order"
              value={sort.sortOrder}
              onChange={(e) => handleSortChange('sortOrder', e.target.value)}
            >
              <option value="ASC">Ascending</option>
              <option value="DESC">Descending</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="store-limit">Per Page</label>
            <select id="store-limit" value={limit} onChange={handleLimitChange}>
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
          </div>

          <div className="filter-actions">
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
              Reset
            </button>
          </div>
        </form>
      </section>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <section className="card">
          <p className="muted" style={{ marginBottom: 0 }}>
            Loading stores...
          </p>
        </section>
      ) : stores.length === 0 ? (
        <section className="card">
          <p className="muted" style={{ marginBottom: 0 }}>
            No stores found matching your search criteria.
          </p>
        </section>
      ) : (
        <section className="stores-grid" aria-label="Store list">
          {stores.map((store) => {
            const currentChoice = selectedRatings[store.id] ?? null;
            const feedback = ratingFeedback[store.id];
            const isSaving = submittingStoreId === store.id;
            const hasExistingRating = store.userRating !== null;

            return (
              <article key={store.id} className="card store-card">
                <div>
                  <h2 className="store-card-title">{store.name}</h2>
                  <p className="store-address">{store.address}</p>
                </div>

                <div className="store-ratings-meta">
                  <div>
                    <div className="store-meta-label">Overall Rating</div>
                    <div className="store-meta-value">
                      {store.averageRating !== null
                        ? `${store.averageRating.toFixed(2)} / 5 (${store.totalRatings})`
                        : 'No ratings yet'}
                    </div>
                  </div>
                  <div>
                    <div className="store-meta-label">Your Rating</div>
                    <div className="store-meta-value">
                      {hasExistingRating ? `${store.userRating} / 5` : 'Not rated yet'}
                    </div>
                  </div>
                </div>

                <div className="rating-control">
                  <div className="store-meta-label" style={{ marginBottom: '0.45rem' }}>
                    {hasExistingRating ? 'Update Your Rating (1–5)' : 'Rate This Store (1–5)'}
                  </div>
                  <div className="rating-picker" role="group" aria-label={`Rating for ${store.name}`}>
                    {RATING_OPTIONS.map((value) => (
                      <button
                        key={value}
                        type="button"
                        disabled={isSaving}
                        className={`rating-btn${currentChoice === value ? ' selected' : ''}`}
                        onClick={() => handleSelectRating(store.id, value)}
                        aria-pressed={currentChoice === value}
                      >
                        {value} ★
                      </button>
                    ))}
                  </div>

                  {feedback && (
                    <div
                      className={`alert ${
                        feedback.type === 'success' ? 'alert-success' : 'alert-error'
                      }`}
                      style={{ marginBottom: '0.75rem', padding: '0.5rem 0.75rem' }}
                      role={feedback.type === 'success' ? 'status' : 'alert'}
                    >
                      {feedback.text}
                    </div>
                  )}

                  <button
                    type="button"
                    className="btn btn-primary btn-sm btn-full"
                    disabled={isSaving || currentChoice === null}
                    onClick={() => handleRatingSubmit(store)}
                  >
                    {isSaving
                      ? 'Saving...'
                      : hasExistingRating
                        ? 'Update Rating'
                        : 'Submit Rating'}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <div className="card pagination-bar" style={{ marginTop: '1.25rem' }}>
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
    </main>
  );
}

export default UserDashboardPage;
