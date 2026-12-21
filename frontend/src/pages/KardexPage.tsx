import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { erpService } from '../services/erpService';
import Modal from '../components/ui/Modal';
import PageToolbar from '../components/ui/PageToolbar';
import type { Product, StockMovement, Warehouse } from '../types/erp';

export default function KardexPage() {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    product_id: '',
    warehouse_id: '',
    direction: 'in' as 'in' | 'out',
    quantity: '1',
    batch_number: '',
    expiration_date: '',
    notes: '',
  });

  const loadData = async () => {
    const [movs, prods, whs] = await Promise.all([
      erpService.getStockMovements(),
      erpService.getProducts(),
      erpService.getWarehouses(),
    ]);
    setMovements(movs);
    setProducts(prods);
    setWarehouses(whs);
    if (!form.product_id && prods.length > 0) {
      setForm((f) => ({ ...f, product_id: String(prods[0].id) }));
    }
    if (!form.warehouse_id && whs.length > 0) {
      setForm((f) => ({ ...f, warehouse_id: String(whs[0].id) }));
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    await erpService.adjustStock({
      product_id: Number(form.product_id),
      warehouse_id: Number(form.warehouse_id),
      direction: form.direction,
      quantity: Number(form.quantity),
      batch_number: form.batch_number || null,
      expiration_date: form.expiration_date || null,
      notes: form.notes || null,
    });
    setShowModal(false);
    setForm((f) => ({ ...f, quantity: '1', batch_number: '', expiration_date: '', notes: '' }));
    loadData();
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        left={
          <span className="text-xs text-zinc-500">
            Últimos {movements.length} movimientos registrados en bodega
          </span>
        }
        right={
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Ajuste Manual
          </button>
        }
      />

      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Fecha</th>
                <th className="px-4 py-2.5">Producto</th>
                <th className="px-4 py-2.5">Bodega / Lote</th>
                <th className="px-4 py-2.5">Tipo</th>
                <th className="px-4 py-2.5 text-right">Cantidad</th>
                <th className="px-4 py-2.5 text-right">Saldo</th>
                <th className="px-4 py-2.5">Referencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {movements.map((m) => (
                <tr key={m.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-2.5 tabular-nums text-zinc-500">
                    {new Date(m.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-zinc-900">{m.product?.name}</td>
                  <td className="px-4 py-2.5 text-zinc-500">
                    {m.warehouse?.name}
                    {m.batch ? ` · ${m.batch.batch_number}` : ''}
                  </td>
                  <td className="px-4 py-2.5 uppercase text-[11px] font-medium text-zinc-600">
                    {m.type}
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right font-semibold tabular-nums ${
                      m.quantity > 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                  </td>
                  <td className="px-4 py-2.5 text-right font-medium tabular-nums text-zinc-700">
                    {m.balance_after}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-500">{m.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Ajuste Manual de Inventario"
      >
        <form onSubmit={handleAdjust} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Producto</label>
            <select
              value={form.product_id}
              onChange={(e) => setForm({ ...form, product_id: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Bodega</label>
              <select
                value={form.warehouse_id}
                onChange={(e) => setForm({ ...form, warehouse_id: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Tipo</label>
              <select
                value={form.direction}
                onChange={(e) =>
                  setForm({ ...form, direction: e.target.value as 'in' | 'out' })
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                <option value="in">Entrada (+)</option>
                <option value="out">Salida (-)</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Cantidad</label>
              <input
                type="number"
                min="1"
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Lote (opcional)</label>
              <input
                value={form.batch_number}
                onChange={(e) => setForm({ ...form, batch_number: e.target.value })}
                placeholder="LOT-..."
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Motivo</label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="rounded-md border border-zinc-200 px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-zinc-900 px-3.5 py-1.5 font-medium text-white hover:bg-zinc-800"
            >
              Registrar Ajuste
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
