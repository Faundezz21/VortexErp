import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { erpService } from '../services/erpService';
import PageToolbar from '../components/ui/PageToolbar';
import type { InventoryValuationReport } from '../types/erp';

export default function ReportsPage() {
  const [report, setReport] = useState<InventoryValuationReport | null>(null);

  useEffect(() => {
    erpService.getInventoryValuationReport().then(setReport);
  }, []);

  const exportCsv = () => {
    if (!report) return;
    const headers = [
      'SKU',
      'Producto',
      'Categoria',
      'Stock',
      'Costo Unitario',
      'Precio Venta',
      'Valorizado Costo',
      'Valorizado Venta',
      'Margen Potencial',
    ];
    const rows = report.products.map((p) => [
      p.sku,
      `"${p.name}"`,
      `"${p.category || ''}"`,
      p.stock,
      p.cost_price,
      p.sale_price,
      p.cost_valuation,
      p.retail_valuation,
      p.potential_margin,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `valorizacion-vortexerp-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!report) {
    return <div className="text-xs text-zinc-500">Generando reporte...</div>;
  }

  return (
    <div className="space-y-5">
      <PageToolbar
        left={
          <span className="text-xs text-zinc-500">
            Valorización de inventario actual a costo y precio de venta
          </span>
        }
        right={
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar CSV
          </button>
        }
      />

      {/* Totals strip */}
      <div className="grid grid-cols-3 divide-x divide-zinc-200 rounded-md border border-zinc-200 bg-white">
        <div className="p-4">
          <div className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            Unidades Totales
          </div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-zinc-950">
            {report.totals.total_units}
          </div>
        </div>
        <div className="p-4">
          <div className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            Valorización al Costo
          </div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-zinc-950">
            ${report.totals.total_cost_valuation.toFixed(2)}
          </div>
        </div>
        <div className="p-4">
          <div className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            Valorización Venta
          </div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-zinc-950">
            ${report.totals.total_retail_valuation.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Warehouse breakdown */}
      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        <div className="border-b border-zinc-200 bg-zinc-50/70 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-zinc-700">
          Resumen por Bodega
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-100 text-[11px] text-zinc-400">
            <tr>
              <th className="px-4 py-2 font-medium">Código</th>
              <th className="px-4 py-2 font-medium">Bodega</th>
              <th className="px-4 py-2 text-right font-medium">Unidades</th>
              <th className="px-4 py-2 text-right font-medium">Valor Costo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {report.warehouses.map((w) => (
              <tr key={w.id} className="hover:bg-zinc-50/70">
                <td className="px-4 py-2.5 font-mono text-zinc-600">{w.code}</td>
                <td className="px-4 py-2.5 font-medium text-zinc-900">{w.name}</td>
                <td className="px-4 py-2.5 text-right tabular-nums text-zinc-700">
                  {w.total_units}
                </td>
                <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-zinc-900">
                  ${w.total_cost_value.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Product valuation table */}
      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        <div className="border-b border-zinc-200 bg-zinc-50/70 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-zinc-700">
          Detalle por Producto
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-100 text-[11px] text-zinc-400">
              <tr>
                <th className="px-4 py-2 font-medium">SKU</th>
                <th className="px-4 py-2 font-medium">Producto</th>
                <th className="px-4 py-2 text-right font-medium">Stock</th>
                <th className="px-4 py-2 text-right font-medium">Val. Costo</th>
                <th className="px-4 py-2 text-right font-medium">Val. Venta</th>
                <th className="px-4 py-2 text-right font-medium">Margen Est.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {report.products.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-2.5 font-mono text-zinc-500">{p.sku}</td>
                  <td className="px-4 py-2.5 font-medium text-zinc-900">{p.name}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-zinc-700">
                    {p.stock}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-zinc-700">
                    ${p.cost_valuation.toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-zinc-900">
                    ${p.retail_valuation.toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-emerald-700">
                    ${p.potential_margin.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
