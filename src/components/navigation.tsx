"use client";

import Link from "next/link";
import { ApertureToggle } from "./aperture-toggle";
import { Logo } from "@/components/logo";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Menu, X, Compass, Images, User, LayoutDashboard, Cpu } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

export function Navigation() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Check if session exists to show Admin dashboard link
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAdmin(!!session);
    };

    checkSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(!!session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape and return focus to toggle button
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-foreground/10 bg-background/80 backdrop-blur-lg transition-colors duration-300">
      <div className="w-full px-4 sm:px-6 md:px-12 h-16 sm:h-20 flex items-center justify-between">
        
        {/* Brand Logo Header */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 sm:gap-3 min-h-[44px] sm:min-h-0 py-1 rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-all"
        >
          {/* Viewfinder Icon Glass Container */}
          <div className="relative p-1.5 sm:p-2 rounded-xl border border-foreground/10 bg-foreground/[0.03] group-hover:border-primary/40 group-hover:bg-primary/10 transition-all duration-300 flex items-center justify-center shrink-0">
            <Logo className="h-5 w-5 sm:h-6 sm:w-6 text-foreground" />
            
            {/* Corner Tech Accents */}
            <span className="absolute -top-0.5 -left-0.5 w-1 h-1 border-t border-l border-foreground/40 group-hover:border-primary transition-colors duration-300" />
            <span className="absolute -bottom-0.5 -right-0.5 w-1 h-1 border-b border-r border-foreground/40 group-hover:border-primary transition-colors duration-300" />
          </div>

          {/* Brand Name & Subtitle */}
          <div className="flex flex-col min-w-0">
            <div className="flex items-center font-serif text-sm min-[380px]:text-base sm:text-lg md:text-xl font-bold tracking-wider text-foreground group-hover:text-foreground/90 transition-colors leading-tight truncate">
              <span>DANI&apos;S STILLS</span>
            </div>
            
            <div className="flex items-center gap-2 text-[10px] font-mono tracking-[0.18em] sm:tracking-[0.2em] text-muted-foreground uppercase group-hover:text-primary transition-colors leading-none mt-0.5">
              <span>VISUAL ARCHIVE</span>
            </div>
          </div>
        </Link>

        {/* Desktop Links & Aperture Switcher */}
        <div className="flex items-center gap-2.5 sm:gap-8">
          <nav aria-label="Primary navigation" className="hidden sm:flex items-center gap-6 md:gap-8 text-xs font-mono tracking-widest uppercase">
            <Link
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              className={`relative py-1 rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-colors duration-300 ${
                pathname === "/" ? "text-primary font-bold" : "text-foreground/70 hover:text-foreground"
              }`}
            >
              <span>Exhibition</span>
              {pathname === "/" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
              )}
            </Link>

            <Link
              href="/destinations"
              aria-current={pathname?.startsWith("/destinations") ? "page" : undefined}
              className={`relative py-1 rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-colors duration-300 ${
                pathname?.startsWith("/destinations") ? "text-primary font-bold" : "text-foreground/70 hover:text-foreground"
              }`}
            >
              <span>Spatial Index</span>
              {pathname?.startsWith("/destinations") && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
              )}
            </Link>

            {isAdmin && (
              <Link
                href="/limonada"
                aria-current={pathname?.startsWith("/limonada") ? "page" : undefined}
                className={`relative py-1 rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-colors duration-300 ${
                  pathname?.startsWith("/limonada") ? "text-primary font-bold" : "text-foreground/70 hover:text-foreground"
                }`}
              >
                <span>Dashboard</span>
                {pathname?.startsWith("/limonada") && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
                )}
              </Link>
            )}

            <Link
              href="/how-it-works"
              aria-current={pathname === "/how-it-works" ? "page" : undefined}
              className={`relative py-1 rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-colors duration-300 ${
                pathname === "/how-it-works" ? "text-primary font-bold" : "text-foreground/70 hover:text-foreground"
              }`}
            >
              <span>How It Works</span>
              {pathname === "/how-it-works" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
              )}
            </Link>

            <Link
              href="/about"
              aria-current={pathname === "/about" ? "page" : undefined}
              className={`relative py-1 rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-colors duration-300 ${
                pathname === "/about" ? "text-primary font-bold" : "text-foreground/70 hover:text-foreground"
              }`}
            >
              <span>About</span>
              {pathname === "/about" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
              )}
            </Link>
          </nav>

          <div className="h-6 w-px bg-foreground/15 hidden sm:block" />

          {/* Aperture Theme Toggle */}
          <ApertureToggle />

          {/* Mobile Menu Toggle Button */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="sm:hidden min-h-[44px] min-w-[44px] p-2.5 rounded-full border border-foreground/15 bg-background/80 text-foreground hover:border-primary active:scale-95 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-all cursor-pointer flex items-center justify-center"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? (
              <X aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Menu aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
            className="sm:hidden border-b border-foreground/10 bg-background/95 backdrop-blur-xl px-6 py-6 font-mono text-xs uppercase tracking-widest overflow-hidden"
          >
            <nav aria-label="Mobile navigation" className="space-y-3">
              <Link
                href="/"
                aria-current={pathname === "/" ? "page" : undefined}
                className={`flex items-center gap-3 min-h-[44px] py-3 px-4 rounded-xl border focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-all ${
                  pathname === "/"
                    ? "border-primary/50 bg-primary/10 text-primary font-bold"
                    : "border-foreground/10 text-foreground/80 hover:bg-foreground/5"
                }`}
              >
                <Images aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Exhibition</span>
              </Link>

              <Link
                href="/destinations"
                aria-current={pathname?.startsWith("/destinations") ? "page" : undefined}
                className={`flex items-center gap-3 min-h-[44px] py-3 px-4 rounded-xl border focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-all ${
                  pathname?.startsWith("/destinations")
                    ? "border-primary/50 bg-primary/10 text-primary font-bold"
                    : "border-foreground/10 text-foreground/80 hover:bg-foreground/5"
                }`}
              >
                <Compass aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Spatial Index</span>
              </Link>

              {isAdmin && (
                <Link
                  href="/limonada"
                  aria-current={pathname?.startsWith("/limonada") ? "page" : undefined}
                  className={`flex items-center gap-3 min-h-[44px] py-3 px-4 rounded-xl border focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-all ${
                    pathname?.startsWith("/limonada")
                      ? "border-primary/50 bg-primary/10 text-primary font-bold"
                      : "border-foreground/10 text-foreground/80 hover:bg-foreground/5"
                  }`}
                >
                  <LayoutDashboard aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>Dashboard</span>
                </Link>
              )}

              <Link
                href="/how-it-works"
                aria-current={pathname === "/how-it-works" ? "page" : undefined}
                className={`flex items-center gap-3 min-h-[44px] py-3 px-4 rounded-xl border focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-all ${
                  pathname === "/how-it-works"
                    ? "border-primary/50 bg-primary/10 text-primary font-bold"
                    : "border-foreground/10 text-foreground/80 hover:bg-foreground/5"
                }`}
              >
                <Cpu aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>How It Works</span>
              </Link>

              <Link
                href="/about"
                aria-current={pathname === "/about" ? "page" : undefined}
                className={`flex items-center gap-3 min-h-[44px] py-3 px-4 rounded-xl border focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-all ${
                  pathname === "/about"
                    ? "border-primary/50 bg-primary/10 text-primary font-bold"
                    : "border-foreground/10 text-foreground/80 hover:bg-foreground/5"
                }`}
              >
                <User aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>About</span>
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
