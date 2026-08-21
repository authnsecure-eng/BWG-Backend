import './ZoneWardTable.css';

function ZoneWardTable({ rows }) {
  const totalWards = rows.reduce((sum, row) => sum + row.totalWards, 0);
  const totalApplications = rows.reduce((sum, row) => sum + row.applications, 0);

  return (
    <section className="zone-ward-table panel" aria-label="Zone to ward breakdown">
      <h2 className="dashboard-section-title">Zone → Ward Breakdown</h2>

      <div className="zone-ward-table__scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Zone</th>
              <th scope="col">Total Wards</th>
              <th scope="col">Applications</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.zone}>
                <td>{row.zone}</td>
                <td>{row.totalWards}</td>
                <td>{row.applications.toLocaleString('en-IN')}</td>
              </tr>
            ))}
            <tr className="zone-ward-table__total-row">
              <td>Total</td>
              <td>{totalWards}</td>
              <td>{totalApplications.toLocaleString('en-IN')}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ZoneWardTable;
