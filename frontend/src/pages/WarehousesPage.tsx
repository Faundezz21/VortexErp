import React, { useEffect, useState } from 'react';
import { ArrowRightLeft, Plus } from 'lucide-react';
import { erpService } from '../services/erpService';
import Modal from '../components/ui/Modal';
import PageToolbar from '../components/ui/PageToolbar';
import StatusBadge from '../components/ui/StatusBadge';
import type { Product, Warehouse, WarehouseTransfer } from '../types/erp';

export default function WarehousesPage() {
  const [tab, setTab] = useState<'transfers' | 'warehouses'>('transfers');
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [transfers, setTransfers] = useState<WarehouseTransfer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showWarehouseModal, setShowWarehouseModal] = useState(false);
  const [error, setError] = useState('');

  const [transferForm, setTransferForm] = useState({
    from_warehouse_id: '',
    to_warehouse_id: '',
    product_id: '',
    quantity: '1',
    notes: '',
  });

  const [warehouseForm, setWarehouseForm] = useState({
    code: '',
    name: '',
    address: '',
  });

  const loadData = async () => {
    const [whs, trfs, prods] = await Promise.all([
      erpService.getWarehouses(),
      erpService.getWarehouseTransfers(),
      erpService.getProducts(),
    ]);
    setWarehouses(whs);
    setTransfers(trfs);
    setProducts(prods);

    if (whs.length >= 2 && !transferForm.from_warehouse_id) {
      setTransferForm((f) => ({
        ...f,
        from_warehouse_id: String(whs[0].id),
        to_warehouse_id: String(whs[1].id),
      }));
    }
    if (prods.length > 0 && !transferForm.product_id) {
      setTransferForm((f) => ({ ...f, product_id: String(prods[0].id) }));
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await erpService.createWarehouseTransfer({
        ...transferForm,
        from_warehouse_id: Number(transferForm.from_warehouse_id),
        to_warehouse_id: Number(transferForm.to_warehouse_id),
        product_id: Number(transferForm.product_id),
        quantity: Number(transferForm.quantity),
      });
      setShowTransferModal(false);
      setTransferForm((f) => ({ ...f, quantity: '1', notes: '' }));
      loadData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'No se pudo completar la transferencia.';
      setError(msg);
    }
  };

  const handleCreateWarehouse = async (e: React.FormEvent) => {
    e.preventDefault();
    await erpService.createWarehouse(warehouseForm);
    setShowWarehouseModal(false);
    setWarehouseForm({ code: '', name: '', address: '' });
    loadData();
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        left={
          <div className="inline-flex rounded-md border border-zinc-200 bg-white p-0.5">
            <button
              onClick={() => setTab('transfers')}
              className={`rounded px-3 py-1 text-xs font-medium transition ${
                tab === 'transfers'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              Transferencias ({transfers.length})
            </button>
            <button
              onClick={() => setTab('warehouses')}
              className={`rounded px-3 py-1 text-xs font-medium transition ${
                tab === 'warehouses'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              Bodegas ({warehouses.length})
            </button>
          </div>
        }
        right={
          tab === 'transfers' ? (
            <button
              onClick={() => {
                setError('');
                setShowTransferModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              Nueva Transferencia
            </button>
          ) : (
            <button
              onClick={() => setShowWarehouseModal(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Nueva Bodega
            </button>
          )
        }
      />

      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        {tab === 'transfers' ? (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Documento</th>
                <th className="px-4 py-2.5">Producto</th>
                <th className="px-4 py-2.5">Origen → Destino</th>
                <th className="px-4 py-2.5 text-right">Cantidad</th>
                <th className="px-4 py-2.5">Notas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {transfers.map((t) => (
                <tr key={t.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-2.5 font-mono font-medium text-zinc-900">
                    {t.transfer_number}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-zinc-900">
                    {t.product?.name}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-600">
                    {t.from_warehouse?.code} → {t.to_warehouse?.code}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-zinc-900">
                    {t.quantity}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-500">{t.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Código</th>
                <th className="px-4 py-2.5">Nombre</th>
                <th className="px-4 py-2.5">Dirección</th>
                <th className="px-4 py-2.5">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {warehouses.map((w) => (
                <tr key={w.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-2.5 font-mono font-medium text-zinc-900">{w.code}</td>
                  <td className="px-4 py-2.5 font-medium text-zinc-900">
                    {w.name}
                    {w.is_default && (
                      <span className="ml-2 rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600">
                        Principal
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-500">{w.address || '—'}</td>
                  <td className="px-4 py-2.5">
                    <StatusBadge
                      label={w.is_active ? 'Activa' : 'Inactiva'}
                      tone={w.is_active ? 'success' : 'neutral'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={showTransferModal}
        onClose={() => setShowTransferModal(false)}
        title="Transferencia entre Bodegas"
      >
        {error && (
          <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}
        <form onSubmit={handleTransfer} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Bodega Origen</label>
              <select
                value={transferForm.from_warehouse_id}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, from_warehouse_id: e.target.value })
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.code} — {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Bodega Destino</label>
              <select
                value={transferForm.to_warehouse_id}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, to_warehouse_id: e.target.value })
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.code} — {w.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Producto</label>
            <select
              value={transferForm.product_id}
              onChange={(e) =>
                setTransferForm({ ...transferForm, product_id: e.target.value })
              }
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Cantidad</label>
            <input
              type="number"
              min="1"
              required
              value={transferForm.quantity}
              onChange={(e) =>
                setTransferForm({ ...transferForm, quantity: e.target.value })
              }
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Notas</label>
            <input
              value={transferForm.notes}
              onChange={(e) =>
                setTransferForm({ ...transferForm, notes: e.target.value })
              }
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowTransferModal(false)}
              className="rounded-md border border-zinc-200 px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-zinc-900 px-3.5 py-1.5 font-medium text-white hover:bg-zinc-800"
            >
              Transferir Stock
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={showWarehouseModal}
        onClose={() => setShowWarehouseModal(false)}
        title="Nueva Bodega / Hub"
      >
        <form onSubmit={handleCreateWarehouse} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Código</label>
            <input
              required
              placeholder="CD-03"
              value={warehouseForm.code}
              onChange={(e) =>
                setWarehouseForm({ ...warehouseForm, code: e.target.value })
              }
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Nombre</label>
            <input
              required
              value={warehouseForm.name}
              onChange={(e) =>
                setWarehouseForm({ ...warehouseForm, name: e.target.value })
              }
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Dirección</label>
            <input
              value={warehouseForm.address}
              onChange={(e) =>
                setWarehouseForm({ ...warehouseForm, address: e.target.value })
              }
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowWarehouseModal(false)}
              className="rounded-md border border-zinc-200 px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-zinc-900 px-3.5 py-1.5 font-medium text-white hover:bg-zinc-800"
            >
              Crear Bodega
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
