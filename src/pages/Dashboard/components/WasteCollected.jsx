import { TableLoading } from '../../../components/TableStatus';

function WasteBar({ label, valueMt, maxMt, color }) {
  const percent = maxMt > 0 ? Math.min(100, Math.round((valueMt / maxMt) * 100)) : 0;
  return (
    <div className="dashboard__status-bar">
      <div className="dashboard__status-bar-row">
        <span>{label}</span>
        <span className="dashboard__status-bar-value">
          {valueMt.toLocaleString('en-IN', { maximumFractionDigits: 1 })} MT
        </span>
      </div>
      <div className="dashboard__status-bar-track">
        <div
          className={`dashboard__status-bar-fill dashboard__status-bar-fill--${color}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Takes the same visual slot as the prototype's "Waste Collected Today (MT)"
 * panel, now backed by a real endpoint: com.pcmc.bwg.dto.dashboard.WasteSummary
 * on GET /api/admin/dashboard/summary. The backend sums each matching BWG
 * survey's declared wetWasteKgDay / dryWasteKgDay / sanitaryWasteKgDay (and
 * eWasteKgMonth, averaged to a daily-equivalent) and converts to MT.
 *
 * Note: these are the BWG's *declared* daily generation figures captured at
 * registration, not a live pickup/collection log - PCMC's backend has no
 * day-by-day collection tracking yet. Kept the prototype's exact title for
 * visual parity; the numbers represent estimated generation, not confirmed
 * same-day pickup.
 */
function WasteCollected({ waste, isLoading }) {
  const wetWasteMt = waste?.wetWasteMt ?? 0;
  const dryWasteMt = waste?.dryWasteMt ?? 0;
  const sanitaryWasteMt = waste?.sanitaryWasteMt ?? 0;
  const eWasteMt = waste?.eWasteMt ?? 0;
  const maxMt = Math.max(wetWasteMt, dryWasteMt, sanitaryWasteMt, eWasteMt, 1);

  return (
    <section className="panel dashboard__status" aria-label="Waste generation breakdown">
      <h2 className="dashboard-section-title">Waste Collected Today (MT)</h2>
      {isLoading ? (
        <TableLoading />
      ) : (
        <div className="dashboard__status-bars">
          <WasteBar label="Wet Waste" valueMt={wetWasteMt} maxMt={maxMt} color="green" />
          <WasteBar label="Dry Waste" valueMt={dryWasteMt} maxMt={maxMt} color="navy" />
          <WasteBar label="Sanitary Waste" valueMt={sanitaryWasteMt} maxMt={maxMt} color="saffron" />
          <WasteBar label="E-Waste" valueMt={eWasteMt} maxMt={maxMt} color="green" />
        </div>
      )}
    </section>
  );
}

export default WasteCollected;
