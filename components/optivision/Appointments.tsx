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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { RiAddLine, RiCalendarCheckLine, RiCloseLine, RiTimeLine } from 'react-icons/ri';
import type { Appointment, Customer } from './types';

interface AppointmentsProps {
  appointments: Appointment[];
  customers: Customer[];
  onAddAppointment: (appointment: Appointment) => void;
  onUpdateAppointment: (id: string, updates: Partial<Appointment>) => void;
}

const appointmentTypes: Appointment['type'][] = ['Eye Exam', 'Fitting', 'Pickup', 'Follow-up', 'Consultation'];
const timeSlots: string[] = [];
for (let h = 8; h <= 18; h++) {
  timeSlots.push(`${h.toString().padStart(2, '0')}:00`);
  if (h < 18) timeSlots.push(`${h.toString().padStart(2, '0')}:30`);
}

function formatTime(time: string): string {
  const [hours, minutes] = time.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 || 12;
  return `${displayH}:${minutes} ${ampm}`;
}

function getTypeColor(type: string): string {
  switch (type) {
    case 'Eye Exam': return 'bg-blue-900/30 text-blue-400 border-blue-700/50';
    case 'Fitting': return 'bg-purple-900/30 text-purple-400 border-purple-700/50';
    case 'Pickup': return 'bg-emerald-900/30 text-emerald-400 border-emerald-700/50';
    case 'Follow-up': return 'bg-amber-900/30 text-amber-400 border-amber-700/50';
    case 'Consultation': return 'bg-cyan-900/30 text-cyan-400 border-cyan-700/50';
    default: return 'bg-muted text-muted-foreground';
  }
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'Scheduled': return 'bg-amber-900/30 text-amber-400 border-amber-700/50';
    case 'Completed': return 'bg-emerald-900/30 text-emerald-400 border-emerald-700/50';
    case 'Cancelled': return 'bg-red-900/30 text-red-400 border-red-700/50';
    default: return 'bg-muted text-muted-foreground';
  }
}

