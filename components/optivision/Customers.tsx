'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { RiSearchLine, RiAddLine, RiUserLine, RiPhoneLine, RiMailLine, RiMapPinLine, RiCalendarLine } from 'react-icons/ri';
import type { Customer, Prescription, Invoice } from './types';

interface CustomersProps {
  customers: Customer[];
  prescriptions: Prescription[];
  invoices: Invoice[];
  onAddCustomer: (customer: Customer) => void;
  onAddPrescription: (prescription: Prescription) => void;
}

function generateId(): string {
  return 'id_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export default function Customers({ customers, prescriptions, invoices, onAddCustomer, onAddPrescription }: CustomersProps) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [showAddPrescription, setShowAddPrescription] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [newCustomer, setNewCustomer] = useState({
    name: '', phone: '', email: '', address: '', dateOfBirth: '', notes: '',
  });

  const [newPrescription, setNewPrescription] = useState({
    rightSphere: '', rightCylinder: '', rightAxis: '',
    leftSphere: '', leftCylinder: '', leftAxis: '',
    pd: '', add: '', notes: '',
  });

  const filtered = useMemo(() => {
    if (!Array.isArray(customers)) return [];
    if (!search.trim()) return customers;
    const q = search.toLowerCase();
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.email.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const selected = useMemo(() => {
    if (!selectedId || !Array.isArray(customers)) return null;
    return customers.find((c) => c.id === selectedId) ?? null;
  }, [selectedId, customers]);

  const selectedPrescriptions = useMemo(() => {
    if (!selectedId || !Array.isArray(prescriptions)) return [];
    return prescriptions.filter((p) => p.customerId === selectedId).sort((a, b) => b.date.localeCompare(a.date));
  }, [selectedId, prescriptions]);

  const selectedInvoices = useMemo(() => {
    if (!selectedId || !Array.isArray(invoices)) return [];
    return invoices.filter((inv) => inv.customerId === selectedId).sort((a, b) => b.date.localeCompare(a.date));
  }, [selectedId, invoices]);

  const handleAddCustomer = () => {
    if (!newCustomer.name.trim() || !newCustomer.phone.trim()) {
      setFeedback('Name and phone are required.');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    const customer: Customer = {
      id: generateId(),
      name: newCustomer.name,
      phone: newCustomer.phone,
      email: newCustomer.email,
      address: newCustomer.address,
      dateOfBirth: newCustomer.dateOfBirth,
      lastVisit: today,
      createdAt: today,
      notes: newCustomer.notes,
    };
    onAddCustomer(customer);
    setNewCustomer({ name: '', phone: '', email: '', address: '', dateOfBirth: '', notes: '' });
    setShowAddCustomer(false);
    setFeedback('Customer added successfully.');
    setTimeout(() => setFeedback(''), 3000);
  };

  const handleAddPrescription = () => {
    if (!selectedId) return;
    if (!newPrescription.rightSphere.trim() || !newPrescription.leftSphere.trim()) {
      setFeedback('Sphere values are required.');
      return;
    }
    const prescription: Prescription = {
      id: generateId(),
      customerId: selectedId,
      date: new Date().toISOString().split('T')[0],
      ...newPrescription,
    };
    onAddPrescription(prescription);
    setNewPrescription({ rightSphere: '', rightCylinder: '', rightAxis: '', leftSphere: '', leftCylinder: '', leftAxis: '', pd: '', add: '', notes: '' });
    setShowAddPrescription(false);
    setFeedback('Prescription added successfully.');
    setTimeout(() => setFeedback(''), 3000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground">Customers & Prescriptions</h2>
          <p className="text-sm text-muted-foreground font-sans mt-1">Manage your customer records</p>
        </div>
        <Dialog open={showAddCustomer} onOpenChange={setShowAddCustomer}>
          <DialogTrigger asChild>
            <Button className="bg-accent text-accent-foreground hover:bg-accent/90 font-sans text-sm">
              <RiAddLine className="w-4 h-4 mr-1" /> Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border text-foreground max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">New Customer</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 font-sans">
              <div>
                <Label className="text-xs text-muted-foreground">Full Name *</Label>
                <Input value={newCustomer.name} onChange={(e) => setNewCustomer(prev => ({ ...prev, name: e.target.value }))} placeholder="Mr. / Mrs. / Dr." className="bg-input border-border text-foreground" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Phone *</Label>
                  <Input value={newCustomer.phone} onChange={(e) => setNewCustomer(prev => ({ ...prev, phone: e.target.value }))} placeholder="+91 XXXXX XXXXX" className="bg-input border-border text-foreground" />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Email</Label>
                  <Input type="email" value={newCustomer.email} onChange={(e) => setNewCustomer(prev => ({ ...prev, email: e.target.value }))} placeholder="email@example.com" className="bg-input border-border text-foreground" />
                </div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Address</Label>
                <Input value={newCustomer.address} onChange={(e) => setNewCustomer(prev => ({ ...prev, address: e.target.value }))} placeholder="Full address" className="bg-input border-border text-foreground" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Date of Birth</Label>
                <Input type="date" value={newCustomer.dateOfBirth} onChange={(e) => setNewCustomer(prev => ({ ...prev, dateOfBirth: e.target.value }))} className="bg-input border-border text-foreground" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Notes</Label>
                <Textarea value={newCustomer.notes} onChange={(e) => setNewCustomer(prev => ({ ...prev, notes: e.target.value }))} placeholder="Medical history, preferences..." rows={3} className="bg-input border-border text-foreground" />
              </div>
              <Button onClick={handleAddCustomer} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Save Customer</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {feedback && (
        <div className={`text-sm font-sans px-4 py-2 rounded-lg ${feedback.includes('required') ? 'bg-red-900/20 text-red-400' : 'bg-emerald-900/20 text-emerald-400'}`}>
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Customer List */}
        <div className="lg:col-span-2">
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <div className="relative">
                <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customers..."
                  className="pl-9 bg-input border-border text-foreground font-sans text-sm"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-320px)]">
                <div className="px-2 pb-2">
                  {filtered.length === 0 ? (
                    <p className="text-sm text-muted-foreground font-sans py-8 text-center">No customers found.</p>
                  ) : (
                    filtered.map((customer) => (
                      <button
                        key={customer.id}
                        onClick={() => setSelectedId(customer.id)}
                        className={`w-full text-left p-3 rounded-lg mb-1 transition-all duration-200 ${selectedId === customer.id ? 'bg-accent/20 border border-accent/40' : 'hover:bg-secondary/50 border border-transparent'}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center text-accent text-sm font-semibold font-sans">
                            {customer.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-foreground font-sans truncate">{customer.name}</p>
                            <p className="text-xs text-muted-foreground font-sans">{customer.phone}</p>
                          </div>
                          <p className="text-[10px] text-muted-foreground font-sans whitespace-nowrap">Last: {customer.lastVisit}</p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Customer Detail */}
        <div className="lg:col-span-3">
          {!selected ? (
            <Card className="bg-card border-border h-full flex items-center justify-center">
              <CardContent className="text-center py-16">
                <RiUserLine className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-40" />
                <p className="text-muted-foreground font-sans text-sm">Select a customer to view details</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {/* Profile Card */}
              <Card className="bg-card border-border">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xl font-serif font-bold">
                      {selected.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 space-y-1">
                      <h3 className="font-serif text-xl font-bold text-foreground">{selected.name}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground font-sans">
                          <RiPhoneLine className="w-4 h-4" /> {selected.phone}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground font-sans">
                          <RiMailLine className="w-4 h-4" /> {selected.email || 'N/A'}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground font-sans">
                          <RiMapPinLine className="w-4 h-4" /> {selected.address || 'N/A'}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground font-sans">
                          <RiCalendarLine className="w-4 h-4" /> DOB: {selected.dateOfBirth || 'N/A'}
                        </div>
                      </div>
                      {selected.notes && (
                        <p className="text-xs text-muted-foreground font-sans mt-2 italic">{selected.notes}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tabs */}
              <Card className="bg-card border-border">
                <Tabs defaultValue="prescriptions">
                  <CardHeader className="pb-0">
                    <TabsList className="bg-secondary">
                      <TabsTrigger value="prescriptions" className="font-sans text-sm">Prescriptions</TabsTrigger>
                      <TabsTrigger value="orders" className="font-sans text-sm">Orders</TabsTrigger>
                    </TabsList>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <TabsContent value="prescriptions">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-semibold text-foreground font-sans">Prescription History</p>
                        <Dialog open={showAddPrescription} onOpenChange={setShowAddPrescription}>
                          <DialogTrigger asChild>
                            <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90 font-sans text-xs">
                              <RiAddLine className="w-3 h-3 mr-1" /> Add Rx
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-card border-border text-foreground max-w-lg">
                            <DialogHeader>
                              <DialogTitle className="font-serif text-xl">New Prescription for {selected.name}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 font-sans">
                              <div>
                                <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Right Eye (OD)</p>
                                <div className="grid grid-cols-3 gap-2">
                                  <div><Label className="text-xs text-muted-foreground">Sphere *</Label><Input value={newPrescription.rightSphere} onChange={(e) => setNewPrescription(prev => ({ ...prev, rightSphere: e.target.value }))} placeholder="-2.50" className="bg-input border-border text-foreground" /></div>
                                  <div><Label className="text-xs text-muted-foreground">Cylinder</Label><Input value={newPrescription.rightCylinder} onChange={(e) => setNewPrescription(prev => ({ ...prev, rightCylinder: e.target.value }))} placeholder="-0.75" className="bg-input border-border text-foreground" /></div>
                                  <div><Label className="text-xs text-muted-foreground">Axis</Label><Input value={newPrescription.rightAxis} onChange={(e) => setNewPrescription(prev => ({ ...prev, rightAxis: e.target.value }))} placeholder="180" className="bg-input border-border text-foreground" /></div>
                                </div>
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Left Eye (OS)</p>
                                <div className="grid grid-cols-3 gap-2">
                                  <div><Label className="text-xs text-muted-foreground">Sphere *</Label><Input value={newPrescription.leftSphere} onChange={(e) => setNewPrescription(prev => ({ ...prev, leftSphere: e.target.value }))} placeholder="-2.25" className="bg-input border-border text-foreground" /></div>
                                  <div><Label className="text-xs text-muted-foreground">Cylinder</Label><Input value={newPrescription.leftCylinder} onChange={(e) => setNewPrescription(prev => ({ ...prev, leftCylinder: e.target.value }))} placeholder="-0.50" className="bg-input border-border text-foreground" /></div>
                                  <div><Label className="text-xs text-muted-foreground">Axis</Label><Input value={newPrescription.leftAxis} onChange={(e) => setNewPrescription(prev => ({ ...prev, leftAxis: e.target.value }))} placeholder="175" className="bg-input border-border text-foreground" /></div>
                                </div>
                              </div>
                              <Separator className="bg-border" />
                              <div className="grid grid-cols-2 gap-3">
                                <div><Label className="text-xs text-muted-foreground">PD (mm)</Label><Input value={newPrescription.pd} onChange={(e) => setNewPrescription(prev => ({ ...prev, pd: e.target.value }))} placeholder="64" className="bg-input border-border text-foreground" /></div>
                                <div><Label className="text-xs text-muted-foreground">ADD</Label><Input value={newPrescription.add} onChange={(e) => setNewPrescription(prev => ({ ...prev, add: e.target.value }))} placeholder="+1.50" className="bg-input border-border text-foreground" /></div>
                              </div>
                              <div><Label className="text-xs text-muted-foreground">Notes</Label><Textarea value={newPrescription.notes} onChange={(e) => setNewPrescription(prev => ({ ...prev, notes: e.target.value }))} rows={2} className="bg-input border-border text-foreground" /></div>
                              <Button onClick={handleAddPrescription} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Save Prescription</Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                      <ScrollArea className="h-[300px]">
                        {selectedPrescriptions.length === 0 ? (
                          <p className="text-sm text-muted-foreground font-sans py-8 text-center">No prescriptions on record.</p>
                        ) : (
                          <div className="space-y-3">
                            {selectedPrescriptions.map((rx) => (
                              <div key={rx.id} className="p-3 rounded-lg bg-secondary/40 border border-border/50">
                                <div className="flex items-center justify-between mb-2">
                                  <Badge variant="outline" className="text-xs font-sans">{rx.date}</Badge>
                                  {rx.add && <Badge className="text-xs font-sans bg-accent/20 text-accent border-accent/40">ADD: {rx.add}</Badge>}
                                </div>
                                <div className="grid grid-cols-2 gap-3 text-xs font-sans">
                                  <div>
                                    <p className="text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Right (OD)</p>
                                    <p className="text-foreground">SPH: {rx.rightSphere} | CYL: {rx.rightCylinder || '--'} | AXIS: {rx.rightAxis || '--'}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Left (OS)</p>
                                    <p className="text-foreground">SPH: {rx.leftSphere} | CYL: {rx.leftCylinder || '--'} | AXIS: {rx.leftAxis || '--'}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-4 mt-2 text-xs font-sans text-muted-foreground">
                                  <span>PD: {rx.pd || '--'} mm</span>
                                  {rx.notes && <span className="italic">{rx.notes}</span>}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </ScrollArea>
                    </TabsContent>
                    <TabsContent value="orders">
                      <ScrollArea className="h-[300px]">
                        {selectedInvoices.length === 0 ? (
                          <p className="text-sm text-muted-foreground font-sans py-8 text-center">No orders on record.</p>
                        ) : (
                          <div className="space-y-3">
                            {selectedInvoices.map((inv) => (
                              <div key={inv.id} className="p-3 rounded-lg bg-secondary/40 border border-border/50">
                                <div className="flex items-center justify-between mb-2">
                                  <div>
                                    <p className="text-sm font-semibold text-foreground font-sans">{inv.invoiceNumber}</p>
                                    <p className="text-xs text-muted-foreground font-sans">{inv.date}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm font-semibold text-foreground font-sans">Rs. {inv.total.toLocaleString('en-IN')}</p>
                                    <Badge className={`text-xs font-sans border ${inv.paymentStatus === 'Paid' ? 'bg-emerald-900/30 text-emerald-400 border-emerald-700/50' : inv.paymentStatus === 'Pending' ? 'bg-amber-900/30 text-amber-400 border-amber-700/50' : 'bg-red-900/30 text-red-400 border-red-700/50'}`}>
                                      {inv.paymentStatus}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="text-xs text-muted-foreground font-sans">
                                  {Array.isArray(inv.items) && inv.items.map((item, idx) => (
                                    <span key={idx}>{item.productName}{idx < inv.items.length - 1 ? ', ' : ''}</span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </ScrollArea>
                    </TabsContent>
                  </Tabs>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
