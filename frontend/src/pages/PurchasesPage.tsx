import React, { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Printer, Trash2 } from 'lucide-react';
import { erpService } from '../services/erpService';
import Modal from '../components/ui/Modal';
import PageToolbar from '../components/ui/PageToolbar';
import Pagination from '../components/ui/Pagination';
import PrintDocumentModal from '../components/ui/PrintDocumentModal';
import StatusBadge from '../components/ui/StatusBadge';
import type { PaginationMeta, Product, PurchaseOrder, Supplier, Warehouse } from '../types/erp';

interface PoItemDraft {
  product_id: string;
  quantity: number;
  unit_cost: number;
  batch_number: string;
  expiration_date: string;
}

export default function PurchasesPage() {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [printOrder, setPrintOrder] = useState<PurchaseOrder | null>(null);

  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  const [supplierId, setSupplierId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<PoItemDraft[]>([]);

  const loadData = async () => {
    const [poRes, sups, whs, prods] = await Promise.all([
      erpService.getPurchaseOrders({
        status: statusFilter || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        page,
        per_page: 15,
      }),
      erpService.getSuppliers(),
      erpService.getWarehouses(),
      erpService.getProducts(),
    ]);
    setOrders(poRes.data);
    setMeta(poRes.meta || null);
    setSuppliers(sups);
    setWarehouses(whs);
    setProducts(prods);

    if (!supplierId && sups.length > 0) setSupplierId(String(sups[0].id));
    if (!warehouseId && whs.length > 0) setWarehouseId(String(whs[0].id));
    if (items.length === 0 && prods.length > 0) {
      const p = prods[0];
      setItems([
        {
          product_id: String(p.id),
          quantity: 10,
          unit_cost: Number(p.cost_price),
          batch_number: '',
          expiration_date: '',
        },
      ]);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, dateFrom, dateTo, page]);

  const addItem = () => {
    if (products.length === 0) return;
    const p = products[0];
    setItems([
      ...items,
      {
        product_id: String(p.id),
        quantity: 10,
        unit_cost: Number(p.cost_price),
        batch_number: '',
        expiration_date: '',
      },
    ]);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await erpService.createPurchaseOrder({
      supplier_id: Number(supplierId),
      warehouse_id: Number(warehouseId),
      notes: notes || null,
      items: items.map((i) => ({
        product_id: Number(i.product_id),
        quantity: Number(i.quantity),
        unit_cost: Number(i.unit_cost),
        batch_number: i.batch_number || null,
        expiration_date: i.expiration_date || null,
      })),
    });
    setShowModal(false);
    setNotes('');
    loadData();
  };

  const handleReceive = async (id: number) => {
    await erpService.receivePurchaseOrder(id);
    loadData();
  };

  const statusTone = (status: PurchaseOrder['status']) => {
    if (status === 'received') return 'success' as const;
    if (status === 'ordered') return 'warning' as const;
    if (status === 'cancelled') return 'danger' as const;
    return 'neutral' as const;
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        left={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-700"
            >
              <option value="">Todos los estados</option>
              <option value="ordered">Ordenadas</option>
              <option value="received">Recibidas</option>
              <option value="cancelled">Anuladas</option>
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
        right={
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Nueva Compra
          </button>
        }
      />

      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Orden</th>
                <th className="px-4 py-2.5">Proveedor</th>
                <th className="px-4 py-2.5">Bodega</th>
                <th className="px-4 py-2.5">Estado</th>
                <th className="px-4 py-2.5 text-right">Total</th>
                <th className="px-4 py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {orders.map((po) => (
                <tr key={po.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-2.5">
                    <div className="font-mono font-medium text-zinc-900">{po.order_number}</div>
                    <div className="text-[11px] text-zinc-400">
                      {po.items?.length || 0} líneas
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-zinc-700">{po.supplier?.name}</td>
                  <td className="px-4 py-2.5 text-zinc-600">{po.warehouse?.name}</td>
                  <td className="px-4 py-2.5">
                    <StatusBadge label={po.status.toUpperCase()} tone={statusTone(po.status)} />
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-zinc-900">
                    ${Number(po.total).toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {(po.status === 'ordered' || po.status === 'draft') && (
                        <button
                          onClick={() => handleReceive(po.id)}
                          className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-800 hover:bg-zinc-50"
                        >
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                          Recibir Stock
                        </button>
                      )}
                      <button
                        onClick={() => setPrintOrder(po)}
                        title="Imprimir / PDF"
                        className="rounded border border-zinc-200 bg-white p-1 text-zinc-600 hover:bg-zinc-50"
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination meta={meta} onPageChange={setPage} />
      </div>

      {printOrder && (
        <PrintDocumentModal
          open={Boolean(printOrder)}
          onClose={() => setPrintOrder(null)}
          title="Orden de Compra"
          documentNumber={printOrder.order_number}
        >
          <div className="grid grid-cols-2 gap-4 rounded border border-zinc-200 p-3">
            <div>
              <div className="text-[11px] text-zinc-500">Proveedor</div>
              <div className="font-semibold">{printOrder.supplier?.name}</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-zinc-500">Bodega Destino</div>
              <div className="font-semibold">{printOrder.warehouse?.name}</div>
            </div>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 text-[11px] uppercase text-zinc-500">
              <tr>
                <th className="py-2">Producto</th>
                <th className="py-2 text-right">Cant.</th>
                <th className="py-2 text-right">Costo U.</th>
                <th className="py-2 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {(printOrder.items || []).map((item) => (
                <tr key={item.id}>
                  <td className="py-2">{item.product?.name}</td>
                  <td className="py-2 text-right tabular-nums">{item.quantity}</td>
                  <td className="py-2 text-right tabular-nums">
                    ${Number(item.unit_cost).toFixed(2)}
                  </td>
                  <td className="py-2 text-right font-medium tabular-nums">
                    ${Number(item.subtotal).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="space-y-1 border-t border-zinc-200 pt-2 text-right">
            <div>Subtotal: ${Number(printOrder.subtotal).toFixed(2)}</div>
            <div>IVA: ${Number(printOrder.tax_amount).toFixed(2)}</div>
            <div className="text-sm font-bold">Total: ${Number(printOrder.total).toFixed(2)}</div>
          </div>
        </PrintDocumentModal>
      )}

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Nueva Orden de Compra"
        maxWidth="2xl"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Proveedor</label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Bodega Destino</label>
              <select
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold uppercase tracking-wide text-zinc-500">
                Ítems de Compra
              </span>
              <button
                type="button"
                onClick={addItem}
                className="font-medium text-zinc-700 hover:text-zinc-950"
              >
                + Agregar línea
              </button>
            </div>
            {items.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 items-end gap-2 rounded-md border border-zinc-200 bg-zinc-50 p-2"
              >
                <div className="col-span-5">
                  <label className="block text-[11px] text-zinc-500">Producto</label>
                  <select
                    value={item.product_id}
                    onChange={(e) => {
                      const p = products.find((x) => String(x.id) === e.target.value);
                      const next = [...items];
                      next[idx].product_id = e.target.value;
                      if (p) next[idx].unit_cost = Number(p.cost_price);
                      setItems(next);
                    }}
                    className="w-full rounded border border-zinc-300 bg-white px-2 py-1 text-xs"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] text-zinc-500">Cant.</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx].quantity = Number(e.target.value);
                      setItems(next);
                    }}
                    className="w-full rounded border border-zinc-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] text-zinc-500">Costo U.</label>
                  <input
                    type="number"
                    step="0.01"
                    value={item.unit_cost}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx].unit_cost = Number(e.target.value);
                      setItems(next);
                    }}
                    className="w-full rounded border border-zinc-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] text-zinc-500">Lote</label>
                  <input
                    value={item.batch_number}
                    placeholder="LOT-01"
                    onChange={(e) => {
                      const next = [...items];
                      next[idx].batch_number = e.target.value;
                      setItems(next);
                    }}
                    className="w-full rounded border border-zinc-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
                <div className="col-span-1 text-right">
                  <button
                    type="button"
                    onClick={() => setItems(items.filter((_, i) => i !== idx))}
                    className="p-1 text-zinc-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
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
              Emitir Orden
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
