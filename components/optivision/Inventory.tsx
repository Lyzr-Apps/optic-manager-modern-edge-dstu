'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { RiSearchLine, RiAddLine, RiEditLine, RiEyeLine, RiShoppingBag3Line, RiPriceTag3Line } from 'react-icons/ri';
import type { InventoryItem } from './types';

interface InventoryProps {
  inventory: InventoryItem[];
  onAddItem: (item: InventoryItem) => void;
  onUpdateItem: (id: string, updates: Partial<InventoryItem>) => void;
}

const categories: ('All' | InventoryItem['category'])[] = ['All', 'Frames', 'Lenses', 'Accessories'];
const stockFilters = ['All', 'Low Stock', 'Out of Stock'] as const;

function getCategoryIcon(category: string) {
  switch (category) {
    case 'Frames': return <RiEyeLine className="w-8 h-8" />;
    case 'Lenses': return <RiPriceTag3Line className="w-8 h-8" />;
    case 'Accessories': return <RiShoppingBag3Line className="w-8 h-8" />;
    default: return <RiShoppingBag3Line className="w-8 h-8" />;
  }
}

function getCategoryColor(category: string): string {
  switch (category) {
    case 'Frames': return 'bg-blue-900/20 text-blue-400';
    case 'Lenses': return 'bg-purple-900/20 text-purple-400';
    case 'Accessories': return 'bg-teal-900/20 text-teal-400';
    default: return 'bg-muted text-muted-foreground';
  }
}

function getStockColor(stock: number, threshold: number): string {
  if (stock === 0) return 'text-red-400';
  if (stock <= threshold) return 'text-amber-400';
  return 'text-emerald-400';
}

