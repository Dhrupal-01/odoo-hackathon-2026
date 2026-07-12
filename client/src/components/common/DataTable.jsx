import { useMemo, useState } from 'react';

export default function DataTable({ columns, data = [], rowKey = 'id', loading = false, emptyMessage = 'No records found.' }) {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [ascending, setAscending] = useState(true);

  const rows = useMemo(() => {
    const filtered = data.filter((row) => columns.some((column) => String(row[column.key] ?? '').toLowerCase().includes(query.toLowerCase())));
    return sortKey ? [...filtered].sort((a, b) => String(a[sortKey] ?? '').localeCompare(String(b[sortKey] ?? '')) * (ascending ? 1 : -1)) : filtered;
  }, [ascending, columns, data, query, sortKey]);

  const sort = (key) => {
    setAscending(key === sortKey ? !ascending : true);
    setSortKey(key);
  };

  return <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
    <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search records..." className="m-4 w-[calc(100%-2rem)] px-3 py-2 text-sm border border-slate-200 rounded-lg" />
    <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50"><tr>{columns.map((column) => <th key={column.key} className="px-4 py-3 text-left text-xs font-semibold text-slate-500"><button type="button" onClick={() => column.sortable && sort(column.key)}>{column.label}{sortKey === column.key ? (ascending ? ' ↑' : ' ↓') : ''}</button></th>)}</tr></thead><tbody>{loading ? <tr><td colSpan={columns.length} className="p-8 text-center">Loading...</td></tr> : rows.length ? rows.map((row) => <tr key={row[rowKey]} className="border-t border-slate-100">{columns.map((column) => <td key={column.key} className="px-4 py-3">{column.render ? column.render(row) : row[column.key]}</td>)}</tr>) : <tr><td colSpan={columns.length} className="p-8 text-center text-slate-500">{emptyMessage}</td></tr>}</tbody></table></div>
  </div>;
}
