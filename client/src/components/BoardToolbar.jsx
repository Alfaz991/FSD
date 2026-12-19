import { useLayoutEffect, useRef, useState } from 'react';
import { LayoutGrid, List, Search, X } from 'lucide-react';

const FILTER_TABS = ['All', 'Lost', 'Found'];

export default function BoardToolbar({
  searchQuery,
  onSearchChange,
  filterType,
  onFilterChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  resultCount,
  stats,
}) {
  const filterGroupRef = useRef(null);
  const tabRefs = useRef({});
  const [sliderStyle, setSliderStyle] = useState({ width: 0, x: 0, ready: false });

  useLayoutEffect(() => {
    const updateSlider = () => {
      const container = filterGroupRef.current;
      const activeEl = tabRefs.current[filterType];
      if (!container || !activeEl) return;
      const containerRect = container.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      setSliderStyle({
        width: activeRect.width,
        x: activeRect.left - containerRect.left,
        ready: true,
      });
    };

    updateSlider();
    window.addEventListener('resize', updateSlider);
    return () => window.removeEventListener('resize', updateSlider);
  }, [filterType, stats.total, stats.lost, stats.found]);

  const getCountForTab = (tab) => {
    if (tab === 'Lost') return stats.lost;
    if (tab === 'Found') return stats.found;
    return stats.total;
  };

  return (
    <div className="board-toolbar">
      <div className="search-row">
        <div className="search-box">
          <Search size={17} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search reports by item name (e.g. bottle, calculator, keys)…"
            aria-label="Search reports by item name"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Morphing Sliding View Switch */}
        <div
          className={`view-switch ${viewMode === 'table' ? 'is-table' : 'is-cards'}`}
          role="group"
          aria-label="Layout view"
        >
          <span className="view-switch-slider" aria-hidden="true" />
          <button
            type="button"
            className={viewMode === 'cards' ? 'is-active' : ''}
            onClick={() => onViewModeChange('cards')}
            aria-pressed={viewMode === 'cards'}
            title="Card grid view"
          >
            <LayoutGrid size={16} />
            <span>Cards</span>
          </button>
          <button
            type="button"
            className={viewMode === 'table' ? 'is-active' : ''}
            onClick={() => onViewModeChange('table')}
            aria-pressed={viewMode === 'table'}
            title="Ledger table view"
          >
            <List size={16} />
            <span>Table</span>
          </button>
        </div>
      </div>

      <div className="controls-row">
        {/* Shared-element sliding morph filter tabs */}
        <div
          ref={filterGroupRef}
          className={`filter-pills filter-pills--${filterType.toLowerCase()}`}
          role="tablist"
          aria-label="Filter by report type"
        >
          <span
            className={`filter-slider ${sliderStyle.ready ? 'is-ready' : ''}`}
            aria-hidden="true"
            style={{
              width: `${sliderStyle.width}px`,
              transform: `translate3d(${sliderStyle.x}px, 0, 0)`,
            }}
          />
          {FILTER_TABS.map((tab) => {
            const active = filterType === tab;
            return (
              <button
                key={tab}
                ref={(el) => {
                  tabRefs.current[tab] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                className={`filter-pill ${active ? 'is-active' : ''}`}
                onClick={() => onFilterChange(tab)}
              >
                <span>{tab}</span>
                <span className="pill-count">{getCountForTab(tab)}</span>
              </button>
            );
          })}
        </div>

        <div className="controls-meta">
          <span className="result-count">
            Showing <strong>{resultCount}</strong> {resultCount === 1 ? 'report' : 'reports'}
          </span>

          <label className="sort-select-wrap">
            <span className="sr-only">Sort reports</span>
            <select value={sortBy} onChange={(e) => onSortChange(e.target.value)}>
              <option value="newest">Recently Posted</option>
              <option value="dateDesc">Incident Date: Newest</option>
              <option value="dateAsc">Incident Date: Oldest</option>
              <option value="nameAsc">Item Name: A → Z</option>
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}
