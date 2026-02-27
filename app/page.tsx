'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

import type { Screen, Customer, Prescription, Appointment, InventoryItem, Invoice, ChatMessage } from '@/components/optivision/types';
import {
  loadData, saveData,
  LS_CUSTOMERS, LS_PRESCRIPTIONS, LS_APPOINTMENTS, LS_INVENTORY, LS_INVOICES, LS_CHAT,
  sampleCustomers, samplePrescriptions, sampleAppointments, sampleInventory, sampleInvoices,
} from '@/components/optivision/data';

import Sidebar from '@/components/optivision/Sidebar';
import Dashboard from '@/components/optivision/Dashboard';
import Customers from '@/components/optivision/Customers';
import Appointments from '@/components/optivision/Appointments';
import Inventory from '@/components/optivision/Inventory';
import Sales from '@/components/optivision/Sales';
import AIAssistant from '@/components/optivision/AIAssistant';
import FloatingChat from '@/components/optivision/FloatingChat';

import { RiRobot2Line } from 'react-icons/ri';

// ErrorBoundary
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function Page() {
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sampleDataOn, setSampleDataOn] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Data states
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Agent status
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null);

  // Initialize from localStorage
  useEffect(() => {
    const storedCustomers = loadData<Customer[]>(LS_CUSTOMERS, []);
    const storedPrescriptions = loadData<Prescription[]>(LS_PRESCRIPTIONS, []);
    const storedAppointments = loadData<Appointment[]>(LS_APPOINTMENTS, []);
    const storedInventory = loadData<InventoryItem[]>(LS_INVENTORY, []);
    const storedInvoices = loadData<Invoice[]>(LS_INVOICES, []);
    const storedChat = loadData<ChatMessage[]>(LS_CHAT, []);

    setCustomers(storedCustomers);
    setPrescriptions(storedPrescriptions);
    setAppointments(storedAppointments);
    setInventory(storedInventory);
    setInvoices(storedInvoices);
    setChatMessages(storedChat);
    setInitialized(true);

    // Check if sample data was active
    if (storedCustomers.length > 0) {
      setSampleDataOn(true);
    }
  }, []);

  // Persist data changes
  useEffect(() => {
    if (!initialized) return;
    saveData(LS_CUSTOMERS, customers);
  }, [customers, initialized]);

  useEffect(() => {
    if (!initialized) return;
    saveData(LS_PRESCRIPTIONS, prescriptions);
  }, [prescriptions, initialized]);

  useEffect(() => {
    if (!initialized) return;
    saveData(LS_APPOINTMENTS, appointments);
  }, [appointments, initialized]);

  useEffect(() => {
    if (!initialized) return;
    saveData(LS_INVENTORY, inventory);
  }, [inventory, initialized]);

  useEffect(() => {
    if (!initialized) return;
    saveData(LS_INVOICES, invoices);
  }, [invoices, initialized]);

  useEffect(() => {
    if (!initialized) return;
    saveData(LS_CHAT, chatMessages);
  }, [chatMessages, initialized]);

  // Sample data toggle
  const handleToggleSample = useCallback((checked: boolean) => {
    setSampleDataOn(checked);
    if (checked) {
      setCustomers(sampleCustomers);
      setPrescriptions(samplePrescriptions);
      setAppointments(sampleAppointments);
      setInventory(sampleInventory);
      setInvoices(sampleInvoices);
    } else {
      setCustomers([]);
      setPrescriptions([]);
      setAppointments([]);
      setInventory([]);
      setInvoices([]);
      setChatMessages([]);
    }
  }, []);

  // Data handlers
  const handleAddCustomer = useCallback((customer: Customer) => {
    setCustomers((prev) => [...prev, customer]);
  }, []);

  const handleAddPrescription = useCallback((prescription: Prescription) => {
    setPrescriptions((prev) => [...prev, prescription]);
  }, []);

  const handleAddAppointment = useCallback((appointment: Appointment) => {
    setAppointments((prev) => [...prev, appointment]);
  }, []);

  const handleUpdateAppointment = useCallback((id: string, updates: Partial<Appointment>) => {
    setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, ...updates } : a));
  }, []);

  const handleAddInventoryItem = useCallback((item: InventoryItem) => {
    setInventory((prev) => [...prev, item]);
  }, []);

  const handleUpdateInventoryItem = useCallback((id: string, updates: Partial<InventoryItem>) => {
    setInventory((prev) => prev.map((i) => i.id === id ? { ...i, ...updates } : i));
  }, []);

  const handleAddInvoice = useCallback((invoice: Invoice) => {
    setInvoices((prev) => [...prev, invoice]);
  }, []);

  const handleUpdateInvoice = useCallback((id: string, updates: Partial<Invoice>) => {
    setInvoices((prev) => prev.map((i) => i.id === id ? { ...i, ...updates } : i));
  }, []);

  const handleSendMessage = useCallback((message: ChatMessage) => {
    setChatMessages((prev) => [...prev, message]);
  }, []);

  const handleNavigate = useCallback((s: Screen) => {
    setScreen(s);
  }, []);

  const renderScreen = () => {
    switch (screen) {
      case 'dashboard':
        return (
          <Dashboard
            customers={customers}
            appointments={appointments}
            inventory={inventory}
            invoices={invoices}
            onNavigate={handleNavigate}
          />
        );
      case 'customers':
        return (
          <Customers
            customers={customers}
            prescriptions={prescriptions}
            invoices={invoices}
            onAddCustomer={handleAddCustomer}
            onAddPrescription={handleAddPrescription}
          />
        );
      case 'appointments':
        return (
          <Appointments
            appointments={appointments}
            customers={customers}
            onAddAppointment={handleAddAppointment}
            onUpdateAppointment={handleUpdateAppointment}
          />
        );
      case 'inventory':
        return (
          <Inventory
            inventory={inventory}
            onAddItem={handleAddInventoryItem}
            onUpdateItem={handleUpdateInventoryItem}
          />
        );
      case 'sales':
        return (
          <Sales
            customers={customers}
            inventory={inventory}
            invoices={invoices}
            onAddInvoice={handleAddInvoice}
            onUpdateInvoice={handleUpdateInvoice}
          />
        );
      case 'assistant':
        return (
          <AIAssistant
            messages={chatMessages}
            onSendMessage={handleSendMessage}
            customers={customers}
            appointments={appointments}
            inventory={inventory}
            invoices={invoices}
            activeAgentId={activeAgentId}
            onSetActiveAgent={setActiveAgentId}
          />
        );
      default:
        return null;
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        {/* Sidebar */}
        <Sidebar
          currentScreen={screen}
          onNavigate={handleNavigate}
          mobileOpen={mobileOpen}
          onToggleMobile={() => setMobileOpen(!mobileOpen)}
        />

        {/* Main Content */}
        <main className="md:ml-[250px] min-h-screen">
          {/* Top Bar */}
          <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-sm border-b border-border px-6 py-3 flex items-center justify-between">
            <div className="md:hidden w-8" /> {/* Spacer for mobile hamburger */}
            <div className="flex-1" />
            <div className="flex items-center gap-4">
              {/* Sample Data Toggle */}
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground font-sans cursor-pointer">
                  Sample Data
                </Label>
                <Switch
                  id="sample-toggle"
                  checked={sampleDataOn}
                  onCheckedChange={handleToggleSample}
                />
              </div>
            </div>
          </div>

          {/* Screen Content */}
          <div className="p-6">
            {renderScreen()}
          </div>

          {/* Agent Status Footer */}
          <div className="fixed bottom-0 left-0 md:left-[250px] right-0 z-10 bg-card/80 backdrop-blur-sm border-t border-border px-6 py-2">
            <Card className="bg-transparent border-0 shadow-none">
              <CardContent className="p-0 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
                    <RiRobot2Line className="w-4 h-4 text-accent" />
                    <span className="text-xs font-sans text-muted-foreground">Shop Assistant Agent</span>
                  </div>
                </div>
                <span className="text-[10px] font-sans text-muted-foreground">
                  {activeAgentId ? 'Processing query...' : 'Idle - Ready to assist'}
                </span>
              </CardContent>
            </Card>
          </div>
        </main>

        {/* Floating Chat */}
        <FloatingChat
          messages={chatMessages}
          onSendMessage={handleSendMessage}
          customers={customers}
          appointments={appointments}
          inventory={inventory}
          invoices={invoices}
          visible={screen !== 'assistant'}
          activeAgentId={activeAgentId}
          onSetActiveAgent={setActiveAgentId}
        />
      </div>
    </ErrorBoundary>
  );
}
