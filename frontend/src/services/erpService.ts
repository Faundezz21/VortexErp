import api from '../lib/api';
import type {
  AuditLog,
  Category,
  Customer,
  DashboardData,
  InventoryValuationReport,
  PaginatedResponse,
  Payment,
  PaymentsResponse,
  Product,
  PurchaseOrder,
  SalesOrder,
  Shipment,
  StockMovement,
  Supplier,
  User,
  Vehicle,
  Warehouse,
  WarehouseTransfer,
} from '../types/erp';

export const erpService = {
  getDashboard: () => api.get<DashboardData>('/dashboard').then((r) => r.data),

  getCategories: () =>
    api.get<{ data: Category[] }>('/categories').then((r) => r.data.data),

  getWarehouses: () =>
    api.get<{ data: Warehouse[] }>('/warehouses').then((r) => r.data.data),

  getProducts: (search?: string) =>
    api
      .get<{ data: Product[] }>('/products', { params: { search: search || undefined } })
      .then((r) => r.data.data),

  createProduct: (payload: Record<string, unknown>) =>
    api.post<{ data: Product }>('/products', payload).then((r) => r.data.data),

  updateProduct: (id: number, payload: Record<string, unknown>) =>
    api.put<{ data: Product }>(`/products/${id}`, payload).then((r) => r.data.data),

  deleteProduct: (id: number) => api.delete(`/products/${id}`).then((r) => r.data),

  getStockMovements: (params?: { type?: string; date_from?: string; date_to?: string; page?: number; per_page?: number }) =>
    api.get<{ data: StockMovement[]; meta?: PaginatedResponse<StockMovement>['meta'] }>('/stock-movements', { params }).then((r) => r.data),

  adjustStock: (payload: Record<string, unknown>) =>
    api.post('/stock-movements/adjust', payload).then((r) => r.data),

  getPurchaseOrders: (params?: { status?: string; date_from?: string; date_to?: string; page?: number; per_page?: number }) =>
    api.get<{ data: PurchaseOrder[]; meta?: PaginatedResponse<PurchaseOrder>['meta'] }>('/purchase-orders', { params }).then((r) => r.data),

  createPurchaseOrder: (payload: Record<string, unknown>) =>
    api.post<{ data: PurchaseOrder }>('/purchase-orders', payload).then((r) => r.data.data),

  receivePurchaseOrder: (id: number) =>
    api.post<{ data: PurchaseOrder }>(`/purchase-orders/${id}/receive`).then((r) => r.data.data),

  getSalesOrders: (params?: { status?: string; date_from?: string; date_to?: string; page?: number; per_page?: number }) =>
    api.get<{ data: SalesOrder[]; meta?: PaginatedResponse<SalesOrder>['meta'] }>('/sales-orders', { params }).then((r) => r.data),

  createSalesOrder: (payload: Record<string, unknown>) =>
    api.post<{ data: SalesOrder }>('/sales-orders', payload).then((r) => r.data.data),

  getCustomers: () =>
    api.get<{ data: Customer[] }>('/customers').then((r) => r.data.data),

  createCustomer: (payload: Record<string, unknown>) =>
    api.post<{ data: Customer }>('/customers', payload).then((r) => r.data.data),

  updateCustomer: (id: number, payload: Record<string, unknown>) =>
    api.put<{ data: Customer }>(`/customers/${id}`, payload).then((r) => r.data.data),

  deleteCustomer: (id: number) => api.delete(`/customers/${id}`).then((r) => r.data),

  getSuppliers: () =>
    api.get<{ data: Supplier[] }>('/suppliers').then((r) => r.data.data),

  createSupplier: (payload: Record<string, unknown>) =>
    api.post<{ data: Supplier }>('/suppliers', payload).then((r) => r.data.data),

  updateSupplier: (id: number, payload: Record<string, unknown>) =>
    api.put<{ data: Supplier }>(`/suppliers/${id}`, payload).then((r) => r.data.data),

  deleteSupplier: (id: number) => api.delete(`/suppliers/${id}`).then((r) => r.data),

  getUsers: () => api.get<{ data: User[] }>('/users').then((r) => r.data.data),

  createUser: (payload: Record<string, unknown>) =>
    api.post<{ data: User }>('/users', payload).then((r) => r.data.data),

  updateUser: (id: number, payload: Record<string, unknown>) =>
    api.put<{ data: User }>(`/users/${id}`, payload).then((r) => r.data.data),

  createWarehouse: (payload: Record<string, unknown>) =>
    api.post<{ data: Warehouse }>('/warehouses', payload).then((r) => r.data.data),

  updateWarehouse: (id: number, payload: Record<string, unknown>) =>
    api.put<{ data: Warehouse }>(`/warehouses/${id}`, payload).then((r) => r.data.data),

  getWarehouseTransfers: () =>
    api.get<{ data: WarehouseTransfer[] }>('/warehouse-transfers').then((r) => r.data.data),

  createWarehouseTransfer: (payload: Record<string, unknown>) =>
    api.post<{ data: WarehouseTransfer }>('/warehouse-transfers', payload).then((r) => r.data.data),

  getShipments: () =>
    api.get<{ data: Shipment[] }>('/shipments').then((r) => r.data.data),

  createShipment: (payload: Record<string, unknown>) =>
    api.post<{ data: Shipment }>('/shipments', payload).then((r) => r.data.data),

  updateShipmentStatus: (id: number, status: Shipment['status']) =>
    api.patch<{ data: Shipment }>(`/shipments/${id}/status`, { status }).then((r) => r.data.data),

  getInventoryValuationReport: () =>
    api.get<InventoryValuationReport>('/reports/inventory-valuation').then((r) => r.data),

  createCategory: (payload: Record<string, unknown>) =>
    api.post<{ data: Category }>('/categories', payload).then((r) => r.data.data),

  updateCategory: (id: number, payload: Record<string, unknown>) =>
    api.put<{ data: Category }>(`/categories/${id}`, payload).then((r) => r.data.data),

  deleteCategory: (id: number) => api.delete(`/categories/${id}`).then((r) => r.data),

  getVehicles: () => api.get<{ data: Vehicle[] }>('/vehicles').then((r) => r.data.data),

  createVehicle: (payload: Record<string, unknown>) =>
    api.post<{ data: Vehicle }>('/vehicles', payload).then((r) => r.data.data),

  updateVehicleStatus: (id: number, status: Vehicle['status']) =>
    api.patch<{ data: Vehicle }>(`/vehicles/${id}/status`, { status }).then((r) => r.data.data),

  getPayments: (params?: { type?: string; date_from?: string; date_to?: string }) =>
    api
      .get<PaymentsResponse>('/payments', { params })
      .then((r) => r.data),

  createPayment: (payload: Record<string, unknown>) =>
    api.post<{ data: Payment }>('/payments', payload).then((r) => r.data.data),

  markPaymentPaid: (id: number) =>
    api.patch<{ data: Payment }>(`/payments/${id}/mark-paid`).then((r) => r.data.data),

  getAuditLogs: (params?: { action?: string; entity_type?: string; date_from?: string; date_to?: string; page?: number; per_page?: number }) =>
    api.get<PaginatedResponse<AuditLog>>('/audit-logs', { params }).then((r) => r.data),
};
