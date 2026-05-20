'use client';

import React, { useEffect, useState } from 'react';
import { useAuth, api } from '../../context/AuthContext';
import { FaPlus, FaSearch, FaEdit, FaPhone } from 'react-icons/fa';
import Modal from '../../components/Modal';

interface Client {
  id: number;
  company_name: string;
  director_surname: string;
  director_name: string;
  director_last_surname: string;
  company_code: string;
  legal_address: string;
  phone_number: string;
}

export default function ClientsPage() {
  const { user } = useAuth() as any;
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [resultMsg, setResultMsg] = useState('');

  // Add Client State
  const [addForm, setAddForm] = useState({
    company_name: '',
    director_surname: '',
    director_name: '',
    director_last_surname: '',
    company_code: '',
    legal_address: '',
    phone_number: '',
  });

  // Edit Client State
  const [editingClientId, setEditingClientId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    company_name: '',
    director_surname: '',
    director_name: '',
    director_last_surname: '',
    company_code: '',
    legal_address: '',
    phone_number: '',
  });

  const fetchData = async () => {
    try {
      const response = await api.get('/client');
      setClients(response.data || []);
    } catch (error) {
      console.error('Failed to load clients:', error);
    }
  };

  useEffect(() => {
    if (user && user.role === 1) {
      fetchData();
    }
  }, [user]);

  const handleAddChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddForm({ ...addForm, [e.target.name]: e.target.value });
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !addForm.company_name ||
      !addForm.director_surname ||
      !addForm.director_name ||
      !addForm.company_code ||
      !addForm.legal_address ||
      !addForm.phone_number
    ) {
      alert('Будь ласка, заповніть усі обов\'язкові поля');
      return;
    }

    try {
      const response = await api.post('/company/new-client', addForm);
      if (response.status === 200 || response.status === 201) {
        setResultMsg('Компанію успішно додано!');
        setAddForm({
          company_name: '',
          director_surname: '',
          director_name: '',
          director_last_surname: '',
          company_code: '',
          legal_address: '',
          phone_number: '',
        });
        fetchData();
        setTimeout(() => {
          setResultMsg('');
          setIsAddModalOpen(false);
        }, 1500);
      }
    } catch (error: any) {
      setResultMsg(error.response?.data?.message || 'Компанія з таким кодом вже існує');
    }
  };

  const startEditing = (item: Client) => {
    setEditingClientId(item.id);
    setEditForm({
      company_name: item.company_name || '',
      director_surname: item.director_surname || '',
      director_name: item.director_name || '',
      director_last_surname: item.director_last_surname || '',
      company_code: item.company_code || '',
      legal_address: item.legal_address || '',
      phone_number: item.phone_number || '',
    });
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await api.post('/company/edit', { ...editForm, id: editingClientId });
      if (response.status === 200) {
        setIsEditModalOpen(false);
        setEditingClientId(null);
        fetchData();
      }
    } catch (error) {
      alert('Не вдалося оновити дані компанії');
    }
  };

  const filteredClients = clients.filter((item) => {
    const q = search.toLowerCase();
    return (
      item.company_code?.toLowerCase().includes(q) ||
      item.company_name?.toLowerCase().includes(q) ||
      item.director_surname?.toLowerCase().includes(q) ||
      item.legal_address?.toLowerCase().includes(q) ||
      item.phone_number?.toLowerCase().includes(q)
    );
  });

  if (!user || user.role !== 1) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Компанії-Клієнти</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Керування зареєстрованими дистриб'юторами та їх реєстраційними реквізитами</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)} 
          className="btn btn-primary"
        >
          <FaPlus />
          Додати компанію
        </button>
      </div>

      {/* Add Client Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Реєстрація нової компанії">
        <form onSubmit={handleAddSubmit}>
          <div className="form-group">
            <label className="form-label">Назва компанії *</label>
            <input type="text" name="company_name" className="form-input" placeholder="ТОВ ВендВотер" value={addForm.company_name} onChange={handleAddChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Прізвище директора *</label>
            <input type="text" name="director_surname" className="form-input" placeholder="Мельник" value={addForm.director_surname} onChange={handleAddChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Ім'я директора *</label>
            <input type="text" name="director_name" className="form-input" placeholder="Дмитро" value={addForm.director_name} onChange={handleAddChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">По батькові директора</label>
            <input type="text" name="director_last_surname" className="form-input" placeholder="Васильович" value={addForm.director_last_surname} onChange={handleAddChange} />
          </div>
          <div className="form-group">
            <label className="form-label">ЄДРПОУ / ІПН *</label>
            <input type="text" name="company_code" className="form-input" placeholder="12345678" value={addForm.company_code} onChange={handleAddChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Юридична адреса *</label>
            <input type="text" name="legal_address" className="form-input" placeholder="м. Львів, вул. Наукова, 12" value={addForm.legal_address} onChange={handleAddChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Номер телефону *</label>
            <input type="text" name="phone_number" className="form-input" placeholder="0981234567" value={addForm.phone_number} onChange={handleAddChange} required />
          </div>
          
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" className="btn btn-secondary" onClick={() => setIsAddModalOpen(false)}>Скасувати</button>
            <button type="submit" className="btn btn-primary">Зберегти компанію</button>
          </div>
          {resultMsg && (
            <div className={`mt-3 font-semibold ${resultMsg.includes('успішно') ? 'text-emerald-500' : 'text-rose-500'}`}>
              {resultMsg}
            </div>
          )}
        </form>
      </Modal>

      {/* Edit Client Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Редагування компанії">
        <form onSubmit={handleEditSubmit}>
          <div className="form-group">
            <label className="form-label">ЄДРПОУ / ІПН</label>
            <input type="text" name="company_code" className="form-input" value={editForm.company_code} onChange={handleEditChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Назва компанії</label>
            <input type="text" name="company_name" className="form-input" value={editForm.company_name} onChange={handleEditChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Прізвище директора</label>
            <input type="text" name="director_surname" className="form-input" value={editForm.director_surname} onChange={handleEditChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Ім'я директора</label>
            <input type="text" name="director_name" className="form-input" value={editForm.director_name} onChange={handleEditChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">По батькові директора</label>
            <input type="text" name="director_last_surname" className="form-input" value={editForm.director_last_surname} onChange={handleEditChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Юридична адреса</label>
            <input type="text" name="legal_address" className="form-input" value={editForm.legal_address} onChange={handleEditChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Номер телефону</label>
            <input type="text" name="phone_number" className="form-input" value={editForm.phone_number} onChange={handleEditChange} required />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" className="btn btn-secondary" onClick={() => setIsEditModalOpen(false)}>Скасувати</button>
            <button type="submit" className="btn btn-primary">Зберегти</button>
          </div>
        </form>
      </Modal>

      {/* Filter and Search */}
      <div className="glass-panel flex items-center gap-3 w-full p-4">
        <FaSearch className="text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Пошук за назвою, ЄДРПОУ, директором, адресою або телефоном..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent border-none outline-none w-full text-gray-900 dark:text-gray-100 placeholder-gray-500 font-sans"
        />
      </div>

      {/* Grid of Client Items */}
      <div className="glass-panel overflow-hidden">
        <div className="table-container !mt-0 !border-none !rounded-none">
          <table className="w-full">
            <thead>
              <tr>
                <th>ЄДРПОУ / ІПН</th>
                <th>Назва компанії</th>
                <th>Директор</th>
                <th>Юридична адреса</th>
                <th>Контактний телефон</th>
                <th className="text-right">Дії</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.length > 0 ? (
                filteredClients.map((item) => (
                  <tr key={item.id}>
                    <td className="font-mono text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-[#090b11] px-2 py-1 rounded border border-gray-200 dark:border-white/10 w-fit inline-block my-2 mx-5">{item.company_code}</td>
                    <td>
                      <span className="font-bold text-gray-900 dark:text-white">{item.company_name}</span>
                    </td>
                    <td>
                      {item.director_surname} {item.director_name} {item.director_last_surname}
                    </td>
                    <td>{item.legal_address}</td>
                    <td>
                      {item.phone_number ? (
                        <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-white/5 px-2 py-1 rounded-md border border-gray-200 dark:border-white/10 w-fit">
                          <FaPhone className="text-blue-500 dark:text-accent-cyan" size={12} /> {item.phone_number}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">Немає</span>
                      )}
                    </td>
                    <td className="text-right">
                      <button onClick={() => startEditing(item)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 dark:text-accent-cyan dark:hover:bg-accent-cyan/10 transition-colors" title="Редагувати">
                        <FaEdit size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center text-gray-500 dark:text-gray-400 py-10">
                    Компаній не знайдено
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

