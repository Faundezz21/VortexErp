import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { erpService } from '../services/erpService';
import Modal from '../components/ui/Modal';
import PageToolbar from '../components/ui/PageToolbar';
import StatusBadge from '../components/ui/StatusBadge';
import type { User, UserRole } from '../types/erp';

const roleLabels: Record<UserRole, string> = {
  admin: 'Administrador',
  manager: 'Gerente Logística',
  cashier: 'Operador',
  viewer: 'Consulta',
};

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'cashier' as UserRole,
    phone: '',
  });

  const loadUsers = async () => {
    setUsers(await erpService.getUsers());
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await erpService.createUser(form);
    setShowModal(false);
    setForm({ name: '', email: '', password: '', role: 'cashier', phone: '' });
    loadUsers();
  };

  const toggleActive = async (u: User) => {
    await erpService.updateUser(u.id, { is_active: !u.is_active });
    loadUsers();
  };

  return (
    <div className="space-y-4">
      <PageToolbar
        left={
          <span className="text-xs text-zinc-500">
            {users.length} cuentas registradas en el sistema
          </span>
        }
        right={
          currentUser?.role === 'admin' && (
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Nuevo Usuario
            </button>
          )
        }
      />

      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-4 py-2.5">Usuario</th>
              <th className="px-4 py-2.5">Correo</th>
              <th className="px-4 py-2.5">Rol</th>
              <th className="px-4 py-2.5">Estado</th>
              {currentUser?.role === 'admin' && (
                <th className="px-4 py-2.5 text-right">Acciones</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-zinc-50/70">
                <td className="px-4 py-2.5 font-medium text-zinc-900">{u.name}</td>
                <td className="px-4 py-2.5 text-zinc-600">{u.email}</td>
                <td className="px-4 py-2.5 text-zinc-700">
                  {roleLabels[u.role] || u.role}
                </td>
                <td className="px-4 py-2.5">
                  <StatusBadge
                    label={u.is_active ? 'Activo' : 'Inactivo'}
                    tone={u.is_active ? 'success' : 'neutral'}
                  />
                </td>
                {currentUser?.role === 'admin' && (
                  <td className="px-4 py-2.5 text-right">
                    {u.id !== currentUser.id && (
                      <button
                        onClick={() => toggleActive(u)}
                        className="rounded border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50"
                      >
                        {u.is_active ? 'Desactivar' : 'Activar'}
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Crear Usuario"
        subtitle="Asigna credenciales y nivel de acceso"
      >
        <form onSubmit={handleCreate} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Nombre completo</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Correo</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Contraseña</label>
            <input
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-700">Rol</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
              className="w-full rounded-md border border-zinc-300 px-3 py-1.5 text-sm focus:border-zinc-900 focus:outline-none"
            >
              <option value="admin">Administrador</option>
              <option value="manager">Gerente Logística</option>
              <option value="cashier">Operador</option>
              <option value="viewer">Consulta</option>
            </select>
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
