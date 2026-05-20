'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { FaUserCircle, FaSignOutAlt, FaPhoneAlt, FaWallet, FaBars, FaTimes } from 'react-icons/fa';

export default function Header() {
  const { user, logout } = useAuth() as any;
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  if (!user) return null;

  const isActive = (path: string) => pathname === path;

  const navLinkClass = (path: string) =>
    `font-medium transition-colors duration-200 ${
      isActive(path)
        ? 'text-blue-500 dark:text-accent-cyan'
        : 'text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-50 glass-panel border-x-0 border-t-0 rounded-none rounded-b-2xl">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 font-display text-2xl font-black">
          <span className="bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 text-transparent bg-clip-text">
            VEND MARKET
          </span>
          <span className="bg-blue-500/10 text-blue-600 dark:bg-accent-cyan/10 dark:text-accent-cyan px-2 py-0.5 rounded-md text-sm tracking-widest border border-blue-500/20 dark:border-accent-cyan/20">
            PRO
          </span>
        </Link>

        {/* Hamburger Menu Icon (Mobile) */}
        <button
          className="md:hidden p-2 text-gray-600 dark:text-gray-300"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
        </button>

        {/* Navigation Menu */}
        <nav
          className={`${
            mobileMenuOpen ? 'flex' : 'hidden'
          } md:flex flex-col md:flex-row absolute md:static top-20 left-0 right-0 glass-panel md:!bg-transparent md:!backdrop-blur-none md:!border-none md:!shadow-none md:!rounded-none p-6 md:p-0 gap-6 z-40`}
        >
          {user.role === 1 ? (
            <>
              <Link href="/site" className={navLinkClass('/site')} onClick={() => setMobileMenuOpen(false)}>Сайт</Link>
              <Link href="/users" className={navLinkClass('/users')} onClick={() => setMobileMenuOpen(false)}>Користувачі</Link>
              <Link href="/clients" className={navLinkClass('/clients')} onClick={() => setMobileMenuOpen(false)}>Клієнти</Link>
              <Link href="/machines" className={navLinkClass('/machines')} onClick={() => setMobileMenuOpen(false)}>Апарати</Link>
              <Link href="/sms" className={navLinkClass('/sms')} onClick={() => setMobileMenuOpen(false)}>SMS</Link>
            </>
          ) : (
            <Link href="/my-machines" className={navLinkClass('/my-machines')} onClick={() => setMobileMenuOpen(false)}>Мої апарати</Link>
          )}
        </nav>

        {/* Profile / Dropdown Section */}
        <div className="flex items-center gap-4">
          <ThemeToggle />
          
          <div className="relative">
            <div
              className="flex items-center gap-2 cursor-pointer p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              onMouseLeave={() => setTimeout(() => setDropdownOpen(false), 5000)}
            >
              <FaUserCircle className="text-gray-500 dark:text-gray-400" size={28} />
              <span className="hidden md:block font-semibold text-gray-800 dark:text-gray-200">
                {user.name} {user.surname}
              </span>
            </div>

            {/* Premium Glassmorphic Dropdown */}
            {dropdownOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-72 glass-panel p-2 flex flex-col z-50 animate-fade-in"
                onMouseEnter={() => setDropdownOpen(true)}
                onMouseLeave={() => setDropdownOpen(false)}
              >
                <div className="p-4 border-b border-gray-100 dark:border-white/10">
                  <div className="text-xs uppercase tracking-wider font-bold text-blue-500 dark:text-accent-cyan mb-1">
                    {user.role === 1 ? 'Адміністратор' : 'Клієнт'}
                  </div>
                  <div className="font-medium text-gray-900 dark:text-gray-100 truncate">
                    {user.email}
                  </div>
                </div>

                {user.role !== 1 && (
                  <div className="p-4 border-b border-gray-100 dark:border-white/10">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <FaWallet />
                        <span className="text-sm">Баланс рахунку</span>
                      </div>
                      <div className="font-bold text-gray-900 dark:text-white">
                        {user.balance ?? 0} грн
                      </div>
                    </div>
                    <Link
                      href="/balance-add"
                      className="w-full btn btn-primary py-2 text-sm"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Поповнити
                    </Link>
                  </div>
                )}

                <div className="p-2">
                  <a
                    href="tel:0958009195"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-gray-700 dark:text-gray-300"
                  >
                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-accent-cyan/10 flex items-center justify-center text-blue-600 dark:text-accent-cyan">
                      <FaPhoneAlt size={14} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Техпідтримка</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">095-800-91-95</div>
                    </div>
                  </a>

                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors text-rose-600 dark:text-rose-400 mt-1"
                  >
                    <FaSignOutAlt />
                    <span className="text-sm font-semibold">Вийти з акаунту</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

