import { Compass, Plus } from 'lucide-react';

export default function Header({ stats, onOpenReport, dbLive }) {
  return (
    <header className="site-header">
      {/* Organic morphing ambient shapes */}
      <div className="header-morph-layer" aria-hidden="true">
        <span className="morph-blob morph-blob--pine" />
        <span className="morph-blob morph-blob--gold" />
        <span className="morph-blob morph-blob--coral" />
      </div>

      <div className="header-inner">
        <div className="brand-block">
          <div className="brand-mark-wrap" aria-hidden="true">
            <div className="brand-mark-morph" />
            <div className="brand-mark">
              <Compass size={23} strokeWidth={2.1} />
            </div>
          </div>
          <div>
            <div className="brand-kicker-row">
              <span className="brand-kicker">Campus Dispatch</span>
              <span className={`live-pill ${dbLive ? 'is-live' : 'is-offline'}`}>
                <span className="live-dot" aria-hidden="true" />
                {dbLive ? 'Live Board' : 'Connecting'}
              </span>
            </div>
            <h1 className="brand-title">QuadFind</h1>
          </div>
        </div>

        <p className="header-tagline">
          The campus bulletin for lost belongings and good-Samaritan finds. File a note, search the
          board, and close listings once reunited.
        </p>

        <div className="header-right">
          <dl className="stat-strip" aria-label="Board summary statistics">
            <div className="stat-tab">
              <dt>Total</dt>
              <dd key={`total-${stats.total}`} className="stat-num-pop">
                {stats.total}
              </dd>
            </div>
            <div className="stat-tab stat-tab--lost">
              <dt>Lost</dt>
              <dd key={`lost-${stats.lost}`} className="stat-num-pop">
                {stats.lost}
              </dd>
            </div>
            <div className="stat-tab stat-tab--found">
              <dt>Found</dt>
              <dd key={`found-${stats.found}`} className="stat-num-pop">
                {stats.found}
              </dd>
            </div>
          </dl>

          <button type="button" className="btn-mobile-report" onClick={onOpenReport}>
            <Plus size={16} strokeWidth={2.5} />
            New Report
          </button>
        </div>
      </div>
    </header>
  );
}
