'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { RiCalendarLine, RiGroupLine, RiAlertLine, RiMoneyDollarCircleLine, RiAddLine, RiFileList3Line } from 'react-icons/ri';
import type { Customer, Appointment, InventoryItem, Invoice, Screen } from './types';

interface DashboardProps {
  customers: Customer[];
  appointments: Appointment[];
  inventory: InventoryItem[];
  invoices: Invoice[];
  onNavigate: (screen: Screen) => void;
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'Scheduled': return 'bg-amber-900/30 text-amber-400 border-amber-700/50';
    case 'Completed': return 'bg-emerald-900/30 text-emerald-400 border-emerald-700/50';
    case 'Cancelled': return 'bg-red-900/30 text-red-400 border-red-700/50';
    default: return 'bg-muted text-muted-foreground';
  }
}

function getPaymentStatusColor(status: string): string {
  switch (status) {
    case 'Paid': return 'bg-emerald-900/30 text-emerald-400 border-emerald-700/50';
    case 'Pending': return 'bg-amber-900/30 text-amber-400 border-amber-700/50';
    case 'Overdue': return 'bg-red-900/30 text-red-400 border-red-700/50';
    default: return 'bg-muted text-muted-foreground';
  }
}

function formatTime(time: string): string {
  const [hours, minutes] = time.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 || 12;
  return `${displayH}:${minutes} ${ampm}`;
}

export default function Dashboard({ customers, appointments, inventory, invoices, onNavigate }: DashboardProps) {
  const today = new Date().toISOString().split('T')[0];

  const todayAppointments = Array.isArray(appointments)
    ? appointments.filter((a) => a.date === today && a.status !== 'Cancelled')
    : [];

  const lowStockItems = Array.isArray(inventory)
    ? inventory.filter((item) => item.stock <= item.lowStockThreshold)
    : [];

  const todayInvoices = Array.isArray(invoices)
    ? invoices.filter((inv) => inv.date === today)
    : [];

  const todayRevenue = todayInvoices.reduce((sum, inv) => sum + (inv.paymentStatus === 'Paid' ? inv.total : 0), 0);

  const recentInvoices = Array.isArray(invoices)
    ? [...invoices].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
    : [];

  const stats = [
    {
      label: "Today's Appointments",
      value: todayAppointments.length,
      icon: <RiCalendarLine className="w-6 h-6" />,
      color: 'text-blue-400',
    },
    {
      label: 'Active Customers',
      value: customers?.length ?? 0,
      icon: <RiGroupLine className="w-6 h-6" />,
      color: 'text-emerald-400',
    },
    {
      label: 'Low Stock Items',
      value: lowStockItems.length,
      icon: <RiAlertLine className="w-6 h-6" />,
      color: 'text-amber-400',
    },
    {
      label: "Today's Revenue",
      value: `Rs. ${todayRevenue.toLocaleString('en-IN')}`,
      icon: <RiMoneyDollarCircleLine className="w-6 h-6" />,
      color: 'text-accent',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground">Dashboard</h2>
          <p className="text-sm text-muted-foreground font-sans mt-1">
            Overview of your optical shop
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => onNavigate('appointments')} className="bg-accent text-accent-foreground hover:bg-accent/90 font-sans text-sm">
            <RiAddLine className="w-4 h-4 mr-1" /> New Appointment
          </Button>
          <Button onClick={() => onNavigate('sales')} variant="outline" className="font-sans text-sm border-border text-foreground hover:bg-muted">
            <RiAddLine className="w-4 h-4 mr-1" /> New Sale
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <Card key={idx} className="bg-card border-border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-sans uppercase tracking-wider">{stat.label}</p>
                  <p className="text-2xl font-serif font-bold text-foreground mt-1">
                    {typeof stat.value === 'number' ? stat.value : stat.value}
                  </p>
                </div>
                <div className={`${stat.color} opacity-80`}>{stat.icon}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Appointments */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-lg text-foreground flex items-center gap-2">
              <RiCalendarLine className="w-5 h-5 text-accent" />
              Today&apos;s Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[280px]">
              {todayAppointments.length === 0 ? (
                <p className="text-sm text-muted-foreground font-sans py-8 text-center">No appointments scheduled for today.</p>
              ) : (
                <div className="space-y-3">
                  {todayAppointments.map((apt) => (
                    <div key={apt.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border/50">
                      <div className="flex items-center gap-3">
                        <div className="text-center min-w-[60px]">
                          <p className="text-sm font-semibold text-foreground font-sans">{formatTime(apt.time)}</p>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground font-sans">{apt.customerName}</p>
                          <p className="text-xs text-muted-foreground font-sans">{apt.notes}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs font-sans">{apt.type}</Badge>
                        <Badge className={`text-xs font-sans border ${getStatusColor(apt.status)}`}>{apt.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Right column */}
        <div className="space-y-6">
          {/* Recent Sales */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-lg text-foreground flex items-center gap-2">
                <RiFileList3Line className="w-5 h-5 text-accent" />
                Recent Sales
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentInvoices.length === 0 ? (
                <p className="text-sm text-muted-foreground font-sans py-4 text-center">No invoices yet.</p>
              ) : (
                <div className="space-y-2">
                  {recentInvoices.map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-secondary/30 transition-colors">
                      <div>
                        <p className="text-sm font-semibold text-foreground font-sans">{inv.customerName}</p>
                        <p className="text-xs text-muted-foreground font-sans">{inv.invoiceNumber} - {inv.date}</p>
                      </div>
                      <div className="text-right flex items-center gap-2">
                        <p className="text-sm font-semibold text-foreground font-sans">Rs. {inv.total.toLocaleString('en-IN')}</p>
                        <Badge className={`text-xs font-sans border ${getPaymentStatusColor(inv.paymentStatus)}`}>{inv.paymentStatus}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Low Stock Alerts */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-lg text-foreground flex items-center gap-2">
                <RiAlertLine className="w-5 h-5 text-amber-400" />
                Low Stock Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {lowStockItems.length === 0 ? (
                <p className="text-sm text-muted-foreground font-sans py-4 text-center">All items well stocked.</p>
              ) : (
                <div className="space-y-2">
                  {lowStockItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-secondary/30">
                      <div>
                        <p className="text-sm font-semibold text-foreground font-sans">{item.name}</p>
                        <p className="text-xs text-muted-foreground font-sans">{item.brand} - {item.sku}</p>
                      </div>
                      <Badge className={`text-xs font-sans border ${item.stock === 0 ? 'bg-red-900/30 text-red-400 border-red-700/50' : 'bg-amber-900/30 text-amber-400 border-amber-700/50'}`}>
                        {item.stock === 0 ? 'Out of Stock' : `${item.stock} left`}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
