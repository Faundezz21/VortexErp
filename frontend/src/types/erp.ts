export type UserRole = 'admin' | 'manager' | 'cashier' | 'viewer';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  phone: string | null;
  is_active: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  products_count?: number;
}

export interface Warehouse {
  id: number;
  code: string;
  name: string;
  address: string | null;
  is_default: boolean;
  is_active: boolean;
}

export interface InventoryBatch {
  id: number;
  product_id: number;
  warehouse_id: number;
  batch_number: string;
  expiration_date: string | null;
  quantity: number;
  cost_price: string;
  warehouse?: { id: number; name: string };
  product?: { id: number; sku: string; name: string };
}

export interface Product {
  id: number;
  category_id: number;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  unit: string;
  cost_price: string;
  sale_price: string;
  tax_rate: string;
  min_stock: number;
  track_batches: boolean;
  requires_prescription: boolean;
  is_active: boolean;
  total_stock: number;
  category?: { id: number; name: string };
  batches?: InventoryBatch[];
}

export interface Supplier {
  id: number;
  name: string;
  tax_id: string | null;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  payment_terms_days: number;
  is_active: boolean;
  purchase_orders_count?: number;
}

export interface Customer {
  id: number;
  name: string;
  tax_id: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  credit_limit: string;
  is_active: boolean;
  sales_orders_count?: number;
}

export interface StockMovement {
  id: number;
  product_id: number;
  warehouse_id: number;
  batch_id: number | null;
  user_id: number;
  type: 'in' | 'out' | 'adjustment' | 'purchase' | 'sale';
  quantity: number;
  balance_after: number;
  notes: string | null;
  created_at: string;
  product?: { id: number; sku: string; name: string };
  warehouse?: { id: number; name: string };
  batch?: { id: number; batch_number: string; expiration_date: string | null };
  user?: { id: number; name: string };
}

export interface PurchaseOrderItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_cost: string;
  tax_rate: string;
  subtotal: string;
  batch_number: string | null;
  expiration_date: string | null;
  product?: { id: number; sku: string; name: string };
}

export interface PurchaseOrder {
  id: number;
  order_number: string;
  supplier_id: number;
  warehouse_id: number;
  status: 'draft' | 'ordered' | 'received' | 'cancelled';
  subtotal: string;
  tax_amount: string;
  total: string;
  ordered_at: string | null;
  received_at: string | null;
  notes: string | null;
  supplier?: { id: number; name: string };
  warehouse?: { id: number; name: string };
  user?: { id: number; name: string };
  items?: PurchaseOrderItem[];
}

export interface SalesOrderItem {
  id: number;
  product_id: number;
  batch_id: number | null;
  quantity: number;
  unit_price: string;
  tax_rate: string;
  subtotal: string;
  product?: { id: number; sku: string; name: string };
}

export interface SalesOrder {
  id: number;
  invoice_number: string;
  customer_id: number | null;
  warehouse_id: number;
  status: 'pending' | 'completed' | 'cancelled';
  payment_method: 'cash' | 'card' | 'transfer' | 'credit';
  subtotal: string;
  tax_amount: string;
  discount_amount: string;
  total: string;
  sold_at: string | null;
  notes: string | null;
  customer?: { id: number; name: string; tax_id: string | null } | null;
  warehouse?: { id: number; name: string };
  user?: { id: number; name: string };
  items?: SalesOrderItem[];
}

export interface DashboardData {
  kpis: {
    total_sales: number;
    sales_count: number;
    total_purchases: number;
    pending_purchases: number;
    products_count: number;
    customers_count: number;
    suppliers_count: number;
    low_stock_count: number;
    expiring_batches_count: number;
  };
  low_stock_products: Array<{
    id: number;
    sku: string;
    name: string;
    total_stock: number;
    min_stock: number;
  }>;
  expiring_batches: InventoryBatch[];
  recent_movements: StockMovement[];
  recent_sales: SalesOrder[];
}

export interface WarehouseTransfer {
  id: number;
  transfer_number: string;
  from_warehouse_id: number;
  to_warehouse_id: number;
  product_id: number;
  quantity: number;
  status: string;
  notes: string | null;
  created_at: string;
  from_warehouse?: { id: number; code: string; name: string };
  to_warehouse?: { id: number; code: string; name: string };
  product?: { id: number; sku: string; name: string };
  user?: { id: number; name: string };
}

export interface Shipment {
  id: number;
  tracking_number: string;
  sales_order_id: number;
  warehouse_id: number;
  carrier: string;
  driver_name: string | null;
  vehicle_plate: string | null;
  destination_address: string;
  status: 'preparing' | 'in_transit' | 'delivered';
  dispatched_at: string | null;
  delivered_at: string | null;
  notes: string | null;
  sales_order?: {
    id: number;
    invoice_number: string;
    total: string;
    customer?: { id: number; name: string } | null;
  };
  warehouse?: { id: number; code: string; name: string };
}

export interface InventoryValuationReport {
  warehouses: Array<{
    id: number;
    code: string;
    name: string;
    total_units: number;
    total_cost_value: number;
  }>;
  products: Array<{
    id: number;
    sku: string;
    name: string;
    category: string | null;
    stock: number;
    cost_price: number;
    sale_price: number;
    cost_valuation: number;
    retail_valuation: number;
    potential_margin: number;
  }>;
  totals: {
    total_units: number;
    total_cost_valuation: number;
    total_retail_valuation: number;
  };
}

export interface Vehicle {
  id: number;
  plate: string;
  brand_model: string;
  type: string;
  capacity_kg: number;
  driver_name: string | null;
  status: 'available' | 'in_route' | 'maintenance';
}

export interface Payment {
  id: number;
  payment_number: string;
  type: 'receivable' | 'payable';
  party_name: string;
  reference_doc: string | null;
  amount: string;
  payment_method: string;
  status: 'pending' | 'paid';
  paid_at: string | null;
  notes: string | null;
  user?: { id: number; name: string };
}

export interface PaymentsResponse {
  data: Payment[];
  summary: {
    total_receivable: number;
    total_payable: number;
    net_flow: number;
    pending_count: number;
  };
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface AuditLog {
  id: number;
  user_id: number | null;
  action: string;
  entity_type: string;
  entity_id: number | null;
  description: string;
  ip_address: string | null;
  created_at: string;
  user?: { id: number; name: string; role: string } | null;
}
