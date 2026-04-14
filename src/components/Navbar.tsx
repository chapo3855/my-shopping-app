import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, User, Search, Menu } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
}

export default function Navbar({ cartCount }: NavbarProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-bg border-b border-line h-20">
      <div className="max-w-7xl mx-auto px-10 h-full flex items-center justify-between">
        <div className="flex items-center gap-12">
          <Link to="/" className="text-2xl font-serif tracking-[0.2em] uppercase text-accent hover:opacity-80 transition-opacity">
            AURA
          </Link>
          <div className="hidden md:flex items-center gap-8 text-[11px] font-semibold uppercase tracking-widest text-text-secondary">
            <Link to="/products" className="hover:text-text-primary transition-colors">New Arrivals</Link>
            <Link to="/products?category=Wellness" className="hover:text-text-primary transition-colors">Wellness</Link>
            <Link to="/products?category=Apparel" className="hover:text-text-primary transition-colors">Collections</Link>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button className="p-2 text-text-secondary hover:text-text-primary transition-colors">
            <Search size={18} />
          </button>
          <Link to="/profile" className="p-2 text-text-secondary hover:text-text-primary transition-colors">
            <User size={18} />
          </Link>
          <Link to="/cart" className="p-2 text-text-secondary hover:text-text-primary transition-colors relative">
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-accent text-black text-[9px] font-bold rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
          <button className="md:hidden p-2 text-text-secondary hover:text-text-primary transition-colors">
            <Menu size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
}
