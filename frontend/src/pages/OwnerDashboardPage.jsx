import { useCallback, useEffect, useState } from 'react';
import { fetchOwnerDashboard, fetchOwnerStoreRatings } from '../api/ownerApi';
import { getApiErrorMessage } from '../utils/validation';

const RATINGS_PAGE_LIMIT = 10;

function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString();
}

function OwnerDashboardPage() {
  const [stores, setStores] = useState([]);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');

  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [ratingsPage, setRatingsPage] = useState(1);
  const [ratings, setRatings] = useState([]);
  const [selectedStoreInfo, setSelectedStoreInfo] = useState(null);
  const [ratingsPagination, setRatingsPagination] = useState({
    page: 1,
    limit: RATINGS_PAGE_LIMIT,
    total: 0,
    totalPages: 0,
  });
  const [ratingsLoading, setRatingsLoading] = useState(false);
  const [ratingsError, setRatingsError] = useState('');

  const loadDashboard = useCallback(async () => {
    setDashboardLoading(true);
    setDashboardError('');
    try {
      const data = await fetchOwnerDashboard();
      const assignedStores = data.stores || [];
      setStores(assignedStores);

      setSelectedStoreId((prevId) => {
        if (assignedStores.length === 0) return null;
        if (prevId && assignedStores.some((s) => s.id === prevId)) return prevId;
        return assignedStores[0].id;
      });
    } catch (err) {
      setDashboardError(getApiErrorMessage(err, 'Failed to load owner dashboard'));
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const loadRatings = useCallback(async () => {
    if (!selectedStoreId) {
      setRatings([]);
      setSelectedStoreInfo(null);
      setRatingsPagination({ page: 1, limit: RATINGS_PAGE_LIMIT, total: 0, totalPages: 0 });
      return;
    }

    setRatingsLoading(true);
    setRatingsError('');
    try {
      const data = await fetchOwnerStoreRatings(selectedStoreId, {
        page: ratingsPage,
        limit: RATINGS_PAGE_LIMIT,
      });
      setSelectedStoreInfo(data.store || null);
      setRatings(data.ratings || []);
      setRatingsPagination(
        data.pagination || { page: 1, limit: RATINGS_PAGE_LIMIT, total: 0, totalPages: 0 }
      );
    } catch (err) {
      setRatingsError(getApiErrorMessage(err, 'Failed to load store ratings'));
    } finally {
      setRatingsLoading(false);
    }
  }, [selectedStoreId, ratingsPage]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    loadRatings();
  }, [loadRatings]);

  function handleSelectStore(storeId) {
    if (storeId === selectedStoreId) return;
    setSelectedStoreId(storeId);
    setRatingsPage(1);
  }

  function handleRefresh() {
    loadDashboard();
    if (selectedStoreId) {
      loadRatings();
    }
  }

  const activeStore = stores.find((s) => s.id === selectedStoreId) || selectedStoreInfo;

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>Store Owner Dashboard</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            View your assigned stores, average ratings, and customer feedback
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleRefresh}
          disabled={dashboardLoading || ratingsLoading}
        >
          {dashboardLoading || ratingsLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {dashboardError && (
        <div className="alert alert-error" role="alert">
          {dashboardError}
        </div>
      )}

      <section className="section-card" aria-labelledby="owner-stores-heading">
        <div className="section-header">
          <h2 id="owner-stores-heading">Assigned Stores</h2>
        </div>

        {dashboardLoading ? (
          <div className="card">
            <p className="muted" style={{ marginBottom: 0 }}>
              Loading your stores...
            </p>
          </div>
        ) : stores.length === 0 ? (
          <div className="card">
            <p className="muted" style={{ marginBottom: 0 }}>
              No stores are assigned to your account yet.
            </p>
          </div>
        ) : (
          <div className="stores-grid">
            {stores.map((store) => {
              const isSelected = store.id === selectedStoreId;
              return (
                <article
                  key={store.id}
                  className={`card store-card${isSelected ? ' store-card-active' : ''}`}
                >
                  <div>
                    <h3 className="store-card-title">{store.name}</h3>
                  </div>

                  <div className="store-ratings-meta">
                    <div>
                      <div className="store-meta-label">Average Rating</div>
                      <div className="store-meta-value">
                        {store.averageRating !== null
                          ? `${store.averageRating.toFixed(2)} / 5`
                          : 'No ratings yet'}
                      </div>
                    </div>
                    <div>
                      <div className="store-meta-label">Total Ratings</div>
                      <div className="store-meta-value">{store.totalRatings}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={`btn btn-sm btn-full ${
                      isSelected ? 'btn-primary' : 'btn-secondary'
                    }`}
                    onClick={() => handleSelectStore(store.id)}
                  >
                    {isSelected ? 'Viewing Ratings' : 'View Ratings'}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {selectedStoreId && (
        <section className="card section-card" aria-labelledby="owner-ratings-heading">
          <div className="section-header">
            <div>
              <h2 id="owner-ratings-heading">
                Customer Ratings for {activeStore ? activeStore.name : 'Selected Store'}
              </h2>
              <p className="muted" style={{ marginBottom: 0 }}>
                {activeStore && activeStore.averageRating !== null
                  ? `Average rating: ${activeStore.averageRating.toFixed(2)} / 5 (${activeStore.totalRatings} total)`
                  : 'No ratings submitted for this store yet'}
              </p>
            </div>
          </div>

          {ratingsError && (
            <div className="alert alert-error" role="alert">
              {ratingsError}
            </div>
          )}

          {ratingsLoading ? (
            <p className="muted" style={{ marginBottom: 0 }}>
              Loading customer ratings...
            </p>
          ) : ratings.length === 0 ? (
            <p className="muted" style={{ marginBottom: 0 }}>
              No ratings have been submitted for this store yet.
            </p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Customer Email</th>
                    <th>Rating</th>
                    <th>Submitted Date</th>
                    <th>Updated Date</th>
                  </tr>
                </thead>
                <tbody>
                  {ratings.map((item) => (
                    <tr key={`${item.userId}-${item.created_at}`}>
                      <td>{item.name}</td>
                      <td>{item.email}</td>
                      <td>
                        <span className="rating-pill">{item.rating} / 5</span>
                      </td>
                      <td>{formatDateTime(item.created_at)}</td>
                      <td>{formatDateTime(item.updated_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="pagination-bar">
            <span className="muted">
              Page {ratingsPagination.page} of {Math.max(ratingsPagination.totalPages, 1)} (
              {ratingsPagination.total} total)
            </span>
            <div className="pagination-controls">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={ratingsLoading || ratingsPage <= 1}
                onClick={() => setRatingsPage((p) => p - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={ratingsLoading || ratingsPage >= ratingsPagination.totalPages}
                onClick={() => setRatingsPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

export default OwnerDashboardPage;
