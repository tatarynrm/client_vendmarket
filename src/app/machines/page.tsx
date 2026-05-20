'use client';

import React, { useEffect, useState } from 'react';
import { useAuth, api } from '../../context/AuthContext';
import {
  FaPlus, FaSearch, FaCogs, FaEdit, FaTrashAlt, FaMobileAlt,
  FaUnlockAlt, FaLock, FaKey, FaMapMarkerAlt, FaHashtag, FaExchangeAlt,
  FaSignal, FaCoins, FaInfoCircle, FaHourglassHalf, FaPhone,
  FaRedo
} from 'react-icons/fa';
import moment from 'moment';
// @ts-ignore
import 'moment/locale/uk';
import Modal from '../../components/Modal';

export default function AdminMachinesPage() {
  const { user } = useAuth() as any;
  const [machines, setMachines] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [resultMsg, setResultMsg] = useState('');
  const [actionStatusMsg, setActionStatusMsg] = useState('');

  // Add Machine Form State
  const [addForm, setAddForm] = useState({
    machine_id: '',
    address: '',
    company_id: '',
    machine_phone: '',
    terminal_sim: '',
    machine_pin: '',
  });

  // Modal active states
  const [activeEditMachine, setActiveEditMachine] = useState<any>(null);
  const [activeServiceMachine, setActiveServiceMachine] = useState<any>(null);

  // Form states for inline editing/servicing
  const [editForms, setEditForms] = useState<any>({}); // machine_id -> formData
  const [serviceInputs, setServiceInputs] = useState<any>({}); // machine_id -> serviceData

  const fetchData = async () => {
    try {
      const [machinesRes, companiesRes] = await Promise.all([
        api.get('/machine/all'),
        api.get('/client'),
      ]);

      // Keep only valid machines with non-null IDs (similar to legacy filter val.machine_id !== null)
      const validMachines = (machinesRes.data || []).filter((val: any) => val.machine_id !== null);
      setMachines(validMachines);
      setCompanies(companiesRes.data || []);

      // Initialize edit forms
      const forms: any = {};
      const inputs: any = {};
      validMachines.forEach((m: any) => {
        forms[m.machine_id] = {
          machine_id: m.machine_id,
          address: m.address || '',
          machine_phone: m.machine_phone || '',
          terminal_sim: m.terminal_sim || '',
          machine_pin: m.machine_pin || '',
          company_id: m.company_id || '',
        };
        inputs[m.machine_id] = {
          liters: 1,
          priceForLitter: '',
          newPin: '',
          newNumber: '',
          newToken: '',
          newAnthillAddress: '',
          serviceNumber: '',
        };
      });
      setEditForms(forms);
      setServiceInputs(inputs);
    } catch (error) {
      console.error('Failed to load admin machines data:', error);
    }
  };

  useEffect(() => {
    if (user && user.role === 1) {
      fetchData();
    }
  }, [user]);

  const handleAddChange = (e: any) => {
    setAddForm({ ...addForm, [e.target.name]: e.target.value });
  };

  const handleAddSubmit = async (e: any) => {
    e.preventDefault();
    if (!addForm.machine_id || !addForm.address || !addForm.machine_phone) {
      alert('Будь ласка, заповніть обов\'язкові поля: Код апарату, Адреса, Сім.номер');
      return;
    }

    try {
      const response = await api.post('/machine/new-machine', addForm);
      if (response.data && response.data.message === 'User already exist') {
        setResultMsg('Апарат з таким кодом вже існує');
      } else {
        setResultMsg('Апарат успішно створено!');
        setAddForm({
          machine_id: '',
          address: '',
          company_id: '',
          machine_phone: '',
          terminal_sim: '',
          machine_pin: '',
        });
        fetchData();
        setTimeout(() => {
          setResultMsg('');
          setShowAddForm(false);
        }, 2000);
      }
    } catch (error: any) {
      setResultMsg(error.response?.data?.message || 'Помилка при створенні апарату');
    }
  };

  const handleEditChange = (machineId: string, field: string, value: any) => {
    setEditForms({
      ...editForms,
      [machineId]: {
        ...editForms[machineId],
        [field]: value
      }
    });
  };

  const handleServiceChange = (machineId: string, field: string, value: any) => {
    setServiceInputs({
      ...serviceInputs,
      [machineId]: {
        ...serviceInputs[machineId],
        [field]: value
      }
    });
  };

  const saveEdit = async (machineId: string) => {
    try {
      const formData = editForms[machineId];
      const payload = {
        machine_id: formData.machine_id,
        address: formData.address,
        machine_phone: formData.machine_phone,
        terminal_sim: formData.terminal_sim === '' ? null : formData.terminal_sim,
        machine_pin: formData.machine_pin === '' ? null : formData.machine_pin,
        company_id: formData.company_id === '' ? null : formData.company_id,
      };

      await api.post('/machine/edit', payload);
      triggerActionFeedback('Апарат успішно оновлено!');
      setActiveEditMachine(null);
      fetchData();
    } catch (error) {
      alert('Не вдалося оновити апарат');
    }
  };

  const deleteMachine = async (machineId: string) => {
    if (!window.confirm(`Видалити апарат № ${machineId}?`)) return;
    try {
      await api.post('/machine/delete', { id: machineId });
      triggerActionFeedback('Апарат видалено.');
      setActiveEditMachine(null);
      fetchData();
    } catch (error) {
      alert('Не вдалося видалити апарат');
    }
  };

  const toggleBlock = async (machine: any) => {
    const action = machine.month_balance >= 100 ? 'Заблокувати' : 'Розблокувати';
    if (!window.confirm(`${action} апарат № ${machine.machine_id}?`)) return;
    try {
      await api.post('/machine/block-machine', { machine_id: machine.machine_id });
      triggerActionFeedback(`Апарат № ${machine.machine_id} успішно ${machine.month_balance >= 100 ? 'заблоковано' : 'розблоковано'}!`);
      fetchData();
    } catch (error) {
      alert('Помилка при зміні статусу блокування');
    }
  };

  const triggerActionFeedback = (msg: string) => {
    setActionStatusMsg(msg);
    setTimeout(() => {
      setActionStatusMsg('');
    }, 4000);
  };

  // SERVICE INTERACTIVE COMMANDS
  const runCommand = async (url: string, payload: any, successText: string) => {
    try {
      const response = await api.post(url, payload);
      if (response.data) {
        triggerActionFeedback(`${successText} (${moment().format('LTS')})`);
      }
    } catch (error: any) {
      alert(`Не вдалося надіслати команду: ${error.response?.data?.message || error.message}`);
    }
  };

  const restartModule = (machine: any) => {
    if (!window.confirm('Перезавантажити модуль GSM?')) return;
    runCommand('/msg/module-restart', {
      data: { smsInfo: machine, userData: user, }
    }, 'Модуль GSM успішно перезавантажено!');
  };

  const collectCash = (machine: any) => {
    if (!window.confirm('Виконати Collect Cash?')) return;
    runCommand('/msg/collect-cash', {
      data: { smsInfo: machine, userData: user, }
    }, 'Запит Collect Cash успішно надіслано!');
  };

  const getInfo = (machine: any) => {
    if (!window.confirm('Надіслати запит Get Info?')) return;
    runCommand('/msg/get-info', {
      data: { smsInfo: machine, userData: user, }
    }, 'Запит Get Info успішно надіслано!');
  };

  const changePin = (machine: any) => {
    const pin = serviceInputs[machine.machine_id]?.newPin;
    if (!pin) return alert('Будь ласка, вкажіть новий PIN');
    if (!window.confirm(`Змінити пін код на ${pin}?`)) return;
    runCommand('/msg/change-pin', {
      data: { smsInfo: machine, pin: Number(pin), userData: user, }
    }, `Команду зміни PIN на ${pin} надіслано!`);
    fetchData();
  };

  const changeNumber = (machine: any) => {
    const num = serviceInputs[machine.machine_id]?.newNumber;
    if (!num) return alert('Будь ласка, вкажіть новий номер телефону');
    if (!window.confirm(`Змінити номер телефону апарату на ${num}?`)) return;
    runCommand('/msg/change-number', {
      data: { smsInfo: machine, newNumber: num, userData: user, }
    }, 'Запит зміни номера телефону надіслано!');
    fetchData();
  };

  const changeToken = (machine: any) => {
    const tok = serviceInputs[machine.machine_id]?.newToken;
    if (!tok) return alert('Будь ласка, вкажіть новий токен');
    if (!window.confirm(`Встановити новий токен ${tok}?`)) return;
    runCommand('/msg/change-token', {
      data: { smsInfo: machine, newToken: tok, userData: user, }
    }, 'Запит зміни токена надіслано!');
    fetchData();
  };

  const changeAddress = (machine: any) => {
    const adr = serviceInputs[machine.machine_id]?.newAnthillAddress;
    if (!adr) return alert('Будь ласка, вкажіть нову адресу Anthill (ADR)');
    if (!window.confirm(`Встановити нову Anthill адресу ${adr}?`)) return;
    runCommand('/msg/change-address', {
      data: { smsInfo: machine, newAnthillAddress: Number(adr), userData: user, }
    }, 'Запит зміни Anthill адреси надіслано!');
    fetchData();
  };

  const changeServiceNumber = (machine: any) => {
    const srv = serviceInputs[machine.machine_id]?.serviceNumber;
    if (!srv) return alert('Будь ласка, вкажіть новий сервісний номер');
    if (!window.confirm(`Змінити сервісний номер на ${srv}?`)) return;
    runCommand('/msg/change-service-number', {
      data: { smsInfo: machine, serviceNumber: srv, userData: user, }
    }, 'Запит зміни сервісного номера надіслано!');
    fetchData();
  };

  const setPriceForLiter = (machine: any) => {
    const price = serviceInputs[machine.machine_id]?.priceForLitter;
    if (!price) return alert('Вкажіть нову ціну (наприклад: 150 = 1.50 грн)');
    if (!window.confirm(`Встановити нову ціну за літр: ${price}?`)) return;
    runCommand('/msg/set-price', {
      data: { smsInfo: machine, priceForLitter: Number(price), userData: user, }
    }, 'Команду встановлення ціни надіслано!');
  };

  const dispenseWater = (machine: any) => {
    const liters = serviceInputs[machine.machine_id]?.liters;
    if (liters < 1 || liters > 70) return alert('Кількість літрів має бути в межах від 1 до 70');
    if (!window.confirm(`Видати ${liters} літрів води на апараті № ${machine.machine_id}?`)) return;
    runCommand('/msg', {
      data: { smsInfo: machine, liters: Number(liters), userData: user, }
    }, `Команду на видачу ${liters} л води успішно надіслано!`);
  };

  const filteredMachines = machines
    .filter((item: any) => {
      const q = search.toLowerCase();
      return (
        search === '' ||
        item.machine_id?.toString().includes(q) ||
        item.company_name?.toLowerCase().includes(q) ||
        item.machine_phone?.toString().includes(q) ||
        item.address?.toLowerCase().includes(q)
      );
    })
    .sort((a: any, b: any) => a.id - b.id);

  if (!user || user.role !== 1) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Керування апаратами</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Адміністрування, моніторинг та сервісне налаштування автоматів води</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className={`btn ${showAddForm ? 'btn-danger' : 'btn-primary'}`}
        >
          <FaPlus />
          {showAddForm ? 'Скасувати' : 'Додати апарат'}
        </button>
      </div>

      {actionStatusMsg && (
        <div className="fixed bottom-6 right-6 flex items-center gap-3 p-4 rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 shadow-xl z-[100] animate-slide-up">
          <FaInfoCircle className="text-2xl" />
          <span>{actionStatusMsg}</span>
        </div>
      )}

      {/* Add Machine Modal */}
      <Modal isOpen={showAddForm} onClose={() => setShowAddForm(false)} title="Підключення нового автомата води" maxWidth="max-w-3xl">
        <form onSubmit={handleAddSubmit} className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Код апарату (ID) *</label>
              <input type="number" name="machine_id" className="form-input" placeholder="Наприклад: 104" value={addForm.machine_id} onChange={handleAddChange} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Адреса встановлення *</label>
              <input type="text" name="address" className="form-input" placeholder="вул. Шевченка, 12, Київ" value={addForm.address} onChange={handleAddChange} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Сім.номер терміналу (GSM) *</label>
              <input type="text" name="machine_phone" className="form-input" placeholder="38098XXXXXXX" value={addForm.machine_phone} onChange={handleAddChange} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Додатковий сервісний номер</label>
              <input type="text" name="terminal_sim" className="form-input" placeholder="Дод. номер SIM" value={addForm.terminal_sim} onChange={handleAddChange} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">ПІН код модуля</label>
              <input type="text" name="machine_pin" className="form-input" placeholder="1234" value={addForm.machine_pin} onChange={handleAddChange} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Компанія-власник</label>
              <select name="company_id" className="form-input" value={addForm.company_id} onChange={handleAddChange}>
                <option value="">Оберіть компанію</option>
                {companies.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.company_name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Скасувати</button>
            <button type="submit" className="btn btn-primary">Зберегти апарат</button>
          </div>
          {resultMsg && (
            <div className={`mt-2 font-medium ${resultMsg.includes('успішно') ? 'text-emerald-500' : 'text-rose-500'}`}>
              {resultMsg}
            </div>
          )}
        </form>
      </Modal>

      {/* Filter and Search */}
      <div className="glass-panel flex items-center gap-3 w-full p-4">
        <FaSearch className="text-gray-400" />
        <input
          type="text"
          placeholder="Пошук за ID апарату, назвою компанії, адресою або номером SIM..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent border-none outline-none w-full text-gray-900 dark:text-gray-100 placeholder-gray-500 font-sans"
        />
      </div>

      {/* Machines Listing Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredMachines.length > 0 ? (
          filteredMachines.map((item: any) => {
            const isBlocked = item.month_balance < 100;

            return (
              <div
                key={item.machine_id}
                className={`glass-panel flex flex-col relative overflow-hidden transition-all duration-300 ${isBlocked ? "opacity-90 border-rose-200 dark:border-rose-500/30" : "border-gray-200 dark:border-white/10"}`}
              >
                <div className="flex flex-col p-5 gap-4">
                  <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-white/10">
                    <button
                      onClick={() => toggleBlock(item)}
                      className={`btn btn-sm ${isBlocked ? "bg-emerald-500 hover:bg-emerald-600 text-white" : "bg-rose-500 hover:bg-rose-600 text-white"} flex items-center gap-2`}
                    >
                      {isBlocked ? <FaUnlockAlt /> : <FaLock />}
                      <span>{isBlocked ? 'Розблок.' : 'Блокувати'}</span>
                    </button>
                    <div className="flex items-center gap-2 font-medium">
                      <span className={`w-3 h-3 rounded-full ${isBlocked ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]" : "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"}`}></span>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{isBlocked ? 'Заблокований' : 'Активний'}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-2">№ Апарату</div>
                    <div className="text-xl font-bold text-gray-900 dark:text-white">#{item.machine_id}</div>
                  </div>

                  <div className="flex flex-col gap-1 col-span-full">
                    <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-2">
                      <FaMapMarkerAlt /> Адреса
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-300 font-medium truncate" title={item.address}>
                      {item.address || 'Адресу не встановлено'}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-2">
                      <FaMobileAlt /> Моб. телефон
                    </div>
                    <div className="text-sm font-mono bg-gray-100 dark:bg-white/5 px-2 py-1 rounded-md w-fit text-gray-800 dark:text-gray-200">{item.machine_phone || 'Відсутній'}</div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-2">Компанія</div>
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-bold uppercase w-fit ${item.company_name ? "bg-blue-100 text-blue-700 dark:bg-accent-cyan/10 dark:text-accent-cyan border border-blue-200 dark:border-accent-cyan/20" : "bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-400 border border-gray-200 dark:border-white/10"}`}>
                      {item.company_name || 'Не підключено'}
                    </span>
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-gray-100 dark:border-white/10">
                    <button
                      onClick={() => setActiveEditMachine(item)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg font-medium text-sm border transition-colors bg-white dark:bg-black/20 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5"
                    >
                      <FaEdit />
                      <span>Редагувати</span>
                    </button>
                    <button
                      onClick={() => setActiveServiceMachine(item)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg font-medium text-sm border transition-colors bg-white dark:bg-black/20 text-blue-600 dark:text-accent-cyan border-blue-200 dark:border-accent-cyan/20 hover:bg-blue-50 dark:hover:bg-accent-cyan/10"
                    >
                      <FaCogs />
                      <span>Сервіс</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="glass-panel p-12 text-center text-gray-500 dark:text-gray-400 font-medium col-span-full">
            Не знайдено жодного підключеного автомата води.
          </div>
        )}
      </div>

      {/* EDIT MACHINE MODAL (GLOBAL) */}
      <Modal isOpen={!!activeEditMachine} onClose={() => setActiveEditMachine(null)} title={`Редагувати параметри #${activeEditMachine?.machine_id}`} maxWidth="max-w-3xl">
        {activeEditMachine && editForms[activeEditMachine.machine_id] && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Код машини (ID)</label>
              <input type="number" className="form-input" value={editForms[activeEditMachine.machine_id].machine_id || ''} disabled />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Адреса встановлення</label>
              <input type="text" className="form-input" value={editForms[activeEditMachine.machine_id].address || ''} onChange={(e) => handleEditChange(activeEditMachine.machine_id, 'address', e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Номер телефону модуля</label>
              <input type="text" className="form-input" value={editForms[activeEditMachine.machine_id].machine_phone || ''} onChange={(e) => handleEditChange(activeEditMachine.machine_id, 'machine_phone', e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">ПІН код</label>
              <input type="text" className="form-input" value={editForms[activeEditMachine.machine_id].machine_pin || ''} onChange={(e) => handleEditChange(activeEditMachine.machine_id, 'machine_pin', e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Сервісний номер</label>
              <input type="text" className="form-input" value={editForms[activeEditMachine.machine_id].terminal_sim || ''} onChange={(e) => handleEditChange(activeEditMachine.machine_id, 'terminal_sim', e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Прив'язка до компанії</label>
              <select className="form-input" value={editForms[activeEditMachine.machine_id].company_id || ''} onChange={(e) => handleEditChange(activeEditMachine.machine_id, 'company_id', e.target.value)}>
                <option value="">Немає</option>
                {companies.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.company_name}</option>
                ))}
              </select>
            </div>
            <div className="col-span-full flex justify-end gap-3 mt-4">
              <button onClick={() => deleteMachine(activeEditMachine.machine_id)} className="btn btn-danger mr-auto">
                <FaTrashAlt /> Видалити
              </button>
              <button onClick={() => setActiveEditMachine(null)} className="btn btn-secondary">
                Скасувати
              </button>
              <button onClick={() => saveEdit(activeEditMachine.machine_id)} className="btn btn-primary">
                Зберегти зміни
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* SERVICE MACHINE MODAL (GLOBAL) */}
      <Modal isOpen={!!activeServiceMachine} onClose={() => setActiveServiceMachine(null)} title={`Сервісні налаштування #${activeServiceMachine?.machine_id}`} maxWidth="max-w-4xl">
        {activeServiceMachine && serviceInputs[activeServiceMachine.machine_id] && (
          <div className="flex flex-col gap-6 overflow-x-hidden">
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={() => restartModule(activeServiceMachine)} className="btn btn-secondary flex-1 flex items-center justify-center gap-2">
                <FaRedo /> Перезавантажити GSM
              </button>
              <button onClick={() => getInfo(activeServiceMachine)} className="btn btn-secondary flex-1 flex items-center justify-center gap-2">
                <FaInfoCircle /> Надіслати Get Info
              </button>
              <button onClick={() => collectCash(activeServiceMachine)} className="btn btn-secondary flex-1 flex items-center justify-center gap-2">
                <FaCoins /> Виконати Collect Cash
              </button>
            </div>

            <div className="border-t border-gray-200 dark:border-white/10 pt-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4">Налаштування параметрів</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Dispense Water */}
                <div className="flex flex-col gap-2 p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10">
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Видати воду (літри, макс 70)</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      className="form-input flex-1"
                      min="1"
                      max="70"
                      value={serviceInputs[activeServiceMachine.machine_id].liters || 1}
                      onChange={(e) => handleServiceChange(activeServiceMachine.machine_id, 'liters', e.target.value)}
                    />
                    <button onClick={() => dispenseWater(activeServiceMachine)} className="btn btn-primary">
                      Видати
                    </button>
                  </div>
                </div>

                {/* Set Price */}
                <div className="flex flex-col gap-2 p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10">
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Встановити ціну (150 = 1.50 грн)</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      className="form-input flex-1"
                      placeholder="Ціна"
                      value={serviceInputs[activeServiceMachine.machine_id].priceForLitter || ''}
                      onChange={(e) => handleServiceChange(activeServiceMachine.machine_id, 'priceForLitter', e.target.value)}
                    />
                    <button onClick={() => setPriceForLiter(activeServiceMachine)} className="btn btn-primary">
                      Встановити
                    </button>
                  </div>
                </div>

                {/* PIN Command */}
                <div className="flex flex-col gap-2 p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10">
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Змінити пін код модуля</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      className="form-input flex-1"
                      placeholder="Новий PIN"
                      value={serviceInputs[activeServiceMachine.machine_id].newPin || ''}
                      onChange={(e) => handleServiceChange(activeServiceMachine.machine_id, 'newPin', e.target.value)}
                    />
                    <button onClick={() => changePin(activeServiceMachine)} className="btn btn-primary">
                      Змінити
                    </button>
                  </div>
                </div>

                {/* Phone Command */}
                <div className="flex flex-col gap-2 p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10">
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Змінити номер модуля GSM</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="form-input flex-1"
                      placeholder="380..."
                      value={serviceInputs[activeServiceMachine.machine_id].newNumber || ''}
                      onChange={(e) => handleServiceChange(activeServiceMachine.machine_id, 'newNumber', e.target.value)}
                    />
                    <button onClick={() => changeNumber(activeServiceMachine)} className="btn btn-primary">
                      Встановити
                    </button>
                  </div>
                </div>

                {/* Token Command */}
                <div className="flex flex-col gap-2 p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10">
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Змінити токен модуля</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="form-input flex-1"
                      placeholder="Новий токен"
                      value={serviceInputs[activeServiceMachine.machine_id].newToken || ''}
                      onChange={(e) => handleServiceChange(activeServiceMachine.machine_id, 'newToken', e.target.value)}
                    />
                    <button onClick={() => changeToken(activeServiceMachine)} className="btn btn-primary">
                      Встановити
                    </button>
                  </div>
                </div>

                {/* ADR Address Command */}
                <div className="flex flex-col gap-2 p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10">
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Змінити Anthill ADR адресу</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      className="form-input flex-1"
                      placeholder="Новий ADR"
                      value={serviceInputs[activeServiceMachine.machine_id].newAnthillAddress || ''}
                      onChange={(e) => handleServiceChange(activeServiceMachine.machine_id, 'newAnthillAddress', e.target.value)}
                    />
                    <button onClick={() => changeAddress(activeServiceMachine)} className="btn btn-primary">
                      Встановити
                    </button>
                  </div>
                </div>

                {/* Service Number Command */}
                <div className="flex flex-col gap-2 p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/10 md:col-span-2">
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Змінити сервісний номер модуля</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="form-input flex-1"
                      placeholder="Новий серв. номер"
                      value={serviceInputs[activeServiceMachine.machine_id].serviceNumber || ''}
                      onChange={(e) => handleServiceChange(activeServiceMachine.machine_id, 'serviceNumber', e.target.value)}
                    />
                    <button onClick={() => changeServiceNumber(activeServiceMachine)} className="btn btn-primary">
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
    </div>
  );
}


