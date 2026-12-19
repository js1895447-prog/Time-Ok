'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Heart, Menu, Search, X } from 'lucide-react';
import Logo from '@/components/Logo';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/collection', label: 'Collection' },
  {
    label: 'Wall Clocks',
    href: '/collection?group=clocks',
    children: [
      { href: '/collection?group=clocks', label: 'Shop All Clocks' },
      { href: '/collection?sort=popularity&group=clocks', label: 'Most Loved' },
      { href: '/collection?sort=newest&group=clocks', label: 'New Arrivals' },
    ],
  },
  {
    label: 'Wall Decor',
    href: '/collection?group=decor',
    children: [
      { href: '/collection?group=decor', label: 'Shop All Decor' },
      { href: '/collection?sort=popularity&group=decor', label: 'Trending Pieces' },
      { href: '/collection?sort=newest&group=decor', label: 'New Arrivals' },
    ],
  },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact Us' },
];

export default function Navbar({ businessName }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [scrolled, setScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setSearchOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  useEffect(() => {
    const value = query.trim();
    if (!searchOpen || value.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`/api/products?suggest=true&q=${encodeURIComponent(value)}`)
        .then((response) => response.ok ? response.json() : { suggestions: [] })
        .then((data) => setSuggestions(data.suggestions || []))
        .catch(() => setSuggestions([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const isActive = (href) => !href.includes('?') && (href === '/' ? pathname === '/' : pathname.startsWith(href));

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    router.push(q ? `/collection?q=${encodeURIComponent(q)}` : '/collection');
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-ivory/95 backdrop-blur-xl transition-all duration-300 ${
        scrolled ? 'border-sand/90 shadow-[0_8px_30px_-24px_rgba(58,48,40,0.45)]' : 'border-sand/40'
      }`}
    >
      <div className="container-x flex h-[76px] items-center justify-between gap-6">
        <Link href="/" aria-label={`${businessName} home`}>
          <Logo name={businessName} />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {LINKS.map((l) => (
              <li key={l.label} className="relative" onMouseLeave={() => setActiveMenu('')}>
                {l.children ? (
                  <>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveMenu(l.label)}
                      onClick={() => setActiveMenu((value) => value === l.label ? '' : l.label)}
                      className={`flex items-center gap-1.5 py-6 text-[0.68rem] uppercase tracking-[0.19em] transition-colors hover:text-bronze ${
                        isActive(l.href) ? 'text-bronze' : 'text-cocoa'
                      }`}
                      aria-expanded={activeMenu === l.label}
                    >
                      {l.label}<ChevronDown size={13} className={`transition-transform ${activeMenu === l.label ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence>
                      {activeMenu === l.label && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.18 }}
                          className="absolute left-1/2 top-full w-56 -translate-x-1/2 border border-sand bg-ivory p-2 shadow-[0_18px_50px_-24px_rgba(58,48,40,0.5)]"
                        >
                          {l.children.map((child) => (
                            <Link key={child.href} href={child.href} onClick={() => setActiveMenu('')} className="block px-4 py-3 text-sm text-cocoa transition-colors hover:bg-cream hover:text-bronze">
                              {child.label}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                ) : (
                  <Link
                    href={l.href}
                    className={`group relative block py-6 text-[0.68rem] uppercase tracking-[0.19em] transition-colors hover:text-bronze ${
                      isActive(l.href) ? 'text-bronze' : 'text-cocoa'
                    }`}
                  >
                    {l.label}
                    <span className={`absolute inset-x-0 bottom-4 h-px origin-left bg-bronze transition-transform duration-300 ${isActive(l.href) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <Link href="/wishlist" aria-label="Open wishlist" className="rounded-full p-2.5 text-charcoal transition-colors hover:text-bronze">
            <Heart size={20} strokeWidth={1.5} />
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={searchOpen ? 'Close search' : 'Search products'}
            aria-expanded={searchOpen}
            className="rounded-full p-2.5 text-charcoal transition-colors hover:text-bronze"
          >
            {searchOpen ? <X size={20} strokeWidth={1.5} /> : <Search size={20} strokeWidth={1.5} />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="rounded-full p-2.5 text-charcoal transition-colors hover:text-bronze lg:hidden"
          >
            {open ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-sand bg-ivory"
          >
            <form onSubmit={submitSearch} role="search" className="container-x flex items-center gap-3 py-4">
              <Search size={18} className="shrink-0 text-bronze" strokeWidth={1.5} />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search clocks, wall art, decor…"
                aria-label="Search products"
                className="w-full bg-transparent py-1 text-base text-charcoal placeholder:text-charcoal-soft/60 focus:outline-none"
              />
              <button type="submit" className="btn-primary btn-sm shrink-0">
                Search
              </button>
            </form>
            {suggestions.length > 0 && (
              <div className="container-x pb-4">
                <ul className="grid gap-1 border-t border-sand pt-3 sm:grid-cols-2">
                  {suggestions.map((suggestion) => (
                    <li key={`${suggestion.type}-${suggestion.href}`}>
                      <Link
                        href={suggestion.href}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center justify-between gap-4 px-3 py-2 text-sm transition-colors hover:bg-cream"
                      >
                        <span>
                          {suggestion.name}
                          {suggestion.modelNumber && <span className="ml-2 text-xs text-charcoal-soft">{suggestion.modelNumber}</span>}
                        </span>
                        <span className="text-[0.65rem] uppercase tracking-wider text-bronze">{suggestion.type}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="overflow-hidden border-t border-sand bg-ivory lg:hidden"
          >
            <ul className="container-x flex flex-col py-3">
              {LINKS.map((l) => (
                <li key={l.label} className="border-b border-sand/70 last:border-0">
                  {l.children ? (
                    <details>
                      <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-sm uppercase tracking-[0.16em] text-cocoa">
                        {l.label}<ChevronDown size={15} />
                      </summary>
                      <div className="pb-3 pl-3">
                        {l.children.map((child) => (
                          <Link key={child.href} href={child.href} className="block py-2.5 text-sm text-charcoal-soft">{child.label}</Link>
                        ))}
                      </div>
                    </details>
                  ) : (
                    <Link
                      href={l.href}
                      className={`block py-4 text-sm uppercase tracking-[0.16em] ${
                        isActive(l.href) ? 'text-bronze' : 'text-cocoa'
                      }`}
                    >
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
