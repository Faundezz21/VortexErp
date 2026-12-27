import React, { useEffect, useState } from 'react';
import { Plus, Printer, Truck } from 'lucide-react';
import { erpService } from '../services/erpService';
import Modal from '../components/ui/Modal';
import PageToolbar from '../components/ui/PageToolbar';
import PrintDocumentModal from '../components/ui/PrintDocumentModal';
import StatusBadge from '../components/ui/StatusBadge';
import type { SalesOrder, Shipment, Warehouse } from '../types/erp';

const statusMap: Record<
  Shipment['status'],
  { label: string; tone: 'neutral' | 'warning' | 'success' }
> = {
  preparing: { label: 'En Preparación', tone: 'neutral' },
  in_transit: { label: 'En Ruta', tone: 'warning' },
  delivered: { label: 'Entregado', tone: 'success' },
};

export default function ShipmentsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [printShipment, setPrintShipment] = useState<Shipment | null>(null);

  const [form, setForm] = useState({
    sales_order_id: '',
    warehouse_id: '',
    carrier: 'Flota Propia Vortex',
    driver_name: '',
    vehicle_plate: '',
    destination_address: '',
    notes: '',
  });

  const loadData = async () => {
    const [ships, salesRes, whs] = await Promise.all([
      erpService.getShipments(),
      erpService.getSalesOrders(),
      erpService.getWarehouses(),
    ]);
    setShipments(ships);
    setSalesOrders(salesRes.data);
    setWarehouses(whs);

    if (salesRes.data.length > 0 && !form.sales_order_id) {
      setForm((f) => ({ ...f, sales_order_id: String(salesRes.data[0].id) }));
    }
    if (whs.length > 0 && !form.warehouse_id) {
      setForm((f) => ({ ...f, warehouse_id: String(whs[0].id) }));
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await erpService.createShipment({
      ...form,
      sales_order_id: Number(form.sales_order_id),
      warehouse_id: Number(form.warehouse_id),
    });
    setShowModal(false);
    setForm((f) => ({
      ...f,
      driver_name: '',
      vehicle_plate: '',
      destination_address: '',
      notes: '',
    }));
    loadData();
  };

  const advanceStatus = async (s: Shipment, next: Shipment['status']) => {
    await erpService.updateShipmentStatus(s.id, next);
    loadData();
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        left={
          <span className="text-xs text-zinc-500">
            {shipments.length} guías de despacho registradas
          </span>
        }
        right={
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Nueva Guía
          </button>
        }
      />

      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Guía / Factura</th>
                <th className="px-4 py-2.5">Transportista / Unidad</th>
                <th className="px-4 py-2.5">Destino</th>
                <th className="px-4 py-2.5">Estado</th>
                <th className="px-4 py-2.5 text-right">Seguimiento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {shipments.map((s) => {
                const st = statusMap[s.status];
                return (
                  <tr key={s.id} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-2.5">
                      <div className="font-mono font-medium text-zinc-900">
                        {s.tracking_number}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {s.sales_order?.invoice_number} ·{' '}
                        {s.sales_order?.customer?.name || 'Mostrador'}
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-zinc-800">{s.carrier}</div>
                      <div className="text-[11px] text-zinc-400">
                        {s.driver_name || 'Sin chofer'}{' '}
                        {s.vehicle_plate ? `· ${s.vehicle_plate}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-zinc-600">{s.destination_address}</td>
                    <td className="px-4 py-2.5">
                      <StatusBadge label={st.label} tone={st.tone} />
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {s.status === 'preparing' && (
                          <button
                            onClick={() => advanceStatus(s, 'in_transit')}
                            className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50"
                          >
                            <Truck className="h-3 w-3" />
                            Despachar
                          </button>
                        )}
                        {s.status === 'in_transit' && (
                          <button
                            onClick={() => advanceStatus(s, 'delivered')}
                            className="rounded border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50"
                          >
                            Marcar Entregado
                          </button>
                        )}
                        <button
                          onClick={() => setPrintShipment(s)}
                          title="Imprimir Guía"
                          className="rounded border border-zinc-200 bg-white p-1 text-zinc-600 hover:bg-zinc-50"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {printShipment && (
        <PrintDocumentModal
          open={Boolean(printShipment)}
          onClose={() => setPrintShipment(null)}
          title="Guía de Despacho"
          documentNumber={printShipment.tracking_number}
        >
          <div className="grid grid-cols-2 gap-4 rounded border border-zinc-200 p-3">
            <div>
              <div className="text-[11px] text-zinc-500">Destinatario</div>
              <div className="font-semibold">
                {printShipment.sales_order?.customer?.name || 'Cliente Mostrador'}
              </div>
              <div className="text-[11px] text-zinc-600">
                Dirección: {printShipment.destination_address}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-zinc-500">Transporte</div>
              <div className="font-semibold">{printShipment.carrier}</div>
              <div className="text-[11px] text-zinc-500">
                {printShipment.driver_name || '—'} · {printShipment.vehicle_plate || '—'}
              </div>
            </div>
          </div>
          <div className="rounded border border-zinc-200 p-3 text-xs">
            <div>
              Factura asociada: <strong>{printShipment.sales_order?.invoice_number}</strong>
            </div>
            <div>
              Bodega origen: <strong>{printShipment.warehouse?.name}</strong>
            </div>
            <div>
              Estado actual: <strong>{statusMap[printShipment.status].label}</strong>
            </div>
          </div>
        </PrintDocumentModal>
      )}

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Nueva Guía de Despacho"
      >
        <form onSubmit={handleCreate} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Factura / Venta</label>
              <select
                value={form.sales_order_id}
                onChange={(e) => setForm({ ...form, sales_order_id: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                {salesOrders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.invoice_number}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Bodega Salida</label>
              <select
                value={form.warehouse_id}
                onChange={(e) => setForm({ ...form, warehouse_id: e.target.value })}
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
            <label className="mb-1 block font-medium text-zinc-700">Transportista</label>
            <input
              required
              value={form.carrier}
              onChange={(e) => setForm({ ...form, carrier: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Conductor</label>
              <input
                value={form.driver_name}
                onChange={(e) => setForm({ ...form, driver_name: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Patente / Placa</label>
              <input
                value={form.vehicle_plate}
                onChange={(e) => setForm({ ...form, vehicle_plate: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">
              Dirección de Destino
            </label>
            <input
              required
              value={form.destination_address}
              onChange={(e) =>
                setForm({ ...form, destination_address: e.target.value })
              }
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
              Emitir Guía
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
