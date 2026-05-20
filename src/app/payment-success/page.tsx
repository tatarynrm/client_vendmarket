'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { FaCheckCircle, FaWallet, FaArrowRight, FaHome } from 'react-icons/fa';

export default function PaymentSuccessPage() {
  const { user } = useAuth() as any;

  if (!user || user.role === 1) return null;

  return (
    <div className="flex items-center justify-center min-h-[80vh] p-4">
      <div className="glass-panel max-w-md w-full p-8 md:p-10 flex flex-col items-center text-center gap-8 border border-emerald-200 dark:border-emerald-500/30 relative overflow-hidden animate-fade-in shadow-2xl shadow-emerald-500/10">
        {/* Glow effect background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-400/20 dark:bg-emerald-500/20 rounded-full blur-[80px] pointer-events-none" />

        {/* Animated Checkmark Icon */}
        <div className="relative z-10 flex items-center justify-center">
          <div className="absolute w-24 h-24 bg-emerald-100 dark:bg-emerald-500/20 rounded-full animate-ping opacity-75" />
          <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-500/30 rounded-full flex items-center justify-center text-emerald-500 dark:text-emerald-400 relative z-10">
            <FaCheckCircle size={48} />
          </div>
        </div>

        <div className="relative z-10 flex flex-col gap-2">
          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Оплату виконано!</h1>
          <p className="text-gray-500 dark:text-gray-400">Ваш платіж успішно оброблено. Кредити будуть зараховані на баланс вашої компанії найближчим часом.</p>
        </div>

        {/* Payment Summary */}
        <div className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-2xl p-5 flex flex-col gap-3 relative z-10 text-left">
          <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-white/10">
            <span className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Платник</span>
            <span className="font-medium text-gray-900 dark:text-white">{user.name} {user.surname}</span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-white/10">
            <span className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Компанія</span>
            <span className="font-medium text-gray-900 dark:text-white">{user.company_name || 'Приватний кабінет'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Статус</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold uppercase bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
              <FaCheckCircle size={10} /> Успішно
            </span>
          </div>
        </div>

        {/* Actions Menu */}
        <div className="w-full flex flex-col gap-3 relative z-10 mt-2">
          <Link href="/my-machines" className="btn btn-primary h-14 w-full flex justify-between items-center px-6">
            <div className="flex items-center gap-3">
              <FaHome size={18} />
              <span>Панель керування</span>
            </div>
            <FaArrowRight />
          </Link>

          <Link href="/balance-add" className="btn btn-secondary h-14 w-full flex items-center justify-center gap-3">
            <FaWallet size={18} />
            <span>Поповнити рахунок ще раз</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