function generateId(): string {
  return 'apt_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function getWeekDates(baseDate: Date): string[] {
  const d = new Date(baseDate);
  const day = d.getDay();
  const startOfWeek = new Date(d);
  startOfWeek.setDate(d.getDate() - day);
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + i);
    dates.push(date.toISOString().split('T')[0]);
  }
  return dates;
}

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Appointments({ appointments, customers, onAddAppointment, onUpdateAppointment }: AppointmentsProps) {
  const [view, setView] = useState<'day' | 'week'>('day');
  const [currentDate, setCurrentDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [feedback, setFeedback] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');

  const [newApt, setNewApt] = useState({
    customerId: '', date: currentDate, time: '10:00', type: 'Eye Exam' as Appointment['type'], notes: '',
  });

  const todayAppts = useMemo(() => {
    if (!Array.isArray(appointments)) return [];
    return appointments.filter((a) => a.date === currentDate).sort((a, b) => a.time.localeCompare(b.time));
  }, [appointments, currentDate]);

  const weekDates = useMemo(() => getWeekDates(new Date(currentDate)), [currentDate]);

  const weekAppts = useMemo(() => {
    if (!Array.isArray(appointments)) return {};
    const map: Record<string, Appointment[]> = {};
    weekDates.forEach((d) => { map[d] = []; });
    appointments.forEach((a) => {
      if (map[a.date]) {
        map[a.date].push(a);
      }
    });
    Object.keys(map).forEach((d) => {
      map[d].sort((a, b) => a.time.localeCompare(b.time));
    });
    return map;
  }, [appointments, weekDates]);

  const filteredCustomers = useMemo(() => {
    if (!Array.isArray(customers)) return [];
    if (!customerSearch.trim()) return customers;
    const q = customerSearch.toLowerCase();
    return customers.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q));
  }, [customers, customerSearch]);

  const handleAddAppointment = () => {
    if (!newApt.customerId) {
      setFeedback('Please select a customer.');
      return;
    }
    const customer = Array.isArray(customers) ? customers.find((c) => c.id === newApt.customerId) : null;
    const appointment: Appointment = {
      id: generateId(),
      customerId: newApt.customerId,
      customerName: customer?.name ?? 'Unknown',
      date: newApt.date,
      time: newApt.time,
      type: newApt.type,
      status: 'Scheduled',
      notes: newApt.notes,
    };
    onAddAppointment(appointment);
    setNewApt({ customerId: '', date: currentDate, time: '10:00', type: 'Eye Exam', notes: '' });
    setShowAddDialog(false);
    setCustomerSearch('');
    setFeedback('Appointment created successfully.');
    setTimeout(() => setFeedback(''), 3000);
  };

  const navigateDate = (delta: number) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + (view === 'week' ? delta * 7 : delta));
    setCurrentDate(d.toISOString().split('T')[0]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground">Appointments</h2>
          <p className="text-sm text-muted-foreground font-sans mt-1">Schedule and manage visits</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border overflow-hidden">
            <button onClick={() => setView('day')} className={`px-3 py-1.5 text-xs font-sans transition-colors ${view === 'day' ? 'bg-accent text-accent-foreground' : 'bg-card text-muted-foreground hover:text-foreground'}`}>Day</button>
            <button onClick={() => setView('week')} className={`px-3 py-1.5 text-xs font-sans transition-colors ${view === 'week' ? 'bg-accent text-accent-foreground' : 'bg-card text-muted-foreground hover:text-foreground'}`}>Week</button>
          </div>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button className="bg-accent text-accent-foreground hover:bg-accent/90 font-sans text-sm">
                <RiAddLine className="w-4 h-4 mr-1" /> New Appointment
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border text-foreground max-w-md">
              <DialogHeader>
                <DialogTitle className="font-serif text-xl">New Appointment</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 font-sans">
                <div>
                  <Label className="text-xs text-muted-foreground">Customer *</Label>
                  <Input value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)} placeholder="Search customer..." className="bg-input border-border text-foreground mb-1" />
                  {customerSearch && (
                    <div className="max-h-32 overflow-y-auto rounded-lg border border-border bg-popover">
                      {filteredCustomers.map((c) => (
                        <button key={c.id} onClick={() => { setNewApt(prev => ({ ...prev, customerId: c.id })); setCustomerSearch(c.name); }} className="w-full text-left px-3 py-2 text-sm hover:bg-secondary/50 text-foreground">
                          {c.name} - {c.phone}
                        </button>
                      ))}
                      {filteredCustomers.length === 0 && <p className="text-xs text-muted-foreground p-3">No customers found</p>}
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Date *</Label>
                    <Input type="date" value={newApt.date} onChange={(e) => setNewApt(prev => ({ ...prev, date: e.target.value }))} className="bg-input border-border text-foreground" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Time *</Label>
                    <Select value={newApt.time} onValueChange={(v) => setNewApt(prev => ({ ...prev, time: v }))}>
                      <SelectTrigger className="bg-input border-border text-foreground"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-popover border-border text-foreground">
                        {timeSlots.map((t) => <SelectItem key={t} value={t} className="text-foreground">{formatTime(t)}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Type *</Label>
                  <Select value={newApt.type} onValueChange={(v) => setNewApt(prev => ({ ...prev, type: v as Appointment['type'] }))}>
                    <SelectTrigger className="bg-input border-border text-foreground"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-popover border-border text-foreground">
                      {appointmentTypes.map((t) => <SelectItem key={t} value={t} className="text-foreground">{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Notes</Label>
                  <Textarea value={newApt.notes} onChange={(e) => setNewApt(prev => ({ ...prev, notes: e.target.value }))} rows={2} className="bg-input border-border text-foreground" />
                </div>
                <Button onClick={handleAddAppointment} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Create Appointment</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {feedback && (
        <div className={`text-sm font-sans px-4 py-2 rounded-lg ${feedback.includes('select') ? 'bg-red-900/20 text-red-400' : 'bg-emerald-900/20 text-emerald-400'}`}>
          {feedback}
        </div>
      )}

      {/* Date Navigation */}
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => navigateDate(-1)} className="font-sans text-xs border-border text-foreground hover:bg-muted">Previous</Button>
        <h3 className="font-serif text-lg text-foreground">
          {view === 'day'
            ? new Date(currentDate + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
            : `Week of ${new Date(weekDates[0] + 'T12:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} - ${new Date(weekDates[6] + 'T12:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}`
          }
        </h3>
        <Button variant="outline" size="sm" onClick={() => navigateDate(1)} className="font-sans text-xs border-border text-foreground hover:bg-muted">Next</Button>
      </div>

      {/* Day View */}
      {view === 'day' && (
        <Card className="bg-card border-border">
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-360px)]">
              <div className="divide-y divide-border/50">
                {timeSlots.filter((_, i) => i % 2 === 0).map((slot) => {
                  const slotAppts = todayAppts.filter((a) => a.time === slot || a.time === slot.replace(':00', ':30'));
                  return (
                    <div key={slot} className="flex min-h-[64px]">
                      <div className="w-20 px-3 py-3 text-xs font-sans text-muted-foreground border-r border-border/50 flex-shrink-0">
                        {formatTime(slot)}
                      </div>
                      <div className="flex-1 px-3 py-2 space-y-1">
                        {slotAppts.map((apt) => (
                          <button
                            key={apt.id}
                            onClick={() => setSelectedAppointment(apt)}
                            className={`w-full text-left p-2.5 rounded-lg border transition-all hover:shadow-md ${apt.status === 'Cancelled' ? 'opacity-50' : ''} bg-secondary/40 border-border/50`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-foreground font-sans">{apt.customerName}</span>
                                <Badge className={`text-[10px] font-sans border ${getTypeColor(apt.type)}`}>{apt.type}</Badge>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs text-muted-foreground font-sans">{formatTime(apt.time)}</span>
                                <Badge className={`text-[10px] font-sans border ${getStatusColor(apt.status)}`}>{apt.status}</Badge>
                              </div>
                            </div>
                            {apt.notes && <p className="text-xs text-muted-foreground font-sans mt-1">{apt.notes}</p>}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Week View */}
      {view === 'week' && (
        <Card className="bg-card border-border">
          <CardContent className="p-0 overflow-x-auto">
            <div className="grid grid-cols-7 min-w-[800px]">
              {weekDates.map((date, idx) => {
                const dayAppts = weekAppts[date] ?? [];
                const isToday = date === new Date().toISOString().split('T')[0];
                return (
                  <div key={date} className={`border-r border-border/50 last:border-r-0 ${isToday ? 'bg-accent/5' : ''}`}>
                    <div className={`p-2 text-center border-b border-border/50 ${isToday ? 'bg-accent/10' : ''}`}>
                      <p className="text-[10px] text-muted-foreground font-sans uppercase">{dayNames[idx]}</p>
                      <p className={`text-sm font-sans font-semibold ${isToday ? 'text-accent' : 'text-foreground'}`}>
                        {new Date(date + 'T12:00:00').getDate()}
                      </p>
                    </div>
                    <ScrollArea className="h-[400px]">
                      <div className="p-1.5 space-y-1">
                        {dayAppts.length === 0 ? (
                          <p className="text-[10px] text-muted-foreground/50 font-sans text-center py-4">--</p>
                        ) : (
                          dayAppts.map((apt) => (
                            <button
                              key={apt.id}
                              onClick={() => setSelectedAppointment(apt)}
                              className={`w-full text-left p-1.5 rounded border text-[10px] font-sans transition-all hover:shadow-sm ${apt.status === 'Cancelled' ? 'opacity-40' : ''} bg-secondary/40 border-border/50`}
                            >
                              <p className="font-semibold text-foreground truncate">{apt.customerName}</p>
                              <p className="text-muted-foreground">{formatTime(apt.time)}</p>
                              <Badge className={`text-[8px] font-sans border mt-0.5 ${getTypeColor(apt.type)}`}>{apt.type}</Badge>
                            </button>
                          ))
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Appointment Detail Dialog */}
      {selectedAppointment && (
        <Dialog open={!!selectedAppointment} onOpenChange={() => setSelectedAppointment(null)}>
          <DialogContent className="bg-card border-border text-foreground max-w-sm">
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">Appointment Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 font-sans">
              <div className="flex items-center gap-2">
                <Badge className={`text-xs border ${getTypeColor(selectedAppointment.type)}`}>{selectedAppointment.type}</Badge>
                <Badge className={`text-xs border ${getStatusColor(selectedAppointment.status)}`}>{selectedAppointment.status}</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <p><span className="text-muted-foreground">Customer:</span> <span className="text-foreground font-semibold">{selectedAppointment.customerName}</span></p>
                <p><span className="text-muted-foreground">Date:</span> <span className="text-foreground">{selectedAppointment.date}</span></p>
                <p><span className="text-muted-foreground">Time:</span> <span className="text-foreground">{formatTime(selectedAppointment.time)}</span></p>
                {selectedAppointment.notes && <p><span className="text-muted-foreground">Notes:</span> <span className="text-foreground">{selectedAppointment.notes}</span></p>}
              </div>
              {selectedAppointment.status === 'Scheduled' && (
                <div className="flex gap-2 pt-2">
                  <Button size="sm" onClick={() => { onUpdateAppointment(selectedAppointment.id, { status: 'Completed' }); setSelectedAppointment({ ...selectedAppointment, status: 'Completed' }); setFeedback('Marked as completed.'); setTimeout(() => setFeedback(''), 3000); }} className="flex-1 bg-emerald-800 text-emerald-100 hover:bg-emerald-700">
                    <RiCalendarCheckLine className="w-3 h-3 mr-1" /> Complete
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { onUpdateAppointment(selectedAppointment.id, { status: 'Cancelled' }); setSelectedAppointment({ ...selectedAppointment, status: 'Cancelled' }); setFeedback('Appointment cancelled.'); setTimeout(() => setFeedback(''), 3000); }} className="flex-1 border-red-700/50 text-red-400 hover:bg-red-900/20">
                    <RiCloseLine className="w-3 h-3 mr-1" /> Cancel
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
