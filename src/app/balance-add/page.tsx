'use client';

import React, { useState } from 'react';
import { useAuth, api } from '../../context/AuthContext';
import { FaWallet, FaArrowRight, FaCoins, FaCreditCard, FaLock } from 'react-icons/fa';

export default function BalanceAddPage() {
  const { user } = useAuth() as any;
  const [amount, setAmount] = useState(100);
  const [htmlButtonToPay, setHtmlButtonToPay] = useState('');
  const [loading, setLoading] = useState(false);

  const createPayment = async (e: any) => {
    e.preventDefault();
    if (amount < 10 || amount > 10000) {
      alert('Сума поповнення повинна бути в межах від 10 до 10 000 грн');
      return;
    }

    setLoading(true);
    try {
      // payload matches NestJS expected arguments: { amount, company_id, name, surname }
      const res = await api.post('/liqpay/create-payment', {
        amount: Number(amount),
        company_id: Number(user.company_id),
        name: user.name || '',
        surname: user.surname || '',
      });

      if (res.data) {
        setHtmlButtonToPay(res.data);
      }
    } catch (error) {
      console.error('Failed to create payment checkout:', error);
      alert('Не вдалося сформувати рахунок. Спробуйте пізніше.');
    } finally {
      setLoading(false);
    }
  };

  const handleAmountSelect = (val: number) => {
    setAmount(val);
    setHtmlButtonToPay(''); // Reset button when amount changes so they must regenerate it
  };

  if (!user || user.role === 1) return null;

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Поповнення рахунку</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Поповнення балансу компанії для лімітного списання та активації апаратів</p>
        </div>
        <div className="flex items-center gap-3 bg-white dark:bg-white/5 px-5 py-3 rounded-2xl border border-gray-200 dark:border-white/10 shadow-sm">
          <div className="p-2 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-lg">
            <FaWallet size={20} />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Ваш баланс</span>
            <span className="text-xl font-bold text-gray-900 dark:text-white leading-none">{user.balance ?? 0} грн</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left: Input amount card */}
        <div className="glass-panel p-6 border border-gray-200 dark:border-white/10 flex flex-col gap-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 dark:bg-amber-500/20 text-amber-500 dark:text-amber-400 rounded-lg">
              <FaCoins size={20} />
            </div>
            Введіть суму поповнення
          </h3>
          
          <form onSubmit={createPayment} className="flex flex-col gap-6">
            {/* Quick Presets */}
            <div className="flex flex-wrap gap-2">
              {[50, 100, 200, 500, 1000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleAmountSelect(preset)}
                  className={`flex-1 min-w-[70px] py-2 px-3 rounded-xl font-medium text-sm transition-all border ${amount === preset ? 'bg-blue-50 dark:bg-accent-cyan/10 text-blue-700 dark:text-accent-cyan border-blue-200 dark:border-accent-cyan/30 shadow-sm' : 'bg-white dark:bg-white/5 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10'}`}
                >
                  +{preset}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Бажана сума (грн)</label>
              <div className="relative">
                <input
                  type="number"
                  className="form-input w-full text-lg font-bold pr-16"
                  min="10"
                  max="10000"
                  value={amount}
                  onChange={(e) => {
                    setAmount(Number(e.target.value));
                    setHtmlButtonToPay('');
                  }}
                  required
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold font-mono">UAH</span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Мінімальна сума: 10 грн. Максимальна сума: 10 000 грн.</p>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary h-14 w-full flex items-center justify-center gap-2 text-lg"
              disabled={loading}
            >
              <span>{loading ? 'Формування...' : 'Сформувати рахунок'}</span>
              <FaArrowRight />
            </button>
          </form>
        </div>

        {/* Right: Payment Method Integration */}
        <div className="glass-panel p-6 border border-gray-200 dark:border-white/10 flex flex-col gap-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <div className="p-2.5 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <FaCreditCard size={20} />
            </div>
            Оплата через LiqPay
          </h3>

          <div className="flex flex-col gap-3">
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">Платіж обробляється миттєво платіжним шлюзом LiqPay (ПриватБанк).</p>
            <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 rounded-lg text-sm font-medium w-fit">
              <FaLock />
              <span>Безпечне SSL-з'єднання PCI-DSS</span>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center min-h-[250px] transition-all">
            {htmlButtonToPay ? (
              <div className="flex flex-col items-center justify-center w-full animate-fade-in">
                <p className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">Рахунок готовий до сплати</p>
                <div className="text-5xl font-display font-bold text-gray-900 dark:text-white mb-8 drop-shadow-sm">{amount} грн</div>
                
                {/* Dangerously inject the generated LiqPay button */}
                <div 
                  className="w-full flex justify-center [&>form>input[type=image]]:hover:scale-105 [&>form>input[type=image]]:transition-transform"
                  dangerouslySetInnerHTML={{
                    __html: htmlButtonToPay,
                  }}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center gap-4 opacity-50">
                <div className="p-4 bg-gray-200 dark:bg-white/10 rounded-full text-gray-400 dark:text-gray-500">
                  <FaCreditCard size={48} />
                </div>
                <p className="text-gray-500 dark:text-gray-400 font-medium max-w-[250px]">Натисніть "Сформувати рахунок" для вибору платіжного методу</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
