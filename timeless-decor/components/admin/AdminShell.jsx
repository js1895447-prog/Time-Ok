'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  Activity, Bell, Boxes, BriefcaseBusiness, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, ClipboardList, CreditCard, ExternalLink, FileBarChart, FolderTree,
  Gauge, Globe2, LayoutDashboard, LogOut, Mail, Menu, Package, PanelLeftClose,
  PanelLeftOpen, Search, Settings, Shield, Star, Users, Wallet, X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '@/lib/client-api';
import Logo from '@/components/Logo';

const GROUPS = [
  { title: '', items: [{ href: '/admin', label: 'Dashboard', Icon: LayoutDashboard, exact: true }] },
  { title: 'Products', items: [
    { href: '/admin/products', label: 'All Products', Icon: Package },
    { href: '/admin/products/new', label: 'Add Product', Icon: Boxes },
    { href: '/admin/categories', label: 'Categories', Icon: FolderTree },
    { href: '/admin/products?view=featured', label: 'Featured Products', Icon: Star },
  ] },
  { title: 'Inventory', items: [
    { href: '/admin/inventory', label: 'Stock Overview', Icon: Boxes },
    { href: '/admin/inventory/low-stock', label: 'Low Stock', Icon: Activity },
    { href: '/admin/inventory/history', label: 'Stock History', Icon: ClipboardList },
  ] },
  { title: 'Customers', items: [
    { href: '/admin/customers', label: 'Customer List', Icon: Users },
    { href: '/admin/enquiries', label: 'Enquiries', Icon: Mail },
    { href: '/admin/reviews', label: 'Reviews', Icon: Star },
  ] },
  { title: 'Business', items: [
    { href: '/admin/business/sales', label: 'Sales', Icon: CreditCard },
    { href: '/admin/business/expenses', label: 'Expenses', Icon: Wallet },
    { href: '/admin/business/profits', label: 'Profit Reports', Icon: FileBarChart },
  ] },
  { title: 'Website Management', items: [
    { href: '/admin/website/homepage', label: 'Homepage', Icon: Globe2 },
    { href: '/admin/website/banners', label: 'Banners', Icon: BriefcaseBusiness },
    { href: '/admin/website/faqs', label: 'FAQs', Icon: CircleHelp },
    { href: '/admin/website/content', label: 'Website Content', Icon: ClipboardList },
  ] },
  { title: 'Analytics', items: [
    { href: '/admin/analytics/products', label: 'Product Performance', Icon: Gauge },
    { href: '/admin/analytics/enquiries', label: 'Enquiry Reports', Icon: FileBarChart },
  ] },
  { title: 'Settings', items: [
    { href: '/admin/settings', label: 'Admin Profile', Icon: Settings },
    { href: '/admin/settings/users', label: 'Admin Users', Icon: Users },
    { href: '/admin/settings/notifications', label: 'Notifications', Icon: Bell },
    { href: '/admin/settings/security', label: 'Security', Icon: Shield },
  ] },
];

