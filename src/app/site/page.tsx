'use client';

import React, { useEffect, useState } from 'react';
import { useAuth, api } from '../../context/AuthContext';
import { FaGlobe, FaPhoneAlt, FaCoins, FaSave, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';

export default function SiteAdminPage() {
  const { user } = useAuth() as any;
  const [machines, setMachines] = useState([]);
  const [contactBtn, setContactBtn] = useState({ id: 1, phone_number: '' });
  const [feedback, setFeedback] = useState('');
  const [feedbackType, setFeedbackType] = useState('success');
  const [loading, setLoading] = useState(false);

  // For inline machine modifications
  const [machineEdits, setMachineEdits] = useState<Record<number, { title: string, price: string | number }>>({});

  const fetchData = async () => {
    setLoading(true);
    try {
      const [machinesRes, contactsRes] = await Promise.all([
        api.get('/site'),
        api.get('/site/contacts'),
      ]);
      setMachines(machinesRes.data || []);
      if (contactsRes.data) {
        setContactBtn(contactsRes.data);
      }

      // Initialize edit forms for machines
      const edits: Record<number, { title: string, price: string | number }> = {};
      (machinesRes.data || []).forEach((m: any) => {
        edits[m.id] = {
          title: m.machine_name || '',
          price: m.machine_price || '',
        };
      });
      setMachineEdits(edits);
    } catch (error) {
      console.error('Failed to fetch site data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 1) {
      fetchData();
    }
  }, [user]);

  const handleContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContactBtn({ ...contactBtn, phone_number: e.target.value });
  };

  const handleMachineEditChange = (id: number, field: string, value: string) => {
    setMachineEdits({
      ...machineEdits,
      [id]: {
        ...machineEdits[id],
        [field]: value,
      },
    });
  };

  const updatePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactBtn.phone_number) {
      alert('Будь ласка, вкажіть дійсний номер телефону');
      return;
    }

    try {
      await api.post('/site/update-number', {
        id: contactBtn.id,
        phone_number: contactBtn.phone_number,
      });
      triggerFeedback('Контактний номер успішно змінено!', 'success');
      fetchData();
    } catch (error) {
      triggerFeedback('Помилка при оновленні номера телефону', 'error');
    }
  };

  const updateMachine = async (id: number) => {
    const editData = machineEdits[id];
    if (!editData || !editData.title || editData.price === '') {
      alert('Будь ласка, заповніть назву та ціну');
      return;
    }

    try {
      await api.post('/site/update-machine', {
        id: Number(id),
        title: editData.title,
        price: Number(editData.price),
      });
      triggerFeedback('Параметри апарату на сайті успішно змінено!', 'success');
      fetchData();
    } catch (error) {
      triggerFeedback('Не вдалося зберегти зміни', 'error');
    }
  };

  const triggerFeedback = (msg: string, type: string) => {
    setFeedback(msg);
    setFeedbackType(type);
    setTimeout(() => {
      setFeedback('');
    }, 3000);
  };

  if (!user || user.role !== 1) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Керування сайтом</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Адміністрування публічних цін та контактів на vendwater.com.ua</p>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 dark:bg-accent-cyan/10 text-blue-700 dark:text-accent-cyan px-4 py-2 rounded-xl border border-blue-200 dark:border-accent-cyan/20 shadow-sm font-medium">
          <FaGlobe size={18} />
          <span>Сайт підключено</span>
        </div>
      </div>

      {feedback && (
        <div className={`flex items-center gap-2 p-4 rounded-xl border font-medium transition-all animate-fade-in ${feedbackType === 'success' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20'}`}>
          {feedbackType === 'success' ? <FaCheckCircle size={20} /> : <FaExclamationCircle size={20} />}
          <span>{feedback}</span>
        </div>
      )}

      {/* Contact Configuration Card */}
      <div className="glass-panel p-6 border border-gray-200 dark:border-white/10 flex flex-col gap-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 dark:bg-accent-cyan/20 text-blue-600 dark:text-accent-cyan rounded-lg">
            <FaPhoneAlt size={18} />
          </div>
          Контактна інформація для клієнтів
        </h3>
        <form onSubmit={updatePhone} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex flex-col gap-1.5 flex-1">
            <label className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Актуальний номер телефону техпідтримки</label>
            <input
              type="text"
              className="form-input"
              placeholder="+380XXXXXXXXX або 095-XXX-XX-XX"
              value={contactBtn.phone_number || ''}
              onChange={handleContactChange}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary h-[42px] px-6 whitespace-nowrap">
            <FaSave /> Зберегти номер
          </button>
        </form>
      </div>

      {/* Section Pricing Header */}
      <div className="flex flex-col gap-1 mt-4">
        <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <FaCoins className="text-amber-500" /> Публічна цінова сітка апаратів
        </h2>
        <p className="text-gray-500 dark:text-gray-400">Зміни відображаються миттєво на публічному веб-сайті</p>
      </div>

      {/* Grid of machines editable items */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 text-gray-500 dark:text-gray-400 gap-4">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p>Завантаження цінових параметрів сайту...</p>
        </div>
      ) : machines.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {machines.map((item: any) => {
            const edit = machineEdits[item.id] || { title: '', price: '' };
            return (
              <div key={item.id} className="glass-panel flex flex-col border border-gray-200 dark:border-white/10 hover:shadow-lg transition-shadow duration-300">
                <div className="p-4 border-b border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-black/20 flex justify-between items-center">
                  <div className="inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold font-mono bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                    ID #{item.id}
                  </div>
                </div>

                <div className="p-5 flex flex-col gap-4 flex-1">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Публічна назва апарату</label>
                    <input
                      type="text"
                      className="form-input"
                      value={edit.title}
                      onChange={(e) => handleMachineEditChange(item.id, 'title', e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Ціна на сайті (грн / літр)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      placeholder="Ціна"
                      value={edit.price}
                      onChange={(e) => handleMachineEditChange(item.id, 'price', e.target.value)}
                    />
                  </div>
                </div>

                <div className="p-5 pt-0 mt-auto">
                  <button onClick={() => updateMachine(item.id)} className="btn btn-primary w-full justify-center">
                    <FaSave /> Зберегти зміни
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-panel p-12 text-center text-gray-500 dark:text-gray-400 font-medium">
          Не знайдено жодного публічного автомата води в базі даних.
        </div>
      )}
    </div>
  );
}
