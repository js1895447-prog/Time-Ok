'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { ExternalLink, FolderTree, LayoutDashboard, LogOut, Mail, Menu, Package, Settings, Star, Users, X } from 'lucide-react';
import { api } from '@/lib/client-api';
import Logo from '@/components/Logo';

const NAV = [
  { href: '/admin', label: 'Dashboard', Icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Products', Icon: Package },
  { href: '/admin/categories', label: 'Categories', Icon: FolderTree },
  { href: '/admin/enquiries', label: 'Enquiries', Icon: Mail },
  { href: '/admin/reviews', label: 'Reviews', Icon: Star },
  { href: '/admin/customers', label: 'Customers', Icon: Users },
  { href: '/admin/settings', label: 'Settings', Icon: Settings },
];

export default function AdminShell({ businessName, adminName, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } finally {
      router.replace('/admin/login');
      router.refresh();
    }
  }

  const active = (item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href));

  const sidebar = (
    <div className="flex h-full flex-col bg-charcoal text-ivory/80">
      <div className="border-b border-ivory/10 px-6 py-6">
        <Logo name={businessName} light />
        <p className="mt-2 text-[0.65rem] uppercase tracking-[0.25em] text-ivory/40">Admin panel</p>
      </div>
      <nav aria-label="Admin" className="flex-1 space-y-1 px-3 py-5">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 px-3 py-3 text-sm transition-colors ${
              active(item) ? 'bg-ivory/10 text-white' : 'hover:bg-ivory/5 hover:text-white'
            }`}
          >
            <item.Icon size={18} strokeWidth={1.5} />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="space-y-1 border-t border-ivory/10 px-3 py-4">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-3 py-3 text-sm hover:bg-ivory/5 hover:text-white">
          <ExternalLink size={18} strokeWidth={1.5} /> View website
        </a>
        <button
          type="button"
          onClick={logout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 px-3 py-3 text-left text-sm hover:bg-ivory/5 hover:text-white disabled:opacity-60"
        >
          <LogOut size={18} strokeWidth={1.5} /> {loggingOut ? 'Signing out…' : 'Sign out'}
        </button>
        {adminName && <p className="truncate px-3 pt-2 text-xs text-ivory/40">Signed in as {adminName}</p>}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">{sidebar}</aside>

      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-sand bg-ivory px-4 py-3 lg:hidden">
        <Logo name={businessName} />
        <button type="button" onClick={() => setOpen(true)} aria-label="Open admin menu" className="p-2">
          <Menu size={22} />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-charcoal/50" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85%]">
            {sidebar}
            <button type="button" onClick={() => setOpen(false)} aria-label="Close admin menu" className="absolute right-3 top-4 p-2 text-ivory">
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</main>
    </div>
  );
}
