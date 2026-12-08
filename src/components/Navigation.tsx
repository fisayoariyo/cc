'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { AuthNav, AuthNavMobile } from '@/components/auth-nav';
import type { AuthNavInitialState } from '@/components/auth-nav';
import logoLockupColor from '@/assets/CC Logo Lockup (color).svg';
import logoLockupBlack from '@/assets/CC Logo Lockup (black).svg';

export default function Navigation({ initialAuthState }: { initialAuthState: AuthNavInitialState }) {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 50);
        ticking = false;
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
const routesToPrefetch = ['/', '/real-estate', '/travel', '/about', '/contact'];

    const warmRoutes = () => {
      routesToPrefetch.forEach((route) => router.prefetch(route));
    };

    if ('requestIdleCallback' in globalThis) {
      const id = globalThis.requestIdleCallback(warmRoutes, { timeout: 4000 });
      return () => globalThis.cancelIdleCallback(id);
    }

    const timeout = setTimeout(warmRoutes, 3000);
    return () => clearTimeout(timeout);
  }, [router]);

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Real Estate', path: '/real-estate' },
  { name: 'Travel', path: '/travel' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  /** Full-bleed media heroes need light nav text. */
const navOnDarkImage = !isScrolled && ['/', '/real-estate', '/travel', '/about', '/real-estate/construction'].includes(pathname);
  const isActivePath = (path: string) => pathname === path || (path !== '/' && pathname.startsWith(`${path}/`));

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled ? 'bg-background/95 backdrop-blur-md shadow-sm border-b border-border' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex items-center">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center"
            >
              {navOnDarkImage ? (
                <Image
                  src={logoLockupColor}
              alt="Charis Consult"
                  className="h-11 w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
                />
              ) : (
              <Image src={logoLockupBlack} alt="Charis Consult" className="h-11 w-auto" />
              )}
            </motion.div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`relative text-base font-medium transition-colors ${
                  isActivePath(item.path)
                    ? navOnDarkImage
                      ? 'text-white'
                      : 'text-primary'
                    : navOnDarkImage
                      ? 'text-white/90 hover:text-white'
                      : 'text-muted-foreground hover:text-primary'
                }`}
              >
                {item.name}
                {isActivePath(item.path) && (
                  <motion.div
                    layoutId="activeNav"
                    className={`absolute -bottom-1 left-0 right-0 h-0.5 ${navOnDarkImage ? 'bg-white' : 'bg-primary'}`}
                  />
                )}
              </Link>
            ))}
            <AuthNav navOnDarkImage={navOnDarkImage} initialState={initialAuthState} />
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`md:hidden ${navOnDarkImage ? 'text-white' : 'text-foreground'}`}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-card border-t border-border"
          >
            <div className="px-6 py-4 space-y-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block text-base font-medium ${
                    pathname === item.path ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
              <AuthNavMobile onNavigate={() => setIsMobileMenuOpen(false)} initialState={initialAuthState} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