export default function AdminShell({ businessName, adminName, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [query, setQuery] = useState('');
  const [newEnquiries, setNewEnquiries] = useState(0);

  useEffect(() => {
    try { setCollapsed(window.localStorage.getItem('timeok-admin-collapsed') === 'true'); } catch {}
    api('/api/enquiries?status=new').then((data) => setNewEnquiries(data.counts?.new || 0)).catch(() => {});
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  function toggleCollapsed() {
    setCollapsed((value) => {
      const next = !value;
      try { window.localStorage.setItem('timeok-admin-collapsed', String(next)); } catch {}
      return next;
    });
  }

  async function logout() {
    setLoggingOut(true);
    try {
      await api('/api/auth/logout', { method: 'POST' });
      router.replace('/admin/login');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const active = (item) => item.exact
    ? pathname === item.href
    : pathname === item.href || (!item.href.includes('?') && pathname.startsWith(`${item.href}/`));

  const sidebar = (
    <div className="flex h-full flex-col bg-[#292722] text-[#eee9df]">
      <div className={`flex h-[76px] items-center border-b border-white/10 ${collapsed ? 'justify-center px-2' : 'justify-between px-5'}`}>
        <Link href="/admin" aria-label="TIME OK Admin dashboard" className="overflow-hidden">
          {collapsed ? <span className="font-serif text-xl text-[#d3b77b]">T</span> : <Logo name={businessName} light />}
        </Link>
        {!collapsed && <span className="hidden text-[0.55rem] uppercase tracking-[0.18em] text-white/40 xl:inline">Admin</span>}
      </div>

      <nav aria-label="Admin navigation" className="admin-scrollbar flex-1 overflow-y-auto px-3 py-4">
        {GROUPS.map((group, groupIndex) => (
          <div key={group.title || 'overview'} className={groupIndex ? 'mt-5' : ''}>
            {group.title && !collapsed && <p className="mb-2 px-3 text-[0.57rem] font-semibold uppercase tracking-[0.2em] text-white/35">{group.title}</p>}
            {group.title && collapsed && <div className="mx-3 mb-2 border-t border-white/10" />}
            <ul className="space-y-1">
              {group.items.map(({ Icon, ...item }) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    title={collapsed ? item.label : undefined}
                    aria-current={active(item) ? 'page' : undefined}
                    className={`flex min-h-10 items-center gap-3 rounded-sm px-3 text-[0.76rem] transition-colors ${
                      active(item) ? 'bg-[#d3b77b]/15 text-[#e2c98e]' : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
                    } ${collapsed ? 'justify-center px-0' : ''}`}
                  >
                    <Icon size={16} strokeWidth={1.6} className="shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {!collapsed && item.href === '/admin/enquiries' && newEnquiries > 0 && (
                      <span className="ml-auto rounded-full bg-[#d3b77b] px-2 py-0.5 text-[0.58rem] font-medium text-[#292722]">{newEnquiries}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 px-3 py-3">
        <a href="/" target="_blank" rel="noopener noreferrer" title={collapsed ? 'View Website' : undefined} className={`flex min-h-10 items-center gap-3 rounded-sm px-3 text-xs text-white/60 hover:bg-white/[0.06] hover:text-white ${collapsed ? 'justify-center px-0' : ''}`}>
          <ExternalLink size={16} />{!collapsed && 'View Website'}
        </a>
        <button type="button" onClick={logout} disabled={loggingOut} title={collapsed ? 'Logout' : undefined} className={`flex min-h-10 w-full items-center gap-3 rounded-sm px-3 text-left text-xs text-white/60 hover:bg-white/[0.06] hover:text-white disabled:opacity-50 ${collapsed ? 'justify-center px-0' : ''}`}>
          <LogOut size={16} />{!collapsed && (loggingOut ? 'Signing out…' : 'Logout')}
        </button>
        {!collapsed && <p className="truncate px-3 pt-2 text-[0.63rem] text-white/35">{adminName || 'Administrator'}</p>}
      </div>
    </div>
  );

  const content = useMemo(() => children, [children]);

  return (
    <div className={`min-h-screen bg-[#f7f5ef] text-[#302d27] lg:grid ${collapsed ? 'lg:grid-cols-[76px_1fr]' : 'lg:grid-cols-[260px_1fr]'}`}>
      <aside className="sticky top-0 hidden h-screen lg:block">{sidebar}</aside>

      <div className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[#e7e1d6] bg-[#f7f5ef]/95 px-4 backdrop-blur lg:hidden">
        <Link href="/admin" aria-label="TIME OK Admin"><Logo name={businessName} /></Link>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open admin menu" className="rounded-full p-2 hover:bg-white"><Menu size={21} /></button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-label="Close admin menu" />
          <div className="absolute inset-y-0 left-0 w-[286px] max-w-[88%]">
            {sidebar}
            <button type="button" onClick={() => setOpen(false)} aria-label="Close admin menu" className="absolute right-3 top-5 p-2 text-white"><X size={20} /></button>
          </div>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-20 hidden h-[76px] items-center justify-between border-b border-[#e7e1d6] bg-[#f7f5ef]/90 px-6 backdrop-blur lg:flex xl:px-10">
          <div className="flex items-center gap-4">
            <button type="button" onClick={toggleCollapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="rounded-full p-2 text-[#625d52] transition-colors hover:bg-white">
              {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>
            <form onSubmit={(event) => { event.preventDefault(); router.push(`/admin/products?q=${encodeURIComponent(query)}`); }} className="relative hidden w-[min(34vw,380px)] md:block">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#928a7b]" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search admin products" placeholder="Search products…" className="h-10 w-full border border-[#e6dfd2] bg-white/70 pl-10 pr-4 text-xs outline-none transition focus:border-[#b89b5d]" />
            </form>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/enquiries" aria-label={`${newEnquiries} new enquiries`} className="relative rounded-full p-2.5 text-[#625d52] transition hover:bg-white">
              <Bell size={18} />
              {newEnquiries > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#b68c45]" />}
            </Link>
            <span className="mx-2 h-7 w-px bg-[#e6dfd2]" />
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8dfce] font-serif text-sm">{(adminName || 'A').slice(0, 1).toUpperCase()}</span>
            <span className="hidden max-w-36 truncate text-xs text-[#625d52] xl:block">{adminName}</span>
          </div>
        </header>
        <main className="min-w-0 px-4 py-6 sm:px-7 lg:px-8 lg:py-8 xl:px-10">{content}</main>
      </div>
    </div>
  );
}
