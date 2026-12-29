import { TableEmpty } from '../../../components/TableStatus';
import './ReportTable.css';

function ReportTable({ columns, rows, rowKey = 'id' }) {
  if (rows.length === 0) {
    return <TableEmpty message="No records match the selected filters." />;
  }

  return (
    <div className="data-table-wrap reports-table">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey]}>
              {columns.map((column) => (
                <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ReportTable;
