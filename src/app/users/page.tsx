'use client';

import React, { useEffect, useState } from 'react';
import { useAuth, api } from '../../context/AuthContext';
import { FaUserPlus, FaSearch, FaEdit, FaTrashAlt } from 'react-icons/fa';
import Modal from '../../components/Modal';

interface User {
  id: number;
  name: string;
  surname: string;
  last_surname: string;
  email: string;
  password?: string;
  tel: string;
  company_id?: number;
  company_name?: string;
  role?: number;
}

interface Company {
  id: number;
  company_name: string;
}

export default function UsersPage() {
  const { user } = useAuth() as any;
  const [users, setUsers] = useState<User[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [search, setSearch] = useState('');
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [resultMsg, setResultMsg] = useState('');
  
  // Add User Form State
  const [addForm, setAddForm] = useState({
    name: '',
    surname: '',
    last_surname: '',
    email: '',
    password: '',
    tel: '',
    company_id: '',
  });

  // Edit User Mode State
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    surname: '',
    last_surname: '',
    email: '',
    password: '',
    tel: '',
  });

  const fetchData = async () => {
    try {
      const [usersRes, companiesRes] = await Promise.all([
        api.get('/user'),
        api.get('/client'),
      ]);
      setUsers(usersRes.data || []);
      setCompanies(companiesRes.data || []);
    } catch (error) {
      console.error('Failed to load users data:', error);
    }
  };

  useEffect(() => {
    if (user && user.role === 1) {
      fetchData();
    }
  }, [user]);

  const handleAddChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setAddForm({ ...addForm, [e.target.name]: e.target.value });
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.name || !addForm.surname || !addForm.email || !addForm.password || !addForm.tel || !addForm.company_id) {
      alert('Будь ласка, заповніть усі обов\'язкові поля');
      return;
    }

    try {
      const response = await api.post('/user/new-user', addForm);
      if (response.status === 200 || response.status === 201) {
        setResultMsg('Користувача успішно створено!');
        setAddForm({
          name: '',
          surname: '',
          last_surname: '',
          email: '',
          password: '',
          tel: '',
          company_id: '',
        });
        fetchData();
        setTimeout(() => {
          setResultMsg('');
          setIsAddModalOpen(false);
        }, 1500);
      }
    } catch (error: any) {
      setResultMsg(error.response?.data?.message || 'Користувач з таким e-mail вже існує');
    }
  };

  const startEditing = (item: User) => {
    setEditingUserId(item.id);
    setEditForm({
      name: item.name || '',
      surname: item.surname || '',
      last_surname: item.last_surname || '',
      email: item.email || '',
      password: item.password || '',
      tel: item.tel || '',
    });
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await api.post('/user/update', { ...editForm, id: editingUserId });
      if (response.status === 200) {
        setIsEditModalOpen(false);
        setEditingUserId(null);
        fetchData();
      }
    } catch (error) {
      alert('Не вдалося оновити користувача');
    }
  };

  const handleDelete = async (userId: number, userSurname: string) => {
    if (!window.confirm(`Ви дійсно хочете видалити користувача ${userSurname}?`)) return;
    try {
      const response = await api.post('/user/delete', { id: userId });
      if (response.status === 200) {
        fetchData();
      }
    } catch (error) {
      alert('Не вдалося видалити користувача');
    }
  };

  const filteredUsers = users
    .filter((item) => item.email !== null)
    .filter((item) => {
      const q = search.toLowerCase();
      return (
        item.name?.toLowerCase().includes(q) ||
        item.surname?.toLowerCase().includes(q) ||
        item.email?.toLowerCase().includes(q) ||
        item.tel?.toLowerCase().includes(q) ||
        item.company_name?.toLowerCase().includes(q)
      );
    });

  if (!user || user.role !== 1) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Користувачі системи</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Керування обліковими записами клієнтів та операторів</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)} 
          className="btn btn-primary"
        >
          <FaUserPlus />
          Додати користувача
        </button>
      </div>

      {/* Add User Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Реєстрація нового користувача">
        <form onSubmit={handleAddSubmit}>
          <div className="form-group">
            <label className="form-label">Прізвище *</label>
            <input type="text" name="surname" className="form-input" placeholder="Ковальчук" value={addForm.surname} onChange={handleAddChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Ім'я *</label>
            <input type="text" name="name" className="form-input" placeholder="Олександр" value={addForm.name} onChange={handleAddChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">По батькові</label>
            <input type="text" name="last_surname" className="form-input" placeholder="Петрович" value={addForm.last_surname} onChange={handleAddChange} />
          </div>
          <div className="form-group">
            <label className="form-label">E-mail (Логін) *</label>
            <input type="email" name="email" className="form-input" placeholder="alex@gmail.com" value={addForm.email} onChange={handleAddChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Пароль *</label>
            <input type="text" name="password" className="form-input" placeholder="Вкажіть пароль" value={addForm.password} onChange={handleAddChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Телефон *</label>
            <input type="text" name="tel" className="form-input" placeholder="0971234567" value={addForm.tel} onChange={handleAddChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Компанія-клієнт *</label>
            <select name="company_id" className="form-input" value={addForm.company_id} onChange={handleAddChange} required>
              <option value="">Оберіть компанію</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.company_name}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" className="btn btn-secondary" onClick={() => setIsAddModalOpen(false)}>Скасувати</button>
            <button type="submit" className="btn btn-primary">Створити акаунт</button>
          </div>
          {resultMsg && (
            <div className={`mt-3 font-semibold ${resultMsg.includes('успішно') ? 'text-emerald-500' : 'text-rose-500'}`}>
              {resultMsg}
            </div>
          )}
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Редагування користувача">
        <form onSubmit={handleEditSubmit}>
          <div className="form-group">
            <label className="form-label">Прізвище</label>
            <input type="text" name="surname" className="form-input" value={editForm.surname} onChange={handleEditChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Ім'я</label>
            <input type="text" name="name" className="form-input" value={editForm.name} onChange={handleEditChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">По батькові</label>
            <input type="text" name="last_surname" className="form-input" value={editForm.last_surname} onChange={handleEditChange} />
          </div>
          <div className="form-group">
            <label className="form-label">E-mail</label>
            <input type="email" name="email" className="form-input" value={editForm.email} onChange={handleEditChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Пароль</label>
            <input type="text" name="password" className="form-input" value={editForm.password} onChange={handleEditChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Телефон</label>
            <input type="text" name="tel" className="form-input" value={editForm.tel} onChange={handleEditChange} required />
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
          placeholder="Пошук за іменем, логіном, компанією або телефоном..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent border-none outline-none w-full text-gray-900 dark:text-gray-100 placeholder-gray-500 font-sans"
        />
      </div>

      {/* Grid of User Items */}
      <div className="glass-panel overflow-hidden">
        <div className="table-container !mt-0 !border-none !rounded-none">
          <table className="w-full">
            <thead>
              <tr>
                <th>ПІБ користувача</th>
                <th>E-mail (Логін)</th>
                <th>Пароль</th>
                <th>Телефон</th>
                <th>Компанія</th>
                <th className="text-right">Дії</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="font-bold text-gray-900 dark:text-white">
                        {item.surname} {item.name} {item.last_surname}
                      </span>
                    </td>
                    <td>{item.email}</td>
                    <td>
                      <span className="font-mono text-xs bg-gray-100 dark:bg-[#090b11] px-2 py-1 rounded text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-white/10">
                        {item.password}
                      </span>
                    </td>
                    <td>{item.tel}</td>
                    <td>
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-bold uppercase ${item.company_name ? 'bg-blue-100 text-blue-700 dark:bg-accent-cyan/10 dark:text-accent-cyan border border-blue-200 dark:border-accent-cyan/20' : 'bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-400 border border-gray-200 dark:border-white/10'}`}>
                        {item.company_name || 'Не підключено'}
                      </span>
                    </td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <button onClick={() => startEditing(item)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 dark:text-accent-cyan dark:hover:bg-accent-cyan/10 transition-colors" title="Редагувати">
                          <FaEdit size={16} />
                        </button>
                        <button onClick={() => handleDelete(item.id, item.surname)} className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors" title="Видалити">
                          <FaTrashAlt size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center text-gray-500 dark:text-gray-400 py-10">
                    Користувачів не знайдено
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



