import { useEffect, useState } from 'react';
import { erpService } from '../services/erpService';
import PageToolbar from '../components/ui/PageToolbar';
import Pagination from '../components/ui/Pagination';
import StatusBadge from '../components/ui/StatusBadge';
import type { AuditLog, PaginationMeta } from '../types/erp';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [entityType, setEntityType] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  const loadData = async () => {
    const res = await erpService.getAuditLogs({
      entity_type: entityType || undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
      page,
      per_page: 20,
    });
    setLogs(res.data);
    setMeta(res.meta);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityType, dateFrom, dateTo, page]);

  return (
    <div className="space-y-4">
      <PageToolbar
        left={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={entityType}
              onChange={(e) => {
                setEntityType(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-700"
            >
              <option value="">Todas las entidades</option>
              <option value="Product">Productos</option>
              <option value="SalesOrder">Ventas</option>
              <option value="PurchaseOrder">Compras</option>
              <option value="StockMovement">Kardex</option>
              <option value="WarehouseTransfer">Transferencias</option>
              <option value="Shipment">Guías de Envío</option>
              <option value="Payment">Tesorería</option>
              <option value="User">Usuarios</option>
            </select>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-700"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-700"
            />
          </div>
        }
      />

      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Fecha</th>
                <th className="px-4 py-2.5">Usuario</th>
                <th className="px-4 py-2.5">Acción</th>
                <th className="px-4 py-2.5">Módulo</th>
                <th className="px-4 py-2.5">Detalle</th>
                <th className="px-4 py-2.5 text-right">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-2.5 tabular-nums text-zinc-500">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-zinc-900">
                    {log.user?.name || 'Sistema'}
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge label={log.action.toUpperCase()} tone="neutral" />
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-zinc-600">
                    {log.entity_type}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-700">{log.description}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-[11px] text-zinc-400">
                    {log.ip_address || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination meta={meta} onPageChange={setPage} />
      </div>
    </div>
  );
}
