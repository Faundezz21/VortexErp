import React, { useEffect, useState } from 'react';
import { Plus, Printer, Trash2 } from 'lucide-react';
import { erpService } from '../services/erpService';
import Modal from '../components/ui/Modal';
import PageToolbar from '../components/ui/PageToolbar';
import Pagination from '../components/ui/Pagination';
import PrintDocumentModal from '../components/ui/PrintDocumentModal';
import StatusBadge from '../components/ui/StatusBadge';
import type { Customer, PaginationMeta, Product, SalesOrder, Warehouse } from '../types/erp';

interface SaleItemDraft {
  product_id: string;
  quantity: number;
  unit_price: number;
}

export default function SalesPage() {
  const [sales, setSales] = useState<SalesOrder[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [printOrder, setPrintOrder] = useState<SalesOrder | null>(null);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  const [customerId, setCustomerId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer' | 'credit'>(
    'transfer',
  );
  const [items, setItems] = useState<SaleItemDraft[]>([]);

  const loadData = async () => {
    const [salesRes, custs, whs, prods] = await Promise.all([
      erpService.getSalesOrders({
        status: statusFilter || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        page,
        per_page: 15,
      }),
      erpService.getCustomers(),
      erpService.getWarehouses(),
      erpService.getProducts(),
    ]);
    setSales(salesRes.data);
    setMeta(salesRes.meta || null);
    setCustomers(custs);
    setWarehouses(whs);
    setProducts(prods);

    if (!warehouseId && whs.length > 0) setWarehouseId(String(whs[0].id));
    if (items.length === 0 && prods.length > 0) {
      const p = prods[0];
      setItems([{ product_id: String(p.id), quantity: 1, unit_price: Number(p.sale_price) }]);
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
      { product_id: String(p.id), quantity: 1, unit_price: Number(p.sale_price) },
    ]);
  };

  const estimatedSubtotal = items.reduce((acc, i) => acc + i.quantity * i.unit_price, 0);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await erpService.createSalesOrder({
        customer_id: customerId ? Number(customerId) : null,
        warehouse_id: Number(warehouseId),
        payment_method: paymentMethod,
        items: items.map((i) => ({
          product_id: Number(i.product_id),
          quantity: Number(i.quantity),
          unit_price: Number(i.unit_price),
        })),
      });
      setShowModal(false);
      loadData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Error al registrar el despacho.';
      setError(msg);
    }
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
              <option value="completed">Completados</option>
              <option value="cancelled">Anulados</option>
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
            onClick={() => {
              setError('');
              setShowModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Nuevo Despacho
          </button>
        }
      />

      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Documento</th>
                <th className="px-4 py-2.5">Cliente</th>
                <th className="px-4 py-2.5">Pago</th>
                <th className="px-4 py-2.5">Estado</th>
                <th className="px-4 py-2.5 text-right">Subtotal</th>
                <th className="px-4 py-2.5 text-right">IVA</th>
                <th className="px-4 py-2.5 text-right">Total</th>
                <th className="px-4 py-2.5 text-right">Imprimir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {sales.map((s) => (
                <tr key={s.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-2.5 font-mono font-medium text-zinc-900">
                    {s.invoice_number}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-700">
                    {s.customer?.name || 'Mostrador'}
                  </td>
                  <td className="px-4 py-2.5 uppercase text-[11px] text-zinc-500">
                    {s.payment_method}
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge
                      label={s.status === 'completed' ? 'Completado' : 'Anulado'}
                      tone={s.status === 'completed' ? 'success' : 'danger'}
                    />
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-zinc-600">
                    ${Number(s.subtotal).toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-zinc-600">
                    ${Number(s.tax_amount).toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-zinc-950">
                    ${Number(s.total).toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      onClick={() => setPrintOrder(s)}
                      title="Imprimir / PDF"
                      className="rounded border border-zinc-200 bg-white p-1 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
                    >
                      <Printer className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination meta={meta} onPageChange={setPage} />
      </div>

      {/* Print Modal */}
      {printOrder && (
        <PrintDocumentModal
          open={Boolean(printOrder)}
          onClose={() => setPrintOrder(null)}
          title="Factura de Venta"
          documentNumber={printOrder.invoice_number}
        >
          <div className="grid grid-cols-2 gap-4 rounded border border-zinc-200 p-3">
            <div>
              <div className="text-[11px] text-zinc-500">Cliente</div>
              <div className="font-semibold">{printOrder.customer?.name || 'Mostrador'}</div>
              <div className="text-[11px] text-zinc-500">
                RUT/NIT: {printOrder.customer?.tax_id || '—'}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-zinc-500">Bodega / Pago</div>
              <div className="font-semibold">{printOrder.warehouse?.name}</div>
              <div className="text-[11px] uppercase text-zinc-500">
                {printOrder.payment_method}
              </div>
            </div>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 text-[11px] uppercase text-zinc-500">
              <tr>
                <th className="py-2">Producto</th>
                <th className="py-2 text-right">Cant.</th>
                <th className="py-2 text-right">Precio</th>
                <th className="py-2 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {(printOrder.items || []).map((item) => (
                <tr key={item.id}>
                  <td className="py-2">{item.product?.name}</td>
                  <td className="py-2 text-right tabular-nums">{item.quantity}</td>
                  <td className="py-2 text-right tabular-nums">
                    ${Number(item.unit_price).toFixed(2)}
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
        title="Registrar Despacho / Venta"
        maxWidth="2xl"
      >
        {error && (
          <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Cliente</label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full rounded-md border border-zinc-300 px-2.5 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                <option value="">Mostrador</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Bodega</label>
              <select
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                className="w-full rounded-md border border-zinc-300 px-2.5 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Pago</label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value as 'cash' | 'card' | 'transfer' | 'credit',
                  )
                }
                className="w-full rounded-md border border-zinc-300 px-2.5 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                <option value="transfer">Transferencia</option>
                <option value="credit">Crédito</option>
                <option value="card">Tarjeta</option>
                <option value="cash">Efectivo</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold uppercase tracking-wide text-zinc-500">
                Detalle de Productos
              </span>
              <button
                type="button"
                onClick={addItem}
                className="font-medium text-zinc-700 hover:text-zinc-950"
              >
                + Agregar producto
              </button>
            </div>
            {items.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 items-end gap-2 rounded-md border border-zinc-200 bg-zinc-50 p-2"
              >
                <div className="col-span-6">
                  <label className="block text-[11px] text-zinc-500">Producto</label>
                  <select
                    value={item.product_id}
                    onChange={(e) => {
                      const p = products.find((x) => String(x.id) === e.target.value);
                      const next = [...items];
                      next[idx].product_id = e.target.value;
                      if (p) next[idx].unit_price = Number(p.sale_price);
                      setItems(next);
                    }}
                    className="w-full rounded border border-zinc-300 bg-white px-2 py-1 text-xs"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (Stock: {p.total_stock})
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
                <div className="col-span-3">
                  <label className="block text-[11px] text-zinc-500">Precio U.</label>
                  <input
                    type="number"
                    step="0.01"
                    value={item.unit_price}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx].unit_price = Number(e.target.value);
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

          <div className="flex items-center justify-between border-t border-zinc-200 pt-3">
            <div className="font-semibold tabular-nums text-zinc-900">
              Subtotal Neto: ${estimatedSubtotal.toFixed(2)}
            </div>
            <div className="flex gap-2">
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
                Confirmar Despacho
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
