import { useCallback, useEffect, useRef, useState } from 'react';
import { Inbox, RefreshCw, WifiOff } from 'lucide-react';
import { createReport, deleteReport, fetchReports } from './api.js';
import Header from './components/Header.jsx';
import ReportForm from './components/ReportForm.jsx';
import BoardToolbar from './components/BoardToolbar.jsx';
import ReportCard from './components/ReportCard.jsx';
import ReportTable from './components/ReportTable.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import ToastStack from './components/ToastStack.jsx';

export default function App() {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({ total: 0, lost: 0, found: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('cards');
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [dbLive, setDbLive] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState([]);

  const formSectionRef = useRef(null);
  const toastTimerMap = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = toastTimerMap.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimerMap.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (type, message) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, 4500);
      toastTimerMap.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    return () => {
      for (const timer of toastTimerMap.current.values()) {
        clearTimeout(timer);
      }
      toastTimerMap.current.clear();
    };
  }, []);

  // Debounce search box so API stays snappy while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const data = await fetchReports({
        search: debouncedSearch,
        type: filterType,
        sort: sortBy,
      });
      setReports(Array.isArray(data?.reports) ? data.reports : []);
      if (data?.stats) {
        setStats(data.stats);
      }
      setDbLive(true);
    } catch (error) {
      setDbLive(false);
      setFetchError(error.message || 'Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filterType, sortBy]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleCreateReport = async (payload) => {
    try {
      const data = await createReport(payload);
      pushToast('success', data.message || 'Report added to the campus board.');

      const clearingSearch =
        Boolean(debouncedSearch) &&
        !payload.itemName.toLowerCase().includes(debouncedSearch.toLowerCase());
      const resettingType = filterType !== 'All' && filterType !== payload.reportType;

      if (clearingSearch) {
        setSearchQuery('');
        setDebouncedSearch('');
      }
      if (resettingType) {
        setFilterType('All');
      }
      if (!clearingSearch && !resettingType) {
        await loadReports();
      }
    } catch (error) {
      pushToast('error', error.message || 'Could not submit your report.');
      throw error;
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const data = await deleteReport(pendingDelete._id);
      pushToast('success', data.message || 'Report removed.');
      setPendingDelete(null);
      await loadReports();
    } catch (error) {
      pushToast('error', error.message || 'Could not delete the report.');
    } finally {
      setDeleting(false);
    }
  };

  const scrollToReportForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const firstInput = formSectionRef.current?.querySelector('#itemName');
    setTimeout(() => firstInput?.focus({ preventScroll: true }), 420);
  };

  const hasFilters = Boolean(searchQuery.trim()) || filterType !== 'All';

  return (
    <div className="portal-shell">
      <Header stats={stats} onOpenReport={scrollToReportForm} dbLive={dbLive} />

      <main className="portal-main">
        <aside className="workbench-aside" ref={formSectionRef}>
          <ReportForm onSubmit={handleCreateReport} />
        </aside>

        <section className="board-section" aria-label="Campus lost and found reports">
          <BoardToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filterType={filterType}
            onFilterChange={setFilterType}
            sortBy={sortBy}
            onSortChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            resultCount={reports.length}
            stats={stats}
          />

          {fetchError ? (
            <div className="state-panel state-panel--error" role="alert">
              <WifiOff size={28} strokeWidth={1.8} />
              <h3>Could not reach the campus server</h3>
              <p>{fetchError}</p>
              <button type="button" className="btn-retry" onClick={loadReports}>
                <RefreshCw size={15} />
                Retry Connection
              </button>
            </div>
          ) : loading ? (
            <div className="skeleton-grid" aria-busy="true" aria-label="Loading reports">
              {[0, 1, 2, 3].map((slot) => (
                <div key={slot} className="skeleton-card" />
              ))}
            </div>
          ) : reports.length === 0 ? (
            <div className="state-panel view-morph-stage">
              <div className="empty-icon-wrap" aria-hidden="true">
                <div className="empty-morph-orb" />
                <div className="empty-icon">
                  <Inbox size={30} strokeWidth={1.7} />
                </div>
              </div>
              <h3>{hasFilters ? 'No matching items found' : 'The campus board is clear'}</h3>
              <p>
                {hasFilters
                  ? 'Try a shorter item name or switch back to "All" reports.'
                  : 'Use the filing desk to post the first lost or found notice on campus.'}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  className="btn-retry"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterType('All');
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : viewMode === 'cards' ? (
            <div key="cards-view" className="cards-grid view-morph-stage">
              {reports.map((report, index) => (
                <ReportCard
                  key={report._id}
                  report={report}
                  index={index}
                  onRequestDelete={setPendingDelete}
                />
              ))}
            </div>
          ) : (
            <div key="table-view" className="view-morph-stage">
              <ReportTable reports={reports} onRequestDelete={setPendingDelete} />
            </div>
          )}
        </section>
      </main>

      <footer className="portal-footer">
        <p>
          <strong>QuadFind</strong> • Student Campus Lost &amp; Found Board • Powered by React,
          Express &amp; MongoDB
        </p>
        <p className="footer-note">Please remove listings once items are safely returned.</p>
      </footer>

      <ConfirmModal
        report={pendingDelete}
        busy={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
