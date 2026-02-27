'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { RiSendPlaneFill, RiRobot2Line, RiUserLine, RiLoader4Line } from 'react-icons/ri';
import { callAIAgent } from '@/lib/aiAgent';
import type { ChatMessage, Customer, Appointment, InventoryItem, Invoice } from './types';

interface AIAssistantProps {
  messages: ChatMessage[];
  onSendMessage: (message: ChatMessage) => void;
  customers: Customer[];
  appointments: Appointment[];
  inventory: InventoryItem[];
  invoices: Invoice[];
  activeAgentId: string | null;
  onSetActiveAgent: (id: string | null) => void;
}

const AGENT_ID = '69a1c36164718f82ff22f376';

const quickQueries = [
  "Today's appointments",
  "Low stock items",
  "This week's revenue",
  "Draft a pickup reminder message",
  "Pending invoices summary",
];

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function renderMarkdown(text: string) {
  if (!text) return null;
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>;
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>;
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h2>;
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>;
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>;
        if (!line.trim()) return <div key={i} className="h-1" />;
        return <p key={i} className="text-sm">{formatInline(line)}</p>;
      })}
    </div>
  );
}

function generateId(): string {
  return 'msg_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export default function AIAssistant({ messages, onSendMessage, customers, appointments, inventory, invoices, activeAgentId, onSetActiveAgent }: AIAssistantProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const buildContext = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayAppts = Array.isArray(appointments) ? appointments.filter((a) => a.date === today) : [];
    const lowStock = Array.isArray(inventory) ? inventory.filter((i) => i.stock <= i.lowStockThreshold) : [];
    const pendingInvoices = Array.isArray(invoices) ? invoices.filter((i) => i.paymentStatus !== 'Paid') : [];

    return `Context - OptiVision Optical Shop Data:
Customers (${customers?.length ?? 0}): ${JSON.stringify(Array.isArray(customers) ? customers.map((c) => ({ name: c.name, phone: c.phone, lastVisit: c.lastVisit, notes: c.notes })) : [])}
Today's Appointments (${todayAppts.length}): ${JSON.stringify(todayAppts.map((a) => ({ customer: a.customerName, time: a.time, type: a.type, status: a.status, notes: a.notes })))}
Low Stock Items (${lowStock.length}): ${JSON.stringify(lowStock.map((i) => ({ name: i.name, brand: i.brand, stock: i.stock, threshold: i.lowStockThreshold })))}
Pending/Overdue Invoices (${pendingInvoices.length}): ${JSON.stringify(pendingInvoices.map((i) => ({ number: i.invoiceNumber, customer: i.customerName, total: i.total, status: i.paymentStatus, date: i.date })))}
All Inventory: ${JSON.stringify(Array.isArray(inventory) ? inventory.map((i) => ({ name: i.name, brand: i.brand, category: i.category, stock: i.stock, price: i.price })) : [])}
All Invoices: ${JSON.stringify(Array.isArray(invoices) ? invoices.map((i) => ({ number: i.invoiceNumber, customer: i.customerName, total: i.total, status: i.paymentStatus, date: i.date })) : [])}`;
  };

  const handleSend = async (messageText?: string) => {
    const text = messageText ?? input.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    onSendMessage(userMsg);
    setInput('');
    setLoading(true);
    onSetActiveAgent(AGENT_ID);

    try {
      const contextMessage = `${buildContext()}\n\nUser Query: ${text}`;
      const result = await callAIAgent(contextMessage, AGENT_ID);

      let responseText = 'I could not process your request. Please try again.';
      let category = 'general';
      let dataReferenced = '';

      if (result?.success) {
        responseText = result?.response?.result?.response ?? result?.response?.message ?? 'No response from agent.';
        category = result?.response?.result?.category ?? 'general';
        dataReferenced = result?.response?.result?.data_referenced ?? '';
      } else {
        responseText = result?.error ?? 'An error occurred while processing your request.';
      }

      const assistantMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: responseText,
        category,
        dataReferenced,
        timestamp: new Date().toISOString(),
      };
      onSendMessage(assistantMsg);
    } catch {
      const errorMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: 'An unexpected error occurred. Please try again.',
        category: 'error',
        timestamp: new Date().toISOString(),
      };
      onSendMessage(errorMsg);
    } finally {
      setLoading(false);
      onSetActiveAgent(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="space-y-4 h-[calc(100vh-140px)] flex flex-col">
      <div>
        <h2 className="font-serif text-2xl font-bold text-foreground">AI Shop Assistant</h2>
        <p className="text-sm text-muted-foreground font-sans mt-1">Ask about customers, appointments, inventory, and more</p>
      </div>

      {/* Chat Messages */}
      <Card className="bg-card border-border flex-1 flex flex-col overflow-hidden">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {(!Array.isArray(messages) || messages.length === 0) && (
            <div className="text-center py-12">
              <RiRobot2Line className="w-12 h-12 text-accent mx-auto mb-3 opacity-60" />
              <p className="text-muted-foreground font-sans text-sm">Start a conversation with your AI shop assistant</p>
              <p className="text-muted-foreground font-sans text-xs mt-1">Ask about appointments, inventory, revenue, or anything about your shop</p>
            </div>
          )}

          {Array.isArray(messages) && messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] ${msg.role === 'user' ? 'order-2' : ''}`}>
                <div className="flex items-center gap-2 mb-1">
                  {msg.role === 'assistant' && (
                    <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                      <RiRobot2Line className="w-3.5 h-3.5 text-accent" />
                    </div>
                  )}
                  <span className="text-[10px] text-muted-foreground font-sans">
                    {msg.role === 'user' ? 'You' : 'Assistant'}
                  </span>
                  {msg.category && msg.role === 'assistant' && (
                    <Badge variant="outline" className="text-[9px] font-sans">{msg.category}</Badge>
                  )}
                  {msg.role === 'user' && (
                    <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                      <RiUserLine className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className={`p-3 rounded-lg font-sans ${msg.role === 'user' ? 'bg-accent/20 text-foreground' : 'bg-secondary/50 border border-border/50 text-foreground'}`}>
                  {msg.role === 'assistant' ? renderMarkdown(msg.content) : <p className="text-sm">{msg.content}</p>}
                </div>
                {msg.dataReferenced && msg.role === 'assistant' && (
                  <p className="text-[10px] text-muted-foreground font-sans mt-1 italic">Data referenced: {msg.dataReferenced}</p>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50 border border-border/50">
                <RiLoader4Line className="w-4 h-4 text-accent animate-spin" />
                <span className="text-sm text-muted-foreground font-sans">Thinking...</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Queries */}
        <div className="px-4 pb-2">
          <div className="flex flex-wrap gap-1.5">
            {quickQueries.map((q) => (
              <button
                key={q}
                onClick={() => handleSend(q)}
                disabled={loading}
                className="px-3 py-1.5 text-xs font-sans rounded-full border border-border text-muted-foreground hover:text-foreground hover:border-accent/50 transition-colors disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your shop..."
              disabled={loading}
              className="flex-1 bg-input border-border text-foreground font-sans text-sm"
            />
            <Button onClick={() => handleSend()} disabled={loading || !input.trim()} className="bg-accent text-accent-foreground hover:bg-accent/90 px-4">
              <RiSendPlaneFill className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Agent Info */}
      <Card className="bg-card border-border">
        <CardContent className="p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              <span className="text-xs font-sans text-muted-foreground">Shop Assistant Agent</span>
            </div>
            <span className="text-[10px] font-sans text-muted-foreground">
              {activeAgentId ? 'Processing...' : 'Ready'}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
