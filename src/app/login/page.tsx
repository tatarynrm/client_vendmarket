'use client';

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FaLock, FaEnvelope, FaEye, FaEyeSlash } from 'react-icons/fa';

export default function LoginPage() {
  const { login } = useAuth() as any;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    const result = await login(email, password);
    if (!result.success) {
      setErrorMsg(result.error);
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-gray-50 dark:bg-black">
      {/* Glowing Orbs */}
      <div className="absolute top-[20%] left-[20%] w-96 h-96 bg-blue-500/20 dark:bg-accent-cyan/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[20%] w-96 h-96 bg-purple-500/20 dark:bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="glass-panel w-full max-w-md p-8 md:p-10 flex flex-col gap-8 relative z-10 border border-gray-200 dark:border-white/10 shadow-2xl rounded-2xl animate-fade-in">
        <div className="flex flex-col items-center text-center gap-2">
          <h1 className="text-3xl font-display font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-accent-cyan dark:to-blue-500 drop-shadow-sm">
            VEND MARKET
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Введіть ваші дані для входу в систему</p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 p-4 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm font-medium animate-fade-in">
            <span className="text-lg">⚠️</span> {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">Електронна пошта</label>
            <div className="relative flex items-center group">
              <FaEnvelope className="absolute left-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="email"
                className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-gray-900 dark:text-white"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">Пароль</label>
            <div className="relative flex items-center group">
              <FaLock className="absolute left-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="w-full pl-12 pr-12 py-3 bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-gray-900 dark:text-white"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="absolute right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 dark:from-accent-cyan dark:to-blue-500 dark:hover:from-blue-400 dark:hover:to-blue-400 text-white font-bold text-lg shadow-[0_4px_14px_0_rgba(59,130,246,0.39)] dark:shadow-[0_0_20px_rgba(0,242,254,0.3)] hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 mt-2" 
            disabled={submitting}
          >
            {submitting ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Вхід...
              </div>
            ) : 'Увійти'}
          </button>
        </form>
      </div>
    </div>
  );
}