function generateId(): string {
  return 'inv_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export default function Inventory({ inventory, onAddItem, onUpdateItem }: InventoryProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [stockFilter, setStockFilter] = useState<string>('All');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [stockAdjust, setStockAdjust] = useState<{ id: string; value: string } | null>(null);
  const [feedback, setFeedback] = useState('');

  const [newItem, setNewItem] = useState({
    name: '', brand: '', category: 'Frames' as InventoryItem['category'],
    sku: '', price: '', stock: '', lowStockThreshold: '5', description: '',
  });

  const filtered = useMemo(() => {
    if (!Array.isArray(inventory)) return [];
    return inventory.filter((item) => {
      const matchSearch = !search.trim() || item.name.toLowerCase().includes(search.toLowerCase()) || item.brand.toLowerCase().includes(search.toLowerCase()) || item.sku.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'All' || item.category === categoryFilter;
      const matchStock = stockFilter === 'All' || (stockFilter === 'Low Stock' && item.stock > 0 && item.stock <= item.lowStockThreshold) || (stockFilter === 'Out of Stock' && item.stock === 0);
      return matchSearch && matchCategory && matchStock;
    });
  }, [inventory, search, categoryFilter, stockFilter]);

  const handleAddItem = () => {
    if (!newItem.name.trim() || !newItem.brand.trim() || !newItem.sku.trim()) {
      setFeedback('Name, brand, and SKU are required.');
      return;
    }
    const item: InventoryItem = {
      id: generateId(),
      name: newItem.name,
      brand: newItem.brand,
      category: newItem.category,
      sku: newItem.sku,
      price: parseFloat(newItem.price) || 0,
      stock: parseInt(newItem.stock) || 0,
      lowStockThreshold: parseInt(newItem.lowStockThreshold) || 5,
      description: newItem.description,
    };
    onAddItem(item);
    setNewItem({ name: '', brand: '', category: 'Frames', sku: '', price: '', stock: '', lowStockThreshold: '5', description: '' });
    setShowAddDialog(false);
    setFeedback('Item added to inventory.');
    setTimeout(() => setFeedback(''), 3000);
  };

  const handleStockAdjust = () => {
    if (!stockAdjust) return;
    const newStock = parseInt(stockAdjust.value);
    if (isNaN(newStock) || newStock < 0) {
      setFeedback('Please enter a valid stock number.');
      return;
    }
    onUpdateItem(stockAdjust.id, { stock: newStock });
    setStockAdjust(null);
    setFeedback('Stock updated successfully.');
    setTimeout(() => setFeedback(''), 3000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-foreground">Inventory</h2>
          <p className="text-sm text-muted-foreground font-sans mt-1">Manage frames, lenses, and accessories</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="bg-accent text-accent-foreground hover:bg-accent/90 font-sans text-sm">
              <RiAddLine className="w-4 h-4 mr-1" /> Add Item
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border text-foreground max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">Add Inventory Item</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 font-sans">
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs text-muted-foreground">Name *</Label><Input value={newItem.name} onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))} placeholder="Product name" className="bg-input border-border text-foreground" /></div>
                <div><Label className="text-xs text-muted-foreground">Brand *</Label><Input value={newItem.brand} onChange={(e) => setNewItem(prev => ({ ...prev, brand: e.target.value }))} placeholder="Brand" className="bg-input border-border text-foreground" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Category *</Label>
                  <Select value={newItem.category} onValueChange={(v) => setNewItem(prev => ({ ...prev, category: v as InventoryItem['category'] }))}>
                    <SelectTrigger className="bg-input border-border text-foreground"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-popover border-border text-foreground">
                      <SelectItem value="Frames">Frames</SelectItem>
                      <SelectItem value="Lenses">Lenses</SelectItem>
                      <SelectItem value="Accessories">Accessories</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label className="text-xs text-muted-foreground">SKU *</Label><Input value={newItem.sku} onChange={(e) => setNewItem(prev => ({ ...prev, sku: e.target.value }))} placeholder="SKU code" className="bg-input border-border text-foreground" /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label className="text-xs text-muted-foreground">Price (Rs.)</Label><Input type="number" value={newItem.price} onChange={(e) => setNewItem(prev => ({ ...prev, price: e.target.value }))} placeholder="0" className="bg-input border-border text-foreground" /></div>
                <div><Label className="text-xs text-muted-foreground">Stock</Label><Input type="number" value={newItem.stock} onChange={(e) => setNewItem(prev => ({ ...prev, stock: e.target.value }))} placeholder="0" className="bg-input border-border text-foreground" /></div>
                <div><Label className="text-xs text-muted-foreground">Low Threshold</Label><Input type="number" value={newItem.lowStockThreshold} onChange={(e) => setNewItem(prev => ({ ...prev, lowStockThreshold: e.target.value }))} placeholder="5" className="bg-input border-border text-foreground" /></div>
              </div>
              <div><Label className="text-xs text-muted-foreground">Description</Label><Textarea value={newItem.description} onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))} rows={2} className="bg-input border-border text-foreground" /></div>
              <Button onClick={handleAddItem} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Add to Inventory</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {feedback && (
        <div className={`text-sm font-sans px-4 py-2 rounded-lg ${feedback.includes('required') || feedback.includes('valid') ? 'bg-red-900/20 text-red-400' : 'bg-emerald-900/20 text-emerald-400'}`}>
          {feedback}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, brand, or SKU..." className="pl-9 bg-input border-border text-foreground font-sans text-sm" />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[140px] bg-input border-border text-foreground font-sans text-sm"><SelectValue /></SelectTrigger>
          <SelectContent className="bg-popover border-border text-foreground">
            {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={stockFilter} onValueChange={setStockFilter}>
          <SelectTrigger className="w-[140px] bg-input border-border text-foreground font-sans text-sm"><SelectValue /></SelectTrigger>
          <SelectContent className="bg-popover border-border text-foreground">
            {stockFilters.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Product Grid */}
      <ScrollArea className="h-[calc(100vh-340px)]">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <RiShoppingBag3Line className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-40" />
            <p className="text-sm text-muted-foreground font-sans">No items match your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((item) => (
              <Card key={item.id} className="bg-card border-border hover:border-accent/40 transition-all duration-200">
                <CardContent className="p-0">
                  {/* Category visual header */}
                  <div className={`h-24 rounded-t-lg flex items-center justify-center ${getCategoryColor(item.category)}`}>
                    {getCategoryIcon(item.category)}
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-muted-foreground font-sans uppercase tracking-wider">{item.brand}</p>
                        <p className="text-sm font-semibold text-foreground font-sans truncate">{item.name}</p>
                      </div>
                      <Badge variant="outline" className="text-[10px] font-sans ml-2 flex-shrink-0">{item.category}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground font-sans line-clamp-2">{item.description}</p>
                    <div className="flex items-center justify-between pt-1">
                      <p className="text-base font-serif font-bold text-foreground">Rs. {item.price.toLocaleString('en-IN')}</p>
                      <p className={`text-xs font-sans font-semibold ${getStockColor(item.stock, item.lowStockThreshold)}`}>
                        {item.stock === 0 ? 'Out of Stock' : `${item.stock} in stock`}
                      </p>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-sans">SKU: {item.sku}</p>
                    <div className="flex gap-2 pt-1">
                      <Button size="sm" variant="outline" onClick={() => setStockAdjust({ id: item.id, value: item.stock.toString() })} className="flex-1 text-xs font-sans border-border text-foreground hover:bg-muted">
                        Adjust Stock
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingItem(item)} className="text-xs font-sans border-border text-foreground hover:bg-muted">
                        <RiEditLine className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Stock Adjust Dialog */}
      {stockAdjust && (
        <Dialog open={!!stockAdjust} onOpenChange={() => setStockAdjust(null)}>
          <DialogContent className="bg-card border-border text-foreground max-w-xs">
            <DialogHeader>
              <DialogTitle className="font-serif text-lg">Adjust Stock</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 font-sans">
              <div>
                <Label className="text-xs text-muted-foreground">New Stock Quantity</Label>
                <Input type="number" value={stockAdjust.value} onChange={(e) => setStockAdjust(prev => prev ? { ...prev, value: e.target.value } : null)} className="bg-input border-border text-foreground" min="0" />
              </div>
              <Button onClick={handleStockAdjust} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Update Stock</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Item Dialog */}
      {editingItem && (
        <Dialog open={!!editingItem} onOpenChange={() => setEditingItem(null)}>
          <DialogContent className="bg-card border-border text-foreground max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif text-lg">Edit {editingItem.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 font-sans">
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs text-muted-foreground">Name</Label><Input value={editingItem.name} onChange={(e) => setEditingItem(prev => prev ? { ...prev, name: e.target.value } : null)} className="bg-input border-border text-foreground" /></div>
                <div><Label className="text-xs text-muted-foreground">Brand</Label><Input value={editingItem.brand} onChange={(e) => setEditingItem(prev => prev ? { ...prev, brand: e.target.value } : null)} className="bg-input border-border text-foreground" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs text-muted-foreground">Price (Rs.)</Label><Input type="number" value={editingItem.price} onChange={(e) => setEditingItem(prev => prev ? { ...prev, price: parseFloat(e.target.value) || 0 } : null)} className="bg-input border-border text-foreground" /></div>
                <div><Label className="text-xs text-muted-foreground">Low Stock Threshold</Label><Input type="number" value={editingItem.lowStockThreshold} onChange={(e) => setEditingItem(prev => prev ? { ...prev, lowStockThreshold: parseInt(e.target.value) || 0 } : null)} className="bg-input border-border text-foreground" /></div>
              </div>
              <div><Label className="text-xs text-muted-foreground">Description</Label><Textarea value={editingItem.description} onChange={(e) => setEditingItem(prev => prev ? { ...prev, description: e.target.value } : null)} rows={2} className="bg-input border-border text-foreground" /></div>
              <Button onClick={() => {
                onUpdateItem(editingItem.id, { name: editingItem.name, brand: editingItem.brand, price: editingItem.price, lowStockThreshold: editingItem.lowStockThreshold, description: editingItem.description });
                setEditingItem(null);
                setFeedback('Item updated.');
                setTimeout(() => setFeedback(''), 3000);
              }} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Save Changes</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
