export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  dateOfBirth: string;
  lastVisit: string;
  createdAt: string;
  notes: string;
}

export interface Prescription {
  id: string;
  customerId: string;
  date: string;
  rightSphere: string;
  rightCylinder: string;
  rightAxis: string;
  leftSphere: string;
  leftCylinder: string;
  leftAxis: string;
  pd: string;
  add: string;
  notes: string;
}

export interface Appointment {
  id: string;
  customerId: string;
  customerName: string;
  date: string;
  time: string;
  type: 'Eye Exam' | 'Fitting' | 'Pickup' | 'Follow-up' | 'Consultation';
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  brand: string;
  category: 'Frames' | 'Lenses' | 'Accessories';
  sku: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  description: string;
}

export interface InvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: 'Cash' | 'Card' | 'UPI' | 'Insurance';
  paymentStatus: 'Paid' | 'Pending' | 'Overdue';
  date: string;
  notes: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  category?: string;
  dataReferenced?: string;
  timestamp: string;
}

export type Screen = 'dashboard' | 'customers' | 'appointments' | 'inventory' | 'sales' | 'assistant';
