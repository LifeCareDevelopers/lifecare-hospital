
import { FaFolderOpen } from 'react-icons/fa';

export default function Table({ columns = [], rows = [], actions }) {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white">

      {/* Responsive Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full text-sm text-left">

          {/* Table Header */}
          <thead>
            <tr className="bg-gradient-to-r from-teal-700 to-blue-700 text-white">
              {columns.map((column, index) => (
                <th
                  key={column.label || index}
                  className="px-5 py-4 font-semibold whitespace-nowrap"
                >
                  {column.label}
                </th>
              ))}

              {actions && (
                <th className="px-5 py-4 font-semibold whitespace-nowrap text-center">
                  Actions
                </th>
              )}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr
                key={row.id}
                className={`border-b border-slate-100 transition-colors hover:bg-teal-50 ${
                  rowIndex % 2 === 0 ? 'bg-white' : 'bg-slate-50'
                }`}
              >
                {columns.map((column, colIndex) => (
                  <td
                    key={column.label || colIndex}
                    className="px-5 py-4 text-slate-700 whitespace-nowrap"
                  >
                    {column.render
                      ? column.render(row)
                      : row[column.key] ?? '-'}
                  </td>
                ))}

                {actions && (
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="flex items-center justify-center flex-wrap gap-2">
                      {actions(row)}
                    </div>
                  </td>
                )}
              </tr>
            ))}

            {/* Empty State */}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="px-5 py-12 text-center"
                >
                  <FaFolderOpen className="mx-auto text-4xl text-slate-300 mb-3" />

                  <p className="font-semibold text-slate-600">
                    No Records Found
                  </p>

                  <p className="text-sm text-slate-400 mt-1">
                    There are no records available to display.
                  </p>
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

      {/* Table Footer */}
      {rows.length > 0 && (
        <div className="bg-slate-50 border-t px-5 py-3 flex justify-between items-center">
          <p className="text-xs text-slate-500">
            Showing {rows.length} records
          </p>

          <p className="text-xs font-semibold text-teal-700">
            Lifecare Hospital
          </p>
        </div>
      )}

    </div>
  );
}
