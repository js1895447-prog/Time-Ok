'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, X } from 'lucide-react';
import Logo from '@/components/Logo';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/collection', label: 'Our Collection' },
  { href: '/collection?group=clocks', label: 'Wall Clocks' },
  { href: '/collection?group=decor', label: 'Wall Decor' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact Us' },
];

export default function Navbar({ businessName }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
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

  const isActive = (href) => !href.includes('?') && (href === '/' ? pathname === '/' : pathname.startsWith(href));

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    router.push(q ? `/collection?q=${encodeURIComponent(q)}` : '/collection');
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-ivory/95 backdrop-blur transition-shadow duration-300 ${
        scrolled ? 'border-sand shadow-sm' : 'border-transparent'
      }`}
    >
      <div className="container-x flex h-[72px] items-center justify-between gap-6">
        <Link href="/" aria-label={`${businessName} home`}>
          <Logo name={businessName} />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {LINKS.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  className={`group relative py-2 text-[0.8rem] uppercase tracking-[0.16em] transition-colors hover:text-bronze ${
                    isActive(l.href) ? 'text-bronze' : 'text-charcoal'
                  }`}
                >
                  {l.label}
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-bronze transition-transform duration-300 ${
                      isActive(l.href) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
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
                  <Link
                    href={l.href}
                    className={`block py-4 text-sm uppercase tracking-[0.16em] ${
                      isActive(l.href) ? 'text-bronze' : 'text-charcoal'
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
