import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { erpService } from '../services/erpService';
import Modal from '../components/ui/Modal';
import PageToolbar from '../components/ui/PageToolbar';
import StatusBadge from '../components/ui/StatusBadge';
import type { Vehicle } from '../types/erp';

const statusInfo: Record<
  Vehicle['status'],
  { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
  available: { label: 'Disponible', tone: 'success' },
  in_route: { label: 'En Ruta', tone: 'warning' },
  maintenance: { label: 'Mantenimiento', tone: 'danger' },
};

export default function FleetPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    plate: '',
    brand_model: '',
    type: 'Camión',
    capacity_kg: '5000',
    driver_name: '',
  });

  const loadData = async () => {
    setVehicles(await erpService.getVehicles());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await erpService.createVehicle({
      ...form,
      capacity_kg: Number(form.capacity_kg),
    });
    setShowModal(false);
    setForm({ plate: '', brand_model: '', type: 'Camión', capacity_kg: '5000', driver_name: '' });
    loadData();
  };

  const changeStatus = async (v: Vehicle, status: Vehicle['status']) => {
    await erpService.updateVehicleStatus(v.id, status);
    loadData();
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        left={
          <span className="text-xs text-zinc-500">
            {vehicles.length} unidades registradas en flota
          </span>
        }
        right={
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Nuevo Vehículo
          </button>
        }
      />

      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-4 py-2.5">Patente</th>
              <th className="px-4 py-2.5">Vehículo</th>
              <th className="px-4 py-2.5">Tipo</th>
              <th className="px-4 py-2.5 text-right">Capacidad</th>
              <th className="px-4 py-2.5">Conductor</th>
              <th className="px-4 py-2.5">Estado</th>
              <th className="px-4 py-2.5 text-right">Operación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {vehicles.map((v) => {
              const st = statusInfo[v.status];
              return (
                <tr key={v.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-2.5 font-mono font-semibold text-zinc-900">
                    {v.plate}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-zinc-900">{v.brand_model}</td>
                  <td className="px-4 py-2.5 text-zinc-600">{v.type}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-zinc-700">
                    {v.capacity_kg} kg
                  </td>
                  <td className="px-4 py-2.5 text-zinc-600">{v.driver_name || '—'}</td>
                  <td className="px-4 py-2.5">
                    <StatusBadge label={st.label} tone={st.tone} />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <select
                      value={v.status}
                      onChange={(e) =>
                        changeStatus(v, e.target.value as Vehicle['status'])
                      }
                      className="rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] text-zinc-700"
                    >
                      <option value="available">Disponible</option>
                      <option value="in_route">En Ruta</option>
                      <option value="maintenance">Mantenimiento</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Registrar Vehículo"
      >
        <form onSubmit={handleCreate} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Patente / Placa</label>
              <input
                required
                placeholder="ABCD-12"
                value={form.plate}
                onChange={(e) => setForm({ ...form, plate: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Tipo</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                <option value="Camión">Camión</option>
                <option value="Furgón">Furgón</option>
                <option value="Furgón Frío">Furgón Frío</option>
                <option value="Camioneta">Camioneta</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Marca / Modelo</label>
            <input
              required
              value={form.brand_model}
              onChange={(e) => setForm({ ...form, brand_model: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Capacidad (kg)</label>
              <input
                type="number"
                min="100"
                required
                value={form.capacity_kg}
                onChange={(e) => setForm({ ...form, capacity_kg: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Conductor asignado</label>
              <input
                value={form.driver_name}
                onChange={(e) => setForm({ ...form, driver_name: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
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
              Guardar Unidad
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
