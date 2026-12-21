import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { erpService } from '../services/erpService';
import Modal from '../components/ui/Modal';
import PageToolbar from '../components/ui/PageToolbar';
import type { Customer, Supplier } from '../types/erp';

export default function PartnersPage() {
  const [tab, setTab] = useState<'customers' | 'suppliers'>('customers');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    name: '',
    tax_id: '',
    contact_name: '',
    email: '',
    phone: '',
    address: '',
    credit_limit: '0',
    payment_terms_days: '30',
  });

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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'customers') {
      await erpService.createCustomer({
        name: form.name,
        tax_id: form.tax_id || null,
        email: form.email || null,
        phone: form.phone || null,
        address: form.address || null,
        credit_limit: Number(form.credit_limit),
      });
    } else {
      await erpService.createSupplier({
        name: form.name,
        tax_id: form.tax_id || null,
        contact_name: form.contact_name || null,
        email: form.email || null,
        phone: form.phone || null,
        address: form.address || null,
        payment_terms_days: Number(form.payment_terms_days),
      });
    }
    setShowModal(false);
    setForm({
      name: '',
      tax_id: '',
      contact_name: '',
      email: '',
      phone: '',
      address: '',
      credit_limit: '0',
      payment_terms_days: '30',
    });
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
            onClick={() => setShowModal(true)}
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
        title={`Nuevo ${tab === 'customers' ? 'Cliente' : 'Proveedor'}`}
      >
        <form onSubmit={handleCreate} className="space-y-3 text-xs">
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
              Guardar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
