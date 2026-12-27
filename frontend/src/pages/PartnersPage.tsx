import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { erpService } from '../services/erpService';
import Modal from '../components/ui/Modal';
import PageToolbar from '../components/ui/PageToolbar';
import type { Customer, Supplier } from '../types/erp';

const emptyForm = {
  name: '',
  tax_id: '',
  contact_name: '',
  email: '',
  phone: '',
  address: '',
  credit_limit: '0',
  payment_terms_days: '30',
};

export default function PartnersPage() {
  const [tab, setTab] = useState<'customers' | 'suppliers'>('customers');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const loadData = async () => {
    const [custs, sups] = await Promise.all([
      erpService.getCustomers(),
      erpService.getSuppliers(),
    ]);
    setCustomers(custs);
    setSuppliers(sups);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditCustomer = (c: Customer) => {
    setEditingId(c.id);
    setForm({
      ...emptyForm,
      name: c.name,
      tax_id: c.tax_id || '',
      email: c.email || '',
      phone: c.phone || '',
      address: c.address || '',
      credit_limit: String(c.credit_limit),
    });
    setShowModal(true);
  };

  const openEditSupplier = (s: Supplier) => {
    setEditingId(s.id);
    setForm({
      ...emptyForm,
      name: s.name,
      tax_id: s.tax_id || '',
      contact_name: s.contact_name || '',
      email: s.email || '',
      phone: s.phone || '',
      address: s.address || '',
      payment_terms_days: String(s.payment_terms_days),
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'customers') {
      const payload = {
        name: form.name,
        tax_id: form.tax_id || null,
        email: form.email || null,
        phone: form.phone || null,
        address: form.address || null,
        credit_limit: Number(form.credit_limit),
      };
      if (editingId) {
        await erpService.updateCustomer(editingId, payload);
      } else {
        await erpService.createCustomer(payload);
      }
    } else {
      const payload = {
        name: form.name,
        tax_id: form.tax_id || null,
        contact_name: form.contact_name || null,
        email: form.email || null,
        phone: form.phone || null,
        address: form.address || null,
        payment_terms_days: Number(form.payment_terms_days),
      };
      if (editingId) {
        await erpService.updateSupplier(editingId, payload);
      } else {
        await erpService.createSupplier(payload);
      }
    }
    setShowModal(false);
    loadData();
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`¿Eliminar o desactivar "${name}"?`)) return;
    if (tab === 'customers') {
      await erpService.deleteCustomer(id);
    } else {
      await erpService.deleteSupplier(id);
    }
    loadData();
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        left={
          <div className="inline-flex rounded-md border border-zinc-200 bg-white p-0.5">
            <button
              onClick={() => setTab('customers')}
              className={`rounded px-3 py-1 text-xs font-medium transition ${
                tab === 'customers'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              Clientes ({customers.length})
            </button>
            <button
              onClick={() => setTab('suppliers')}
              className={`rounded px-3 py-1 text-xs font-medium transition ${
                tab === 'suppliers'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              Proveedores ({suppliers.length})
            </button>
          </div>
        }
        right={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Nuevo {tab === 'customers' ? 'Cliente' : 'Proveedor'}
          </button>
        }
      />

      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          {tab === 'customers' ? (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-4 py-2.5">Razón Social</th>
                  <th className="px-4 py-2.5">RUT / NIT</th>
                  <th className="px-4 py-2.5">Contacto</th>
                  <th className="px-4 py-2.5 text-right">Límite Crédito</th>
                  <th className="px-4 py-2.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-2.5 font-medium text-zinc-900">{c.name}</td>
                    <td className="px-4 py-2.5 font-mono text-zinc-600">{c.tax_id || '—'}</td>
                    <td className="px-4 py-2.5 text-zinc-500">
                      {c.email} · {c.phone}
                    </td>
                    <td className="px-4 py-2.5 text-right font-medium tabular-nums text-zinc-900">
                      ${Number(c.credit_limit).toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditCustomer(c)}
                          className="rounded border border-zinc-200 bg-white p-1 text-zinc-600 hover:bg-zinc-50"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(c.id, c.name)}
                          className="rounded border border-zinc-200 bg-white p-1 text-zinc-500 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-4 py-2.5">Proveedor</th>
                  <th className="px-4 py-2.5">RUT / NIT</th>
                  <th className="px-4 py-2.5">Ejecutivo</th>
                  <th className="px-4 py-2.5 text-right">Plazo Pago</th>
                  <th className="px-4 py-2.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {suppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-2.5 font-medium text-zinc-900">{s.name}</td>
                    <td className="px-4 py-2.5 font-mono text-zinc-600">{s.tax_id || '—'}</td>
                    <td className="px-4 py-2.5 text-zinc-500">
                      {s.contact_name} · {s.email}
                    </td>
                    <td className="px-4 py-2.5 text-right font-medium tabular-nums text-zinc-900">
                      {s.payment_terms_days} días
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditSupplier(s)}
                          className="rounded border border-zinc-200 bg-white p-1 text-zinc-600 hover:bg-zinc-50"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(s.id, s.name)}
                          className="rounded border border-zinc-200 bg-white p-1 text-zinc-500 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={`${editingId ? 'Editar' : 'Nuevo'} ${tab === 'customers' ? 'Cliente' : 'Proveedor'}`}
      >
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Razón Social</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-700">RUT / NIT</label>
              <input
                value={form.tax_id}
                onChange={(e) => setForm({ ...form, tax_id: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Teléfono</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Correo</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          {tab === 'customers' ? (
            <div>
              <label className="mb-1 block font-medium text-zinc-700">
                Límite de Crédito ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={form.credit_limit}
                onChange={(e) => setForm({ ...form, credit_limit: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block font-medium text-zinc-700">
                Plazo de Pago (días)
              </label>
              <input
                type="number"
                value={form.payment_terms_days}
                onChange={(e) => setForm({ ...form, payment_terms_days: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
          )}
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
              {editingId ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
