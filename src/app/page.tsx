'use client';

import React, { useEffect, useState } from 'react';
import { useAuth, api } from '../context/AuthContext';
import { FaUsers, FaBuilding, FaTint, FaInfoCircle } from 'react-icons/fa';

export default function DashboardHome() {
  const { user } = useAuth() as any;
  const [usersCount, setUsersCount] = useState(0);
  const [companiesCount, setCompaniesCount] = useState(0);
  const [machinesCount, setMachinesCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 1) return;

    const fetchData = async () => {
      try {
        const [usersRes, machinesRes, companiesRes] = await Promise.all([
          api.get('/user'),
          api.get('/machine/all'),
          api.get('/client'),
        ]);

        setUsersCount(usersRes.data?.filter((item: any) => item.id !== null).length || 0);
        setMachinesCount(machinesRes.data?.filter((item: any) => item.machine_id !== null).length || 0);
        setCompaniesCount(companiesRes.data?.filter((item: any) => item.id !== null).length || 0);
      } catch (error) {
        console.error('Error fetching statistics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (!user) return null;

  if (loading && user.role === 1) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      <div className="flex flex-col">
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Панель керування VendMarket</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1 text-lg">Повна статистика та аналітика мережі апаратів з продажу води</p>
      </div>

      {user.role === 1 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Users */}
          <div className="glass-panel relative overflow-hidden group hover:-translate-y-1 transition-all duration-300 border border-gray-200 dark:border-white/10 p-6 flex flex-col gap-4">
            <div className="flex justify-between items-center z-10">
              <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Користувачі</h4>
              <div className="p-3 bg-blue-50 dark:bg-blue-500/10 rounded-xl text-blue-500 dark:text-blue-400">
                <FaUsers size={24} />
              </div>
            </div>
            <div className="z-10">
              <div className="text-4xl font-display font-bold text-gray-900 dark:text-white">{usersCount}</div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Зареєстровані оператори та клієнти</p>
            </div>
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-blue-400/20 dark:bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-400/30 transition-all duration-500" />
          </div>

          {/* Card 2: Companies */}
          <div className="glass-panel relative overflow-hidden group hover:-translate-y-1 transition-all duration-300 border border-gray-200 dark:border-white/10 p-6 flex flex-col gap-4">
            <div className="flex justify-between items-center z-10">
              <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Компанії</h4>
              <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl text-emerald-500 dark:text-emerald-400">
                <FaBuilding size={24} />
              </div>
            </div>
            <div className="z-10">
              <div className="text-4xl font-display font-bold text-gray-900 dark:text-white">{companiesCount}</div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Активні дистриб'ютори та клієнтські мережі</p>
            </div>
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-emerald-400/20 dark:bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-400/30 transition-all duration-500" />
          </div>

          {/* Card 3: Machines */}
          <div className="glass-panel relative overflow-hidden group hover:-translate-y-1 transition-all duration-300 border border-gray-200 dark:border-white/10 p-6 flex flex-col gap-4">
            <div className="flex justify-between items-center z-10">
              <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Водомати</h4>
              <div className="p-3 bg-purple-50 dark:bg-purple-500/10 rounded-xl text-purple-500 dark:text-purple-400">
                <FaTint size={24} />
              </div>
            </div>
            <div className="z-10">
              <div className="text-4xl font-display font-bold text-gray-900 dark:text-white">{machinesCount}</div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Загальна кількість GSM диспенсерів</p>
            </div>
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-purple-400/20 dark:bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-400/30 transition-all duration-500" />
          </div>
        </div>
      ) : (
        <div className="glass-panel flex items-start sm:items-center gap-4 p-6 border-l-4 border-blue-500 bg-blue-50/50 dark:bg-blue-900/10">
          <div className="p-3 bg-blue-100 dark:bg-blue-500/20 rounded-full text-blue-600 dark:text-blue-400 shrink-0">
            <FaInfoCircle size={28} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Ласкаво просимо, {user.name}!</h3>
            <p className="text-gray-600 dark:text-gray-300 mt-1">Перейдіть до вкладки "Мої апарати" для перегляду та керування вашими водоматами.</p>
          </div>
        </div>
      )}
    </div>
  );
}


