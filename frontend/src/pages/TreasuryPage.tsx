import React, { useEffect, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { erpService } from '../services/erpService';
import Modal from '../components/ui/Modal';
import PageToolbar from '../components/ui/PageToolbar';
import StatusBadge from '../components/ui/StatusBadge';
import type { PaymentsResponse } from '../types/erp';

export default function TreasuryPage() {
  const [res, setRes] = useState<PaymentsResponse | null>(null);
  const [filterType, setFilterType] = useState<string>('');
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    type: 'receivable' as 'receivable' | 'payable',
    party_name: '',
    reference_doc: '',
    amount: '',
    payment_method: 'transfer',
    status: 'paid' as 'paid' | 'pending',
    notes: '',
  });

  const loadData = async () => {
    setRes(await erpService.getPayments({ type: filterType || undefined }));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterType]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await erpService.createPayment({
      ...form,
      amount: Number(form.amount),
    });
    setShowModal(false);
    setForm({
      type: 'receivable',
      party_name: '',
      reference_doc: '',
      amount: '',
      payment_method: 'transfer',
      status: 'paid',
      notes: '',
    });
    loadData();
  };

  const markPaid = async (id: number) => {
    await erpService.markPaymentPaid(id);
    loadData();
  };

  return (
    <div className="space-y-4">
      {res && (
        <div className="grid grid-cols-2 divide-y divide-zinc-200 rounded-md border border-zinc-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="p-4">
            <div className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              Cobros Recibidos
            </div>
            <div className="mt-1 text-xl font-semibold tabular-nums text-emerald-700">
              ${res.summary.total_receivable.toFixed(2)}
            </div>
          </div>
          <div className="p-4">
            <div className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              Pagos Realizados
            </div>
            <div className="mt-1 text-xl font-semibold tabular-nums text-zinc-950">
              ${res.summary.total_payable.toFixed(2)}
            </div>
          </div>
          <div className="p-4">
            <div className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              Flujo Neto
            </div>
            <div className="mt-1 text-xl font-semibold tabular-nums text-zinc-950">
              ${res.summary.net_flow.toFixed(2)}
            </div>
          </div>
          <div className="p-4">
            <div className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              Pendientes
            </div>
            <div className="mt-1 text-xl font-semibold tabular-nums text-amber-700">
              {res.summary.pending_count}
            </div>
          </div>
        </div>
      )}

      <PageToolbar
        left={
          <div className="inline-flex rounded-md border border-zinc-200 bg-white p-0.5">
            {[
              { value: '', label: 'Todos' },
              { value: 'receivable', label: 'Por Cobrar / Ingresos' },
              { value: 'payable', label: 'Por Pagar / Egresos' },
            ].map((t) => (
              <button
                key={t.value}
                onClick={() => setFilterType(t.value)}
                className={`rounded px-3 py-1 text-xs font-medium transition ${
                  filterType === t.value
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        }
        right={
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Registrar Movimiento
          </button>
        }
      />

      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Comprobante</th>
                <th className="px-4 py-2.5">Tipo</th>
                <th className="px-4 py-2.5">Contraparte</th>
                <th className="px-4 py-2.5">Ref.</th>
                <th className="px-4 py-2.5">Estado</th>
                <th className="px-4 py-2.5 text-right">Monto</th>
                <th className="px-4 py-2.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {(res?.data || []).map((p) => (
                <tr key={p.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-2.5 font-mono font-medium text-zinc-900">
                    {p.payment_number}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-600">
                    {p.type === 'receivable' ? 'Cobro' : 'Pago'}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-zinc-900">{p.party_name}</td>
                  <td className="px-4 py-2.5 font-mono text-zinc-500">
                    {p.reference_doc || '—'}
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge
                      label={p.status === 'paid' ? 'Liquidado' : 'Pendiente'}
                      tone={p.status === 'paid' ? 'success' : 'warning'}
                    />
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right font-semibold tabular-nums ${
                      p.type === 'receivable' ? 'text-emerald-700' : 'text-zinc-900'
                    }`}
                  >
                    {p.type === 'receivable' ? '+' : '-'}${Number(p.amount).toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {p.status === 'pending' && (
                      <button
                        onClick={() => markPaid(p.id)}
                        className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50"
                      >
                        <Check className="h-3 w-3 text-emerald-600" />
                        Liquidar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Registrar Cobro o Pago"
      >
        <form onSubmit={handleCreate} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Tipo</label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value as 'receivable' | 'payable' })
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                <option value="receivable">Cobro a Cliente</option>
                <option value="payable">Pago a Proveedor</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Estado</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as 'paid' | 'pending' })
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              >
                <option value="paid">Liquidado</option>
                <option value="pending">Pendiente</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">
              Cliente / Proveedor
            </label>
            <input
              required
              value={form.party_name}
              onChange={(e) => setForm({ ...form, party_name: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-zinc-700">Monto ($)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-700">
                Doc. Referencia
              </label>
              <input
                placeholder="FAC-..."
                value={form.reference_doc}
                onChange={(e) => setForm({ ...form, reference_doc: e.target.value })}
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
              Guardar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
