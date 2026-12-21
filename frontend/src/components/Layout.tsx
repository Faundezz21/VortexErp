import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Box,
  Building2,
  CarFront,
  ExternalLink,
  FileCode2,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PackageCheck,
  Plus,
  Search,
  ShoppingCart,
  Sun,
  Truck,
  Users,
  Wallet,
  Warehouse as WarehouseIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import VortexLogo from './VortexLogo';

const navGroups = [
  {
    title: 'Operación',
    items: [
      { to: '/', label: 'Resumen', icon: LayoutDashboard },
      { to: '/products', label: 'Inventario & Lotes', icon: Box },
      { to: '/categories', label: 'Categorías', icon: FolderTree },
      { to: '/warehouses', label: 'Bodegas & Traslados', icon: WarehouseIcon },
      { to: '/kardex', label: 'Kardex', icon: Activity },
    ],
  },
  {
    title: 'Logística & Comercial',
    items: [
      { to: '/sales', label: 'Despachos / Ventas', icon: ShoppingCart },
      { to: '/shipments', label: 'Guías de Envío', icon: Truck },
      { to: '/fleet', label: 'Flota de Vehículos', icon: CarFront },
      { to: '/purchases', label: 'Órdenes de Compra', icon: PackageCheck },
    ],
  },
  {
    title: 'Finanzas & Admin',
    items: [
      { to: '/treasury', label: 'Tesorería & Pagos', icon: Wallet },
      { to: '/partners', label: 'Clientes & Proveedores', icon: Building2 },
      { to: '/reports', label: 'Reportes', icon: BarChart3 },
      { to: '/users', label: 'Usuarios', icon: Users },
    ],
  },
];

const routeTitles: Record<string, string> = {
  '/': 'Resumen de Operaciones',
  '/products': 'Inventario & Lotes',
  '/categories': 'Categorías de Productos',
  '/warehouses': 'Bodegas & Transferencias',
  '/kardex': 'Kardex de Bodega',
  '/sales': 'Despachos y Facturación',
  '/shipments': 'Guías de Despacho y Rutas',
  '/fleet': 'Flota de Vehículos',
  '/purchases': 'Órdenes de Compra',
  '/treasury': 'Tesorería, Cobros y Pagos',
  '/partners': 'Clientes y Proveedores',
  '/reports': 'Reportes y Valorización',
  '/users': 'Usuarios y Permisos',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickSearch.trim()) {
      navigate(`/products?q=${encodeURIComponent(quickSearch.trim())}`);
      setQuickSearch('');
    }
  };

  const apiDocsUrl =
    (import.meta.env.VITE_API_DOCS_URL as string | undefined) ||
    'http://127.0.0.1:8000/api/documentation';

  const SidebarContent = () => (
    <div className="flex h-full flex-col border-r border-zinc-200 bg-zinc-50 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="flex h-12 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
        <VortexLogo size="sm" />
        <button
          onClick={() => setSidebarOpen(false)}
          className="rounded p-1 text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
        {navGroups.map((group) => (
          <div key={group.title}>
            <div className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              {group.title}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-white text-zinc-950 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-800 dark:text-white dark:ring-zinc-700'
                          : 'text-zinc-600 hover:translate-x-0.5 hover:bg-zinc-200/50 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
                      }`
                    }
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 stroke-[1.75]" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}

        <div>
          <div className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Referencia
          </div>
          <a
            href={apiDocsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] font-medium text-zinc-600 transition-colors hover:bg-zinc-200/40 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
          >
            <span className="flex items-center gap-2.5">
              <FileCode2 className="h-3.5 w-3.5 shrink-0 stroke-[1.75]" />
              API Swagger
            </span>
            <ExternalLink className="h-3 w-3 text-zinc-400" />
          </a>
        </div>
      </nav>

      <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
        <div className="mb-2 px-1">
          <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">{user?.name}</p>
          <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
            {user?.email} · <span className="uppercase">{user?.role}</span>
          </p>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Salir
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <aside className="hidden w-56 shrink-0 lg:block">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-zinc-950/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-56 bg-white dark:bg-zinc-950">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-950 lg:px-6">
          <div className="flex flex-1 items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded p-1 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h2 className="hidden text-sm font-semibold text-zinc-900 dark:text-zinc-100 sm:block">
              {routeTitles[location.pathname] || 'VortexERP'}
            </h2>
            <form onSubmit={handleQuickSearch} className="relative hidden max-w-xs flex-1 md:block">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-400" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Buscar SKU, producto o lote..."
                className="w-full rounded-md border border-zinc-200 bg-zinc-50/70 py-1 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden text-xs text-zinc-400 dark:text-zinc-500 sm:inline">
              CD-01 · Central
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="rounded-md border border-zinc-200 bg-white p-1.5 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            <Link
              to="/sales"
              className="inline-flex items-center gap-1 rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Plus className="h-3.5 w-3.5" />
              Nuevo Despacho
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-zinc-100/60 p-4 dark:bg-zinc-900/40 lg:p-6">
          <div key={location.pathname} className="animate-page-enter mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>

        <footer className="flex h-10 shrink-0 items-center justify-between border-t border-zinc-200 bg-white px-4 text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 lg:px-6">
          <span>VortexERP</span>
          <a
            href="https://github.com/Faundezz21"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
            Desarrollado por Faundezz21
          </a>
        </footer>
      </div>
    </div>
  );
}
