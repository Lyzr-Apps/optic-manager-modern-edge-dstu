'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { RiAddLine, RiDeleteBinLine, RiSearchLine, RiFileList3Line, RiCheckLine } from 'react-icons/ri';
import type { Customer, InventoryItem, Invoice, InvoiceItem } from './types';

interface SalesProps {
  customers: Customer[];
  inventory: InventoryItem[];
  invoices: Invoice[];
  onAddInvoice: (invoice: Invoice) => void;
  onUpdateInvoice: (id: string, updates: Partial<Invoice>) => void;
}

function generateId(): string {
  return 'inv_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function getPaymentStatusColor(status: string): string {
  switch (status) {
    case 'Paid': return 'bg-emerald-900/30 text-emerald-400 border-emerald-700/50';
    case 'Pending': return 'bg-amber-900/30 text-amber-400 border-amber-700/50';
    case 'Overdue': return 'bg-red-900/30 text-red-400 border-red-700/50';
    default: return 'bg-muted text-muted-foreground';
  }
}

export default function Sales({ customers, inventory, invoices, onAddInvoice, onUpdateInvoice }: SalesProps) {
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [lineItems, setLineItems] = useState<InvoiceItem[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [discount, setDiscount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<Invoice['paymentMethod']>('Cash');
  const [invoiceNotes, setInvoiceNotes] = useState('');
  const [feedback, setFeedback] = useState('');
  const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null);
  const [showProductDropdown, setShowProductDropdown] = useState(false);

  const filteredCustomers = useMemo(() => {
    if (!Array.isArray(customers)) return [];
    if (!customerSearch.trim()) return customers;
    const q = customerSearch.toLowerCase();
    return customers.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q));
  }, [customers, customerSearch]);

  const filteredProducts = useMemo(() => {
    if (!Array.isArray(inventory)) return [];
    if (!productSearch.trim()) return inventory.filter((p) => p.stock > 0);
    const q = productSearch.toLowerCase();
    return inventory.filter((p) => p.stock > 0 && (p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)));
  }, [inventory, productSearch]);

  const subtotal = lineItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice - item.discount), 0);
  const taxRate = 0.18;
  const tax = Math.round(subtotal * taxRate);
  const discountAmount = parseFloat(discount) || 0;
  const total = subtotal + tax - discountAmount;

  const addProductToInvoice = (product: InventoryItem) => {
    const existing = lineItems.find((li) => li.productId === product.id);
    if (existing) {
      setLineItems((prev) =>
        prev.map((li) => li.productId === product.id ? { ...li, quantity: li.quantity + 1 } : li)
      );
    } else {
      setLineItems((prev) => [...prev, {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitPrice: product.price,
        discount: 0,
      }]);
    }
    setProductSearch('');
    setShowProductDropdown(false);
  };

  const updateLineItem = (productId: string, field: keyof InvoiceItem, value: number) => {
    setLineItems((prev) =>
      prev.map((li) => li.productId === productId ? { ...li, [field]: value } : li)
    );
  };

  const removeLineItem = (productId: string) => {
    setLineItems((prev) => prev.filter((li) => li.productId !== productId));
  };

  const handleGenerateInvoice = () => {
    if (!selectedCustomerId) {
      setFeedback('Please select a customer.');
      return;
    }
    if (lineItems.length === 0) {
      setFeedback('Please add at least one item.');
      return;
    }
    const customer = Array.isArray(customers) ? customers.find((c) => c.id === selectedCustomerId) : null;
    const invoiceNumber = `OV-${new Date().getFullYear()}-${String((invoices?.length ?? 0) + 1).padStart(3, '0')}`;
    const invoice: Invoice = {
      id: generateId(),
      invoiceNumber,
      customerId: selectedCustomerId,
      customerName: customer?.name ?? 'Unknown',
      items: lineItems,
      subtotal,
      tax,
      discount: discountAmount,
      total,
      paymentMethod,
      paymentStatus: 'Pending',
      date: new Date().toISOString().split('T')[0],
      notes: invoiceNotes,
    };
    onAddInvoice(invoice);
    setSelectedCustomerId('');
    setCustomerSearch('');
    setLineItems([]);
    setDiscount('0');
    setPaymentMethod('Cash');
    setInvoiceNotes('');
    setFeedback('Invoice generated successfully.');
    setTimeout(() => setFeedback(''), 3000);
  };

  const sortedInvoices = useMemo(() => {
    if (!Array.isArray(invoices)) return [];
    return [...invoices].sort((a, b) => b.date.localeCompare(a.date));
  }, [invoices]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-serif text-2xl font-bold text-foreground">Sales & Billing</h2>
        <p className="text-sm text-muted-foreground font-sans mt-1">Create invoices and track payments</p>
      </div>

      {feedback && (
        <div className={`text-sm font-sans px-4 py-2 rounded-lg ${feedback.includes('select') || feedback.includes('add at least') ? 'bg-red-900/20 text-red-400' : 'bg-emerald-900/20 text-emerald-400'}`}>
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Create Invoice - Left */}
        <div className="xl:col-span-3">
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-lg text-foreground">Create Invoice</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Customer Selection */}
              <div>
                <Label className="text-xs text-muted-foreground font-sans">Customer *</Label>
                <div className="relative">
                  <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={customerSearch} onChange={(e) => { setCustomerSearch(e.target.value); setSelectedCustomerId(''); }} placeholder="Search customer..." className="pl-9 bg-input border-border text-foreground font-sans text-sm" />
                </div>
                {customerSearch && !selectedCustomerId && (
                  <div className="max-h-28 overflow-y-auto rounded-lg border border-border bg-popover mt-1">
                    {filteredCustomers.map((c) => (
                      <button key={c.id} onClick={() => { setSelectedCustomerId(c.id); setCustomerSearch(c.name); }} className="w-full text-left px-3 py-2 text-sm font-sans hover:bg-secondary/50 text-foreground">
                        {c.name} - {c.phone}
                      </button>
                    ))}
                    {filteredCustomers.length === 0 && <p className="text-xs text-muted-foreground p-3 font-sans">No customers found</p>}
                  </div>
                )}
              </div>

              {/* Line Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-xs text-muted-foreground font-sans uppercase tracking-wider">Line Items</Label>
                  <div className="relative">
                    <Button size="sm" variant="outline" onClick={() => setShowProductDropdown(!showProductDropdown)} className="text-xs font-sans border-border text-foreground hover:bg-muted">
                      <RiAddLine className="w-3 h-3 mr-1" /> Add Product
                    </Button>
                  </div>
                </div>

                {showProductDropdown && (
                  <div className="mb-3 p-3 rounded-lg border border-border bg-secondary/30">
                    <Input value={productSearch} onChange={(e) => setProductSearch(e.target.value)} placeholder="Search products..." className="bg-input border-border text-foreground font-sans text-sm mb-2" />
                    <div className="max-h-32 overflow-y-auto space-y-1">
                      {filteredProducts.map((p) => (
                        <button key={p.id} onClick={() => addProductToInvoice(p)} className="w-full text-left px-3 py-2 text-sm font-sans hover:bg-secondary/50 text-foreground rounded flex justify-between">
                          <span>{p.brand} - {p.name}</span>
                          <span className="text-muted-foreground">Rs. {p.price.toLocaleString('en-IN')}</span>
                        </button>
                      ))}
                      {filteredProducts.length === 0 && <p className="text-xs text-muted-foreground p-2 font-sans">No products found</p>}
                    </div>
                  </div>
                )}

                {lineItems.length === 0 ? (
                  <div className="text-center py-6 border border-dashed border-border rounded-lg">
                    <p className="text-sm text-muted-foreground font-sans">No items added yet. Click &quot;Add Product&quot; to start.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="grid grid-cols-12 gap-2 text-[10px] text-muted-foreground font-sans uppercase tracking-wider px-2">
                      <div className="col-span-4">Product</div>
                      <div className="col-span-2 text-center">Qty</div>
                      <div className="col-span-2 text-right">Price</div>
                      <div className="col-span-2 text-right">Disc</div>
                      <div className="col-span-1 text-right">Total</div>
                      <div className="col-span-1"></div>
                    </div>
                    {lineItems.map((item) => (
                      <div key={item.productId} className="grid grid-cols-12 gap-2 items-center p-2 rounded-lg bg-secondary/30 border border-border/50">
                        <div className="col-span-4">
                          <p className="text-sm font-sans text-foreground truncate">{item.productName}</p>
                        </div>
                        <div className="col-span-2">
                          <Input type="number" min="1" value={item.quantity} onChange={(e) => updateLineItem(item.productId, 'quantity', parseInt(e.target.value) || 1)} className="bg-input border-border text-foreground font-sans text-xs text-center h-8" />
                        </div>
                        <div className="col-span-2 text-right">
                          <p className="text-xs font-sans text-foreground">Rs. {item.unitPrice.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="col-span-2">
                          <Input type="number" min="0" value={item.discount} onChange={(e) => updateLineItem(item.productId, 'discount', parseFloat(e.target.value) || 0)} className="bg-input border-border text-foreground font-sans text-xs text-right h-8" />
                        </div>
                        <div className="col-span-1 text-right">
                          <p className="text-xs font-sans text-foreground font-semibold">Rs. {(item.quantity * item.unitPrice - item.discount).toLocaleString('en-IN')}</p>
                        </div>
                        <div className="col-span-1 text-right">
                          <button onClick={() => removeLineItem(item.productId)} className="text-red-400 hover:text-red-300 transition-colors">
                            <RiDeleteBinLine className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Separator className="bg-border" />

              {/* Summary */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-sans">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="text-foreground">Rs. {subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm font-sans">
                  <span className="text-muted-foreground">GST (18%)</span>
                  <span className="text-foreground">Rs. {tax.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between text-sm font-sans">
                  <span className="text-muted-foreground">Discount</span>
                  <Input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} className="bg-input border-border text-foreground font-sans text-xs text-right h-8 w-28" min="0" />
                </div>
                <Separator className="bg-border" />
                <div className="flex justify-between text-lg font-serif font-bold">
                  <span className="text-foreground">Total</span>
                  <span className="text-accent">Rs. {total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Payment & Notes */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground font-sans">Payment Method</Label>
                  <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as Invoice['paymentMethod'])}>
                    <SelectTrigger className="bg-input border-border text-foreground font-sans text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-popover border-border text-foreground">
                      <SelectItem value="Cash">Cash</SelectItem>
                      <SelectItem value="Card">Card</SelectItem>
                      <SelectItem value="UPI">UPI</SelectItem>
                      <SelectItem value="Insurance">Insurance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground font-sans">Notes</Label>
                  <Input value={invoiceNotes} onChange={(e) => setInvoiceNotes(e.target.value)} placeholder="Optional notes" className="bg-input border-border text-foreground font-sans text-sm" />
                </div>
              </div>

              <Button onClick={handleGenerateInvoice} className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-sans text-sm py-5">
                Generate Invoice
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Invoice History - Right */}
        <div className="xl:col-span-2">
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-lg text-foreground flex items-center gap-2">
                <RiFileList3Line className="w-5 h-5 text-accent" />
                Invoice History
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-320px)]">
                <div className="px-4 pb-4">
                  {sortedInvoices.length === 0 ? (
                    <p className="text-sm text-muted-foreground font-sans py-8 text-center">No invoices yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {sortedInvoices.map((inv) => (
                        <button
                          key={inv.id}
                          onClick={() => setViewInvoice(inv)}
                          className="w-full text-left p-3 rounded-lg bg-secondary/30 border border-border/50 hover:border-accent/40 transition-all"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-semibold text-foreground font-sans">{inv.invoiceNumber}</p>
                            <Badge className={`text-[10px] font-sans border ${getPaymentStatusColor(inv.paymentStatus)}`}>{inv.paymentStatus}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground font-sans">{inv.customerName}</p>
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-xs text-muted-foreground font-sans">{inv.date}</p>
                            <p className="text-sm font-semibold text-foreground font-sans">Rs. {inv.total.toLocaleString('en-IN')}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Invoice Detail Dialog */}
      {viewInvoice && (
        <Dialog open={!!viewInvoice} onOpenChange={() => setViewInvoice(null)}>
          <DialogContent className="bg-card border-border text-foreground max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">Invoice {viewInvoice.invoiceNumber}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 font-sans">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-foreground font-semibold">{viewInvoice.customerName}</p>
                  <p className="text-xs text-muted-foreground">{viewInvoice.date}</p>
                </div>
                <Badge className={`text-xs border ${getPaymentStatusColor(viewInvoice.paymentStatus)}`}>{viewInvoice.paymentStatus}</Badge>
              </div>
              <Separator className="bg-border" />
              <div className="space-y-1">
                {Array.isArray(viewInvoice.items) && viewInvoice.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm py-1">
                    <span className="text-foreground">{item.productName} x{item.quantity}</span>
                    <span className="text-foreground">Rs. {(item.quantity * item.unitPrice - item.discount).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
              <Separator className="bg-border" />
              <div className="space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>Rs. {viewInvoice.subtotal.toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>Rs. {viewInvoice.tax.toLocaleString('en-IN')}</span></div>
                {viewInvoice.discount > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span>-Rs. {viewInvoice.discount.toLocaleString('en-IN')}</span></div>}
                <div className="flex justify-between font-bold text-base"><span>Total</span><span className="text-accent">Rs. {viewInvoice.total.toLocaleString('en-IN')}</span></div>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Payment: {viewInvoice.paymentMethod}</span>
                {viewInvoice.notes && <span className="italic">{viewInvoice.notes}</span>}
              </div>
              {viewInvoice.paymentStatus !== 'Paid' && (
                <Button onClick={() => {
                  onUpdateInvoice(viewInvoice.id, { paymentStatus: 'Paid' });
                  setViewInvoice({ ...viewInvoice, paymentStatus: 'Paid' });
                  setFeedback('Invoice marked as paid.');
                  setTimeout(() => setFeedback(''), 3000);
                }} className="w-full bg-emerald-800 text-emerald-100 hover:bg-emerald-700">
                  <RiCheckLine className="w-4 h-4 mr-1" /> Mark as Paid
                </Button>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
