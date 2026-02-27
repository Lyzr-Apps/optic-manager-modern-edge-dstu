'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RiChat3Line, RiCloseLine, RiSendPlaneFill, RiRobot2Line, RiUserLine, RiLoader4Line } from 'react-icons/ri';
import { callAIAgent } from '@/lib/aiAgent';
import type { ChatMessage, Customer, Appointment, InventoryItem, Invoice } from './types';

interface FloatingChatProps {
  messages: ChatMessage[];
  onSendMessage: (message: ChatMessage) => void;
  customers: Customer[];
  appointments: Appointment[];
  inventory: InventoryItem[];
  invoices: Invoice[];
  visible: boolean;
  activeAgentId: string | null;
  onSetActiveAgent: (id: string | null) => void;
}

const AGENT_ID = '69a1c36164718f82ff22f376';

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : <span key={i}>{part}</span>
  );
}

function renderMarkdownCompact(text: string) {
  if (!text) return null;
  return (
    <div className="space-y-1">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ') || line.startsWith('## ') || line.startsWith('# '))
          return <p key={i} className="font-semibold text-xs mt-1">{formatInline(line.replace(/^#+\s/, ''))}</p>;
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-3 list-disc text-xs">{formatInline(line.slice(2))}</li>;
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-3 list-decimal text-xs">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>;
        if (!line.trim()) return <div key={i} className="h-0.5" />;
        return <p key={i} className="text-xs">{formatInline(line)}</p>;
      })}
    </div>
  );
}

function generateId(): string {
  return 'msg_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export default function FloatingChat({ messages, onSendMessage, customers, appointments, inventory, invoices, visible, activeAgentId, onSetActiveAgent }: FloatingChatProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  if (!visible) return null;

  const buildContext = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayAppts = Array.isArray(appointments) ? appointments.filter((a) => a.date === today) : [];
    const lowStock = Array.isArray(inventory) ? inventory.filter((i) => i.stock <= i.lowStockThreshold) : [];
    return `Context - OptiVision Optical Shop:
Customers: ${JSON.stringify(Array.isArray(customers) ? customers.map((c) => ({ name: c.name, phone: c.phone })) : [])}
Today's Appointments: ${JSON.stringify(todayAppts.map((a) => ({ customer: a.customerName, time: a.time, type: a.type })))}
Low Stock: ${JSON.stringify(lowStock.map((i) => ({ name: i.name, stock: i.stock })))}
Recent Invoices: ${JSON.stringify(Array.isArray(invoices) ? invoices.slice(0, 5).map((i) => ({ number: i.invoiceNumber, customer: i.customerName, total: i.total, status: i.paymentStatus })) : [])}`;
  };

  const handleSend = async () => {
    const text = input.trim();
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

      let responseText = 'I could not process your request.';
      let category = 'general';
      let dataReferenced = '';

      if (result?.success) {
        responseText = result?.response?.result?.response ?? result?.response?.message ?? 'No response.';
        category = result?.response?.result?.category ?? 'general';
        dataReferenced = result?.response?.result?.data_referenced ?? '';
      } else {
        responseText = result?.error ?? 'An error occurred.';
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
        content: 'An unexpected error occurred.',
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
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Panel */}
      {open && (
        <Card className="absolute bottom-16 right-0 w-[320px] h-[440px] bg-card border-border shadow-2xl flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-card">
            <div className="flex items-center gap-2">
              <RiRobot2Line className="w-4 h-4 text-accent" />
              <span className="text-sm font-serif font-semibold text-foreground">AI Assistant</span>
            </div>
            <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
              <RiCloseLine className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
            {(!Array.isArray(messages) || messages.length === 0) && (
              <div className="text-center py-8">
                <RiRobot2Line className="w-8 h-8 text-accent mx-auto mb-2 opacity-60" />
                <p className="text-[11px] text-muted-foreground font-sans">How can I help you today?</p>
              </div>
            )}
            {Array.isArray(messages) && messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%]`}>
                  <div className="flex items-center gap-1 mb-0.5">
                    {msg.role === 'assistant' && <RiRobot2Line className="w-3 h-3 text-accent" />}
                    <span className="text-[9px] text-muted-foreground font-sans">{msg.role === 'user' ? 'You' : 'Assistant'}</span>
                    {msg.category && msg.role === 'assistant' && <Badge variant="outline" className="text-[8px] font-sans h-4 px-1">{msg.category}</Badge>}
                    {msg.role === 'user' && <RiUserLine className="w-3 h-3 text-muted-foreground" />}
                  </div>
                  <div className={`p-2 rounded-lg ${msg.role === 'user' ? 'bg-accent/20 text-foreground' : 'bg-secondary/50 border border-border/50 text-foreground'}`}>
                    {msg.role === 'assistant' ? renderMarkdownCompact(msg.content) : <p className="text-xs">{msg.content}</p>}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 p-2 rounded-lg bg-secondary/50 border border-border/50">
                  <RiLoader4Line className="w-3 h-3 text-accent animate-spin" />
                  <span className="text-xs text-muted-foreground font-sans">Thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-border">
            <div className="flex items-center gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything..."
                disabled={loading}
                className="flex-1 bg-input border-border text-foreground font-sans text-xs h-8"
              />
              <Button size="sm" onClick={handleSend} disabled={loading || !input.trim()} className="bg-accent text-accent-foreground hover:bg-accent/90 h-8 w-8 p-0">
                <RiSendPlaneFill className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Floating Button */}
      <button
        onClick={() => setOpen(!open)}
        className="w-12 h-12 rounded-full bg-accent text-accent-foreground shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 flex items-center justify-center"
      >
        {open ? <RiCloseLine className="w-5 h-5" /> : <RiChat3Line className="w-5 h-5" />}
      </button>
    </div>
  );
}
