'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useAuth, api } from '../../context/AuthContext';
import moment from 'moment';
// @ts-ignore
import 'moment/locale/uk';
import { FaSearch, FaCalendarAlt, FaBuilding, FaFilter, FaHistory, FaCoins } from 'react-icons/fa';
import ExportExcel from '../../components/ExportExcel';
import CustomDateInput from '../../components/CustomDateInput';
import CustomSelect from '../../components/CustomSelect';

export default function SmsPage() {
  const { user } = useAuth() as any;
  const [sms, setSms] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [companyId, setCompanyId] = useState('0');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [totalPrice, setTotalPrice] = useState('0.00');

  // Set locale for moment
  moment.locale('uk');

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [companiesRes, smsTodayRes] = await Promise.all([
        api.get('/client'),
        api.get('/sms'),
      ]);
      setCompanies(companiesRes.data || []);
      setSms(smsTodayRes.data || []);
    } catch (error) {
      console.error('Failed to load initial SMS data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 1) {
      fetchInitialData();
    }
  }, [user]);

  // Handle selected company name
  useEffect(() => {
    if (companyId === '0') {
      setCompanyName('');
    } else {
      const selected: any = companies.find((c: any) => c.id.toString() === companyId);
      setCompanyName(selected ? selected.company_name : '');
    }
  }, [companyId, companies]);

  // Calculate total price of currently loaded SMS
  useEffect(() => {
    const validSms = sms.filter((item: any) => item.company_id !== null);
    const sum = validSms.reduce((acc, cur: any) => acc + Number(cur.price || 0), 0);
    setTotalPrice(sum.toFixed(2));
  }, [sms]);

  const handleFetchFiltered = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateFrom || !dateTo) {
      alert('Будь ласка, оберіть початкову та кінцеву дати');
      return;
    }

    setLoading(true);
    try {
      let res;
      if (companyId !== '0') {
        res = await api.post('/sms/by-date-company', {
          dateFrom,
          dateTo,
          company_id: companyId,
        });
      } else {
        res = await api.post('/sms/by-date', {
          dateFrom,
          dateTo,
        });
      }
      setSms(res.data || []);
    } catch (error) {
      console.error('Failed to fetch filtered SMS:', error);
      alert('Не вдалося завантажити дані для обраного періоду');
    } finally {
      setLoading(false);
    }
  };

  const toTimestamp = (strDate: string) => Date.parse(strDate);

  // Search filter and sorting
  const filteredSms = useMemo(() => {
    const term = search.toLowerCase().trim();
    return sms
      .filter((item: any) => item.company_id !== null)
      .filter((item: any) =>
        !term ? true : item.company_name?.toLowerCase().includes(term)
      )
      .sort((a: any, b: any) => toTimestamp(b.created_at) - toTimestamp(a.created_at));
  }, [sms, search]);

  if (!user || user.role !== 1) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Логи та звітність SMS</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Аналіз надісланих команд та розрахунок вартості сервісу</p>
        </div>
        <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 px-4 py-2 rounded-xl border border-indigo-200 dark:border-indigo-500/20 shadow-sm font-medium">
          <FaHistory size={18} />
          <span>Історія трансляцій</span>
        </div>
      </div>

      {/* Filter and configuration Card */}
      <div className="glass-panel relative z-20 p-6 border border-gray-200 dark:border-white/10 flex flex-col gap-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-lg">
            <FaFilter size={18} />
          </div>
          Параметри фільтрації періоду
        </h3>
        <form onSubmit={handleFetchFiltered} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <FaCalendarAlt /> Від дати
              </label>
              <CustomDateInput
                name="dateFrom"
                value={dateFrom}
                onChange={(e: any) => setDateFrom(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <FaCalendarAlt /> До дати
              </label>
              <CustomDateInput
                name="dateTo"
                value={dateTo}
                onChange={(e: any) => setDateTo(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <FaBuilding /> Компанія-клієнт
              </label>
              <CustomSelect
                name="companyId"
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                options={[
                  { value: '0', label: 'Всі компанії' },
                  ...companies.map((c: any) => ({ value: c.id, label: c.company_name }))
                ]}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              Показати період
            </button>
          </div>
        </form>
      </div>

      {/* Summary Statistics Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-6 flex items-center gap-5 border-l-4 border-amber-400">
          <div className="p-4 bg-amber-100 dark:bg-amber-500/20 text-amber-500 dark:text-amber-400 rounded-2xl shadow-inner">
            <FaCoins size={32} />
          </div>
          <div className="flex flex-col">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Загальна вартість SMS за період</h4>
            <div className="text-3xl font-display font-bold text-amber-500 dark:text-amber-400 drop-shadow-sm">{totalPrice} грн</div>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-5 border-l-4 border-blue-500">
          <div className="p-4 bg-blue-100 dark:bg-blue-500/20 text-blue-500 dark:text-blue-400 rounded-2xl shadow-inner">
            <FaHistory size={32} />
          </div>
          <div className="flex flex-col">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Кількість надісланих повідомлень</h4>
            <div className="text-3xl font-display font-bold text-blue-600 dark:text-accent-cyan drop-shadow-sm">{filteredSms.length} SMS</div>
          </div>
        </div>
      </div>

      {/* Search and Action Bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="glass-panel flex items-center gap-3 p-3 flex-1 w-full md:w-auto">
          <FaSearch className="text-gray-400 ml-2" />
          <input
            type="text"
            placeholder="Швидкий пошук за назвою компанії..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none w-full text-gray-900 dark:text-gray-100 placeholder-gray-500 font-sans"
          />
        </div>

        {filteredSms.length > 0 && (
          <div className="shrink-0">
            <ExportExcel
              apiData={filteredSms}
              fileName={`Звіт_SMS_${companyName || 'Всі_Компанії'}_${dateFrom || 'сьогодні'}_${dateTo || ''}`}
            />
          </div>
        )}
      </div>

      {/* SMS Table Panel */}
      <div className="glass-panel overflow-hidden border border-gray-200 dark:border-white/10">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-16 text-gray-500 dark:text-gray-400 gap-4">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p>Завантаження інформації про SMS...</p>
          </div>
        ) : filteredSms.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th style={{ width: '60px', textAlign: 'center' }}>#</th>
                  <th>Компанія</th>
                  <th>Дія / Команда</th>
                  <th>Дата та час відправки</th>
                  <th style={{ textAlign: 'right' }}>Вартість</th>
                </tr>
              </thead>
              <tbody>
                {filteredSms.map((item: any, idx) => (
                  <tr key={item.id || idx}>
                    <td className="text-center font-mono text-gray-500 dark:text-gray-400">{idx + 1}</td>
                    <td>
                      <span className="font-semibold text-gray-900 dark:text-white">{item.company_name}</span>
                    </td>
                    <td>
                      <span className="inline-flex px-2.5 py-1 rounded-md text-xs font-bold uppercase bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300 border border-gray-200 dark:border-white/10">
                        {item.status_name}
                      </span>
                    </td>
                    <td className="text-sm text-gray-600 dark:text-gray-400">
                      {moment(item.created_at).format('LLLL')}
                    </td>
                    <td className="text-right font-bold text-gray-900 dark:text-white">
                      {Number(item.price || 0).toFixed(2)} грн
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-16 text-center text-gray-500 dark:text-gray-400 font-medium">
            <p>Не знайдено жодного SMS запису за вказаними фільтрами.</p>
          </div>
        )}
      </div>
    </div>
  );
}


