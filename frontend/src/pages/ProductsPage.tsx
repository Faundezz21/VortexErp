import React, { useEffect, useState } from 'react';
import { Layers, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { erpService } from '../services/erpService';
import Modal from '../components/ui/Modal';
import PageToolbar from '../components/ui/PageToolbar';
import StatusBadge from '../components/ui/StatusBadge';
import type { Category, Product } from '../types/erp';

const emptyForm = {
  category_id: '',
  sku: '',
  barcode: '',
  name: '',
  unit: 'unit',
  cost_price: '',
  sale_price: '',
  tax_rate: '19',
  min_stock: '10',
  track_batches: true,
  requires_prescription: false,
};

export default function ProductsPage() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const loadData = async () => {
    const [prods, cats] = await Promise.all([
      erpService.getProducts(search),
      erpService.getCategories(),
    ]);
    setProducts(prods);
    setCategories(cats);
    if (!form.category_id && cats.length > 0) {
      setForm((f) => ({ ...f, category_id: String(cats[0].id) }));
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      category_id: categories[0] ? String(categories[0].id) : '',
    });
    setShowFormModal(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      category_id: String(p.category_id),
      sku: p.sku,
      barcode: p.barcode || '',
      name: p.name,
      unit: p.unit,
      cost_price: String(p.cost_price),
      sale_price: String(p.sale_price),
      tax_rate: String(p.tax_rate),
      min_stock: String(p.min_stock),
      track_batches: p.track_batches,
      requires_prescription: p.requires_prescription,
    });
    setShowFormModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      category_id: Number(form.category_id),
      cost_price: Number(form.cost_price),
      sale_price: Number(form.sale_price),
      tax_rate: Number(form.tax_rate),
      min_stock: Number(form.min_stock),
    };
    if (editingId) {
      await erpService.updateProduct(editingId, payload);
    } else {
      await erpService.createProduct(payload);
    }
    setShowFormModal(false);
    loadData();
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`¿Eliminar o desactivar "${p.name}"?`)) return;
    await erpService.deleteProduct(p.id);
    loadData();
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        left={
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-2 h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, SKU o código..."
              className="w-full rounded-md border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-xs focus:border-zinc-900 focus:outline-none"
            />
          </div>
        }
        right={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Nuevo Producto
          </button>
        }
      />

      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">SKU / Producto</th>
                <th className="px-4 py-2.5">Categoría</th>
                <th className="px-4 py-2.5 text-right">Costo</th>
                <th className="px-4 py-2.5 text-right">Precio</th>
                <th className="px-4 py-2.5">Stock</th>
                <th className="px-4 py-2.5">Control</th>
                <th className="px-4 py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {products.map((p) => {
                const lowStock = p.total_stock <= p.min_stock;
                return (
                  <tr key={p.id} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-zinc-900">{p.name}</div>
                      <div className="font-mono text-[11px] text-zinc-400">
                        {p.sku} {p.barcode ? `· ${p.barcode}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-zinc-600">{p.category?.name}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-zinc-600">
                      ${Number(p.cost_price).toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-medium tabular-nums text-zinc-900">
                      ${Number(p.sale_price).toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge
                        label={`${p.total_stock} ${p.unit}`}
                        tone={lowStock ? 'danger' : 'success'}
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1">
                        {p.track_batches && (
                          <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                            FEFO
                          </span>
                        )}
                        {p.requires_prescription && (
                          <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                            Carga Especial
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setSelectedProduct(p)}
                          title="Ver lotes"
                          className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50"
                        >
                          <Layers className="h-3 w-3" />
                          {p.batches?.length || 0}
                        </button>
                        <button
                          onClick={() => openEdit(p)}
                          title="Editar"
                          className="rounded border border-zinc-200 bg-white p-1 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          title="Eliminar / Desactivar"
                          className="rounded border border-zinc-200 bg-white p-1 text-zinc-500 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3 w-3" />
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

      <Modal
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct ? `Lotes · ${selectedProduct.name}` : 'Lotes'}
        subtitle={selectedProduct ? `SKU: ${selectedProduct.sku}` : undefined}
      >
        {!selectedProduct?.batches || selectedProduct.batches.length === 0 ? (
          <p className="text-xs text-zinc-500">Sin lotes con stock disponible.</p>
        ) : (
          <div className="divide-y divide-zinc-100">
            {selectedProduct.batches.map((b) => (
              <div key={b.id} className="flex items-center justify-between py-2 text-xs">
                <div>
                  <div className="font-mono font-medium text-zinc-900">{b.batch_number}</div>
                  <div className="text-[11px] text-zinc-400">
                    Vence: {b.expiration_date || 'Sin vencimiento'}
                  </div>
                </div>
                <span className="font-semibold tabular-nums text-zinc-900">
                  {b.quantity} uds
                </span>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <Modal
        open={showFormModal}
        onClose={() => setShowFormModal(false)}
        title={editingId ? 'Editar Producto' : 'Nuevo Producto'}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3 text-xs">
          <div className="col-span-2">
            <label className="mb-1 block font-medium text-zinc-700">Nombre</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">SKU</label>
            <input
              required
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Categoría</label>
            <select
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Costo ($)</label>
            <input
              type="number"
              step="0.01"
              required
              value={form.cost_price}
              onChange={(e) => setForm({ ...form, cost_price: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Precio Venta ($)</label>
            <input
              type="number"
              step="0.01"
              required
              value={form.sale_price}
              onChange={(e) => setForm({ ...form, sale_price: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Stock Mínimo</label>
            <input
              type="number"
              required
              value={form.min_stock}
              onChange={(e) => setForm({ ...form, min_stock: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">IVA (%)</label>
            <input
              type="number"
              step="0.01"
              value={form.tax_rate}
              onChange={(e) => setForm({ ...form, tax_rate: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div className="col-span-2 flex items-center gap-6 pt-1">
            <label className="flex items-center gap-2 text-zinc-700">
              <input
                type="checkbox"
                checked={form.track_batches}
                onChange={(e) => setForm({ ...form, track_batches: e.target.checked })}
              />
              Controlar por Lotes (FEFO)
            </label>
            <label className="flex items-center gap-2 text-zinc-700">
              <input
                type="checkbox"
                checked={form.requires_prescription}
                onChange={(e) =>
                  setForm({ ...form, requires_prescription: e.target.checked })
                }
              />
              Carga Especial / Cadena de Frío
            </label>
          </div>
          <div className="col-span-2 flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowFormModal(false)}
              className="rounded-md border border-zinc-200 px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-zinc-900 px-3.5 py-1.5 font-medium text-white hover:bg-zinc-800"
            >
              {editingId ? 'Actualizar' : 'Guardar Producto'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
