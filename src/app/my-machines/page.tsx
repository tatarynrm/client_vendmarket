'use client';

import React, { useEffect, useState } from 'react';
import { useAuth, api } from '../../context/AuthContext';
import { FaLock, FaCogs, FaTint, FaRedo, FaCoins, FaMapMarkerAlt, FaMobileAlt, FaArrowCircleUp, FaCheckCircle, FaExclamationCircle, FaInfoCircle } from 'react-icons/fa';
import moment from 'moment';
// @ts-ignore
import 'moment/locale/uk';
import Modal from '../../components/Modal';

interface Machine {
  id: number;
  machine_id: string;
  machine_phone: string;
  address: string;
  machine_pin: string;
  month_balance: number;
}

export default function MyMachinesPage() {
  const { user, refreshUser } = useAuth() as any;
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackType, setFeedbackType] = useState('success');

  // Renewal Modal State
  const [renewMachine, setRenewMachine] = useState<Machine | null>(null);
  const [renewLoading, setRenewLoading] = useState(false);

  // Service Modal State
  const [activeServiceMachine, setActiveServiceMachine] = useState<Machine | null>(null);

  // Per-machine interactive inputs
  const [litersInputs, setLitersInputs] = useState<Record<string, number>>({});
  const [priceInputs, setPriceInputs] = useState<Record<string, string>>({});
  const [phoneInputs, setPhoneInputs] = useState<Record<string, string>>({});
  const [addressInputs, setAddressInputs] = useState<Record<string, string>>({});

  const fetchMachines = async () => {
    if (!user?.company_id) return;
    setLoading(true);
    try {
      const response = await api.post('/machine', {
        company_id: Number(user.company_id),
      });
      const data: Machine[] = response.data || [];
      setMachines(data);

      // Initialize inputs
      const liters: Record<string, number> = {};
      const prices: Record<string, string> = {};
      const phones: Record<string, string> = {};
      const addresses: Record<string, string> = {};
      data.forEach(m => {
        liters[m.machine_id] = 1;
        prices[m.machine_id] = '';
        phones[m.machine_id] = m.machine_phone || '';
        addresses[m.machine_id] = m.address || '';
      });
      setLitersInputs(liters);
      setPriceInputs(prices);
      setPhoneInputs(phones);
      setAddressInputs(addresses);
    } catch (error) {
      console.error('Failed to fetch my machines:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchMachines();
    }
  }, [user]);

  const handleInputChange = (machineId: string, type: string, val: any) => {
    if (type === 'liters') {
      setLitersInputs({ ...litersInputs, [machineId]: Number(val) });
    } else if (type === 'price') {
      setPriceInputs({ ...priceInputs, [machineId]: val });
    } else if (type === 'phone') {
      setPhoneInputs({ ...phoneInputs, [machineId]: val });
    } else if (type === 'address') {
      setAddressInputs({ ...addressInputs, [machineId]: val });
    }
  };

  const triggerFeedback = (msg: string, type = 'success') => {
    setFeedback(msg);
    setFeedbackType(type);
    setTimeout(() => {
      setFeedback('');
    }, 4500);
  };

  // COMMAND EXECUTION
  const sendCommand = async (url: string, payload: any, successText: string) => {
    try {
      const res = await api.post(url, payload);
      if (res.data) {
        triggerFeedback(`${successText} (${moment().format('LTS')})`, 'success');
      }
    } catch (error: any) {
      triggerFeedback(`Помилка: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const dispenseWater = (machine: Machine) => {
    const l = litersInputs[machine.machine_id] || 1;
    if (l < 1 || l > 70) return alert('Кількість літрів має бути від 1 до 70');
    if (!window.confirm(`Видати ${l} літрів води на апараті?`)) return;

    sendCommand('/msg', {
      data: {
        smsInfo: machine,
        liters: Number(l),
        userData: user,
      }
    }, `Команду на видачу ${l} літрів успішно надіслано!`);
  };

  const restartModule = (machine: Machine) => {
    if (!window.confirm('Перезавантажити модуль GSM?')) return;
    sendCommand('/msg/module-restart', {
      data: {
        smsInfo: machine,
        userData: user,
      }
    }, 'GSM модуль успішно перезавантажено!');
  };

  const collectCash = (machine: Machine) => {
    if (!window.confirm('Виконати Collect Cash?')) return;
    sendCommand('/msg/collect-cash', {
      data: {
        smsInfo: machine,
        userData: user,
      }
    }, 'Collect Cash успішно виконано!');
  };

  const updatePrice = (machine: Machine) => {
    const p = priceInputs[machine.machine_id];
    if (!p) return alert('Вкажіть нову ціну (наприклад: 150 = 1.50 грн)');
    if (!window.confirm(`Встановити нову ціну за літр: ${p}?`)) return;

    sendCommand('/msg/set-price', {
      data: {
        smsInfo: machine,
        priceForLitter: Number(p),
        userData: user,
      }
    }, 'Ціну за літр успішно змінено!');
  };

  const updatePhone = (machine: Machine) => {
    const phone = phoneInputs[machine.machine_id];
    if (!phone) return alert('Вкажіть номер телефону');
    if (!window.confirm(`Встановити новий номер телефону: ${phone}?`)) return;

    sendCommand('/msg/change-number', {
      data: {
        smsInfo: machine,
        newNumber: phone,
        userData: user,
      }
    }, 'Номер телефону успішно оновлено!');
    fetchMachines();
  };

  const updateAddress = async (machine: Machine) => {
    const addr = addressInputs[machine.machine_id];
    if (!addr) return alert('Вкажіть адресу');
    if (!window.confirm(`Змінити адресу апарату на: ${addr}?`)) return;

    try {
      const res = await api.post('/machine/change-adress', {
        id: machine.id,
        address: addr,
      });
      if (res.status === 200) {
        triggerFeedback('Адресу успішно змінено!', 'success');
        fetchMachines();
      }
    } catch (error) {
      triggerFeedback('Не вдалося змінити адресу', 'error');
    }
  };

  // BALANCED RENEWAL FLOW
  const handleRenewSubmit = async () => {
    if (!renewMachine) return;
    setRenewLoading(true);
    try {
      const res = await api.post('/machine/balance-up', {
        company_id: Number(user.company_id),
        id: Number(renewMachine.id),
      });

      if (res.data && res.data.status === 400) {
        triggerFeedback('Недостатньо коштів на балансі. Поповніть спочатку ваш рахунок!', 'error');
      } else if (Number(res.data) >= 100) {
        triggerFeedback('Апарат успішно активовано та розблоковано!', 'success');
        setRenewMachine(null);
        fetchMachines();
        refreshUser();
      } else {
        triggerFeedback('Не вдалося списати кошти', 'error');
      }
    } catch (error) {
      triggerFeedback('Помилка при поновленні балансу апарату', 'error');
    } finally {
      setRenewLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Мої апарати</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Керування та контроль ваших підключених диспенсерів води</p>
        </div>
        <div className="flex items-center gap-2 bg-white/50 dark:bg-black/20 px-4 py-2 rounded-xl border border-gray-200 dark:border-white/10 shadow-sm">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Ваш лімітний баланс:</span>
          <span className="text-xl font-bold text-blue-600 dark:text-accent-cyan">{user.balance ?? 0} грн</span>
        </div>
      </div>

      {feedback && (
        <div className={`flex items-center gap-2 p-4 rounded-xl border font-medium transition-all animate-fade-in ${feedbackType === 'success' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20'}`}>
          {feedbackType === 'success' ? <FaCheckCircle size={20} /> : <FaExclamationCircle size={20} />}
          <span>{feedback}</span>
        </div>
      )}

      {/* Grid of User Machines */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 text-gray-500 dark:text-gray-400 gap-4">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p>Завантаження ваших апаратів...</p>
        </div>
      ) : machines.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {machines.map((item) => {
            const isBlocked = item.month_balance < 100;

            return (
              <div
                key={item.id}
                className={`glass-panel flex flex-col relative overflow-hidden transition-all duration-300 ${!isBlocked && 'hover:-translate-y-1 hover:shadow-xl'} ${isBlocked ? 'opacity-90 border-rose-200 dark:border-rose-500/30' : 'border-gray-200 dark:border-white/10'}`}
              >
                {/* Visual Blocked Overlay */}
                {isBlocked && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 dark:bg-black/80 backdrop-blur-sm p-6 text-center">
                    <FaLock className="text-5xl text-rose-500 mb-4 drop-shadow-md" />
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Апарат заблоковано</div>
                    <p className="text-gray-600 dark:text-gray-300 mb-6 font-medium">Для відновлення роботи необхідно списати 100 кредитів</p>
                    <button
                      onClick={() => setRenewMachine(item)}
                      className="btn btn-primary flex items-center justify-center gap-2 w-full max-w-[250px]"
                      style={{
                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                        boxShadow: '0 0 15px rgba(239, 68, 68, 0.4)'
                      }}
                    >
                      <FaArrowCircleUp /> Поновити користування
                    </button>
                  </div>
                )}

                {/* Card Header Illustration */}
                <div className="flex items-center gap-4 p-5 border-b border-gray-100 dark:border-white/5">
                  <div className="w-14 h-14 shrink-0 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-50 dark:from-slate-800 dark:to-slate-900 rounded-xl shadow-inner border border-gray-200 dark:border-slate-700">
                    <svg viewBox="0 0 64 64" className="w-10 h-10">
                      {/* Premium Cyan glowing cyberpunk dispenser icon */}
                      <rect x="18" y="4" width="28" height="52" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                      <rect x="22" y="8" width="20" height="12" rx="2" fill="#0f172a" stroke="#00f2fe" strokeWidth="1" />
                      <circle cx="32" cy="14" r="2" fill="#00f2fe" />
                      <line x1="22" y1="28" x2="42" y2="28" stroke="#38bdf8" strokeWidth="2" />
                      <path d="M32 30 L32 38" stroke="#00f2fe" strokeWidth="3" strokeLinecap="round" />
                      <circle cx="32" cy="40" r="1.5" fill="#38bdf8" />
                      <rect x="24" y="44" width="16" height="8" rx="1" fill="#0f172a" stroke="#38bdf8" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Апарат #{item.machine_id}</h3>
                    <p className="text-sm font-mono text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-white/5 px-2 py-1 rounded mt-1 inline-block">ПІН: {item.machine_pin || 'Не налаштовано'}</p>
                  </div>
                </div>

                {/* Machine Stats */}
                <div className="p-5 flex flex-col gap-3 flex-1">
                  <div className="flex items-start gap-3">
                    <FaMapMarkerAlt className="text-blue-500 dark:text-accent-cyan shrink-0 mt-1" />
                    <span className="text-sm text-gray-700 dark:text-gray-300 leading-tight" title={item.address}>
                      {item.address || 'Адресу не вказано'}
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <FaMobileAlt className="text-blue-500 dark:text-accent-cyan shrink-0 mt-1" />
                    <span className="text-sm text-gray-700 dark:text-gray-300 leading-tight">
                      Номер SIM: {item.machine_phone || 'Не встановлено'}
                    </span>
                  </div>
                </div>

                {/* Water Dispense Action Drawer */}
                {!isBlocked && (
                  <div className="flex items-stretch gap-2 p-5 bg-gray-50/50 dark:bg-white/5 border-t border-gray-100 dark:border-white/5">
                    <div className="flex-1">
                      <input
                        type="number"
                        className="form-input w-full h-full"
                        min="1"
                        max="70"
                        value={litersInputs[item.machine_id] || 1}
                        onChange={(e) => handleInputChange(item.machine_id, 'liters', e.target.value)}
                        placeholder="Кількість літрів"
                      />
                    </div>
                    <button onClick={() => dispenseWater(item)} className="btn btn-primary flex items-center justify-center gap-2 whitespace-nowrap">
                      <FaTint /> Видати воду
                    </button>
                  </div>
                )}

                {/* Servicing Modal trigger */}
                {!isBlocked && (
                  <div className="p-5 border-t border-gray-100 dark:border-white/5 bg-gray-50/30 dark:bg-black/20">
                    <button
                      onClick={() => setActiveServiceMachine(item)}
                      className="flex items-center justify-center gap-2 text-sm font-medium py-2 px-4 rounded-lg bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors w-full text-gray-700 dark:text-gray-300 shadow-sm"
                    >
                      <FaCogs />
                      <span>Сервісні налаштування</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-12 text-center text-gray-500 dark:text-gray-400 font-medium glass-panel">
          У вашої компанії наразі немає підключених автоматів води.
        </div>
      )}

      {/* SERVICE MACHINE MODAL */}
      <Modal 
        isOpen={!!activeServiceMachine} 
        onClose={() => setActiveServiceMachine(null)} 
        title={`Сервісні налаштування апарату #${activeServiceMachine?.machine_id}`}
        maxWidth="max-w-4xl"
      >
        {activeServiceMachine && (
          <div className="flex flex-col gap-6 overflow-x-hidden">
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={() => restartModule(activeServiceMachine)} className="btn btn-secondary flex-1 flex items-center justify-center gap-2">
                <FaRedo /> Перезавантажити GSM
              </button>
              <button onClick={() => collectCash(activeServiceMachine)} className="btn btn-secondary flex-1 flex items-center justify-center gap-2">
                <FaCoins /> Виконати Collect Cash
              </button>
            </div>

            <div className="border-t border-gray-200 dark:border-white/10 pt-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4">Налаштування параметрів</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Set Price */}
                <div className="flex flex-col gap-2 p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10">
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Нова ціна (150 = 1.50 грн)</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      className="form-input flex-1"
                      placeholder="Ціна"
                      value={priceInputs[activeServiceMachine.machine_id] || ''}
                      onChange={(e) => handleInputChange(activeServiceMachine.machine_id, 'price', e.target.value)}
                    />
                    <button onClick={() => updatePrice(activeServiceMachine)} className="btn btn-primary px-6">
                      Зберегти
                    </button>
                  </div>
                </div>

                {/* Phone change */}
                <div className="flex flex-col gap-2 p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10">
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Новий номер телефону</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="form-input flex-1"
                      placeholder="380..."
                      value={phoneInputs[activeServiceMachine.machine_id] || ''}
                      onChange={(e) => handleInputChange(activeServiceMachine.machine_id, 'phone', e.target.value)}
                    />
                    <button onClick={() => updatePhone(activeServiceMachine)} className="btn btn-primary px-6">
                      Оновити
                    </button>
                  </div>
                </div>

                {/* Address change */}
                <div className="flex flex-col gap-2 p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10">
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Нова адреса апарату</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="form-input flex-1"
                      placeholder="Адреса"
                      value={addressInputs[activeServiceMachine.machine_id] || ''}
                      onChange={(e) => handleInputChange(activeServiceMachine.machine_id, 'address', e.target.value)}
                    />
                    <button onClick={() => updateAddress(activeServiceMachine)} className="btn btn-primary px-6">
                      Змінити
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end pt-2">
              <button className="btn btn-secondary" onClick={() => setActiveServiceMachine(null)}>Закрити</button>
            </div>
          </div>
        )}
      </Modal>

      {/* PREMIUM GLASS RENEWAL MODAL */}
      <Modal isOpen={!!renewMachine} onClose={() => setRenewMachine(null)} title={`Поновити користування апаратом #${renewMachine?.machine_id}`}>
        <div className="flex flex-col gap-4">
          <p className="text-gray-700 dark:text-gray-300">З вашого основного балансу буде списано <strong className="text-gray-900 dark:text-white">100 кредитів</strong>.</p>
          <div className="bg-gray-100 dark:bg-white/5 p-3 rounded-lg text-center font-mono font-bold text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-white/10">
            <span>100 кредитів = 100 грн</span>
          </div>
          <p className="flex items-start gap-2 text-sm text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-500/10 p-3 rounded-lg border border-amber-200 dark:border-amber-500/20">
            <FaInfoCircle className="mt-0.5 shrink-0" /> Ця дія автоматично розблокує апарат та активує його на поточний календарний місяць.
          </p>

          <div className="flex justify-end gap-3 mt-4">
            <button
              onClick={() => setRenewMachine(null)}
              className="btn btn-secondary"
              disabled={renewLoading}
            >
              Скасувати
            </button>
            <button
              onClick={handleRenewSubmit}
              className="btn btn-primary"
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                boxShadow: '0 0 15px rgba(16, 185, 129, 0.3)'
              }}
              disabled={renewLoading}
            >
              {renewLoading ? 'Списання...' : 'Підтверджую списання'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
