'use client';

import React from 'react';
import { RiEyeLine, RiDashboardLine, RiGroupLine, RiCalendarLine, RiShoppingBag3Line, RiFileList3Line, RiRobot2Line, RiMenuLine, RiCloseLine } from 'react-icons/ri';
import { cn } from '@/lib/utils';
import type { Screen } from './types';

interface SidebarProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}

const navItems: { screen: Screen; label: string; icon: React.ReactNode }[] = [
  { screen: 'dashboard', label: 'Dashboard', icon: <RiDashboardLine className="w-5 h-5" /> },
  { screen: 'customers', label: 'Customers', icon: <RiGroupLine className="w-5 h-5" /> },
  { screen: 'appointments', label: 'Appointments', icon: <RiCalendarLine className="w-5 h-5" /> },
  { screen: 'inventory', label: 'Inventory', icon: <RiShoppingBag3Line className="w-5 h-5" /> },
  { screen: 'sales', label: 'Sales & Billing', icon: <RiFileList3Line className="w-5 h-5" /> },
  { screen: 'assistant', label: 'AI Assistant', icon: <RiRobot2Line className="w-5 h-5" /> },
];

export default function Sidebar({ currentScreen, onNavigate, mobileOpen, onToggleMobile }: SidebarProps) {
  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={onToggleMobile}
        className="fixed top-4 left-4 z-50 md:hidden bg-card border border-border rounded-lg p-2 text-foreground"
        aria-label="Toggle menu"
      >
        {mobileOpen ? <RiCloseLine className="w-5 h-5" /> : <RiMenuLine className="w-5 h-5" />}
      </button>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={onToggleMobile}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-full w-[250px] bg-sidebar-background border-r border-sidebar-border flex flex-col transition-transform duration-300',
          'md:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="px-6 py-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center">
              <RiEyeLine className="w-5 h-5 text-accent-foreground" />
            </div>
            <div>
              <h1 className="font-serif text-xl font-bold text-sidebar-foreground tracking-wide">OptiVision</h1>
              <p className="text-[11px] text-muted-foreground tracking-wider uppercase">Optical Management</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = currentScreen === item.screen;
            return (
              <button
                key={item.screen}
                onClick={() => {
                  onNavigate(item.screen);
                  onToggleMobile();
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-sans transition-all duration-200',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-primary font-semibold'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-sidebar-border">
          <p className="text-[10px] text-muted-foreground font-sans tracking-wide uppercase">OptiVision v1.0</p>
        </div>
      </aside>
    </>
  );
}
