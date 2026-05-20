'use client';

import React, { useState, useRef, useEffect } from 'react';
import { FaCalendarAlt, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

interface CustomDateInputProps {
  value: string;
  onChange: (e: any) => void;
  placeholder?: string;
  name?: string;
  required?: boolean;
}

const MONTHS = [
  'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
  'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'
];

const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

export default function CustomDateInput({ value, onChange, placeholder, name, required }: CustomDateInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse current value or use today's date for the calendar view
  const initialDate = value ? new Date(value) : new Date();
  const [viewDate, setViewDate] = useState(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));

  // Format the display value as DD.MM.YYYY
  const displayValue = value ? (() => {
    const d = new Date(value);
    if (isNaN(d.getTime())) return '';
    return `${d.getDate().toString().padStart(2, '0')}.${(d.getMonth() + 1).toString().padStart(2, '0')}.${d.getFullYear()}`;
  })() : '';

  // Handle outside click to close popover
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Calendar logic
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => {
    let day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1; // Convert Sunday(0) to 6, Monday(1) to 0
  };

  const currentYear = viewDate.getFullYear();
  const currentMonth = viewDate.getMonth();
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const prevMonth = () => {
    setViewDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const nextMonth = () => {
    setViewDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleSelectDate = (day: number) => {
    const selectedDate = new Date(currentYear, currentMonth, day);
    // Format to YYYY-MM-DD with local timezone offset correction
    const offset = selectedDate.getTimezoneOffset();
    const formatted = new Date(selectedDate.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
    
    onChange({
      target: {
        name,
        value: formatted
      }
    });
    setIsOpen(false);
  };

  const isSelected = (day: number) => {
    if (!value) return false;
    const d = new Date(value);
    return d.getDate() === day && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  };

  const isToday = (day: number) => {
    const today = new Date();
    return today.getDate() === day && today.getMonth() === currentMonth && today.getFullYear() === currentYear;
  };

  // Generate blank days for offset
  const blanks = Array.from({ length: firstDay }, (_, i) => i);
  // Generate actual days
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className={`relative w-full ${isOpen ? 'z-[100]' : 'z-10'}`} ref={containerRef}>
      {/* Hidden native input for form submissions and required validation */}
      <input 
        type="text" 
        className="hidden" 
        name={name} 
        value={value || ''} 
        readOnly 
        required={required} 
      />

      {/* Custom Input Display */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`form-input w-full pr-10 cursor-pointer flex items-center transition-all ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/20' : ''}`}
      >
        <span className={displayValue ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-400 dark:text-gray-500'}>
          {displayValue || placeholder || 'Оберіть дату'}
        </span>
        <FaCalendarAlt className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${isOpen ? 'text-blue-500' : 'text-gray-400'}`} />
      </div>

      {/* Calendar Popover */}
      {isOpen && (
        <div className="absolute z-50 mt-2 top-full left-0 w-[300px] p-4 bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl animate-fade-in backdrop-blur-xl">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <button 
              type="button"
              onClick={prevMonth}
              className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full text-gray-500 dark:text-gray-400 transition-colors"
            >
              <FaChevronLeft size={14} />
            </button>
            <div className="font-bold text-gray-900 dark:text-white">
              {MONTHS[currentMonth]} <span className="text-blue-600 dark:text-accent-cyan">{currentYear}</span>
            </div>
            <button 
              type="button"
              onClick={nextMonth}
              className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full text-gray-500 dark:text-gray-400 transition-colors"
            >
              <FaChevronRight size={14} />
            </button>
          </div>

          {/* Days of week */}
          <div className="grid grid-cols-7 mb-2">
            {DAYS.map(day => (
              <div key={day} className="text-center text-xs font-bold text-gray-400 dark:text-gray-500 py-1">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {blanks.map(blank => (
              <div key={`blank-${blank}`} className="w-8 h-8"></div>
            ))}
            
            {days.map(day => {
              const selected = isSelected(day);
              const today = isToday(day);
              
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDate(day)}
                  className={`
                    w-8 h-8 mx-auto flex items-center justify-center rounded-full text-sm font-medium transition-all
                    ${selected 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30' 
                      : today
                        ? 'bg-blue-50 dark:bg-accent-cyan/10 text-blue-600 dark:text-accent-cyan border border-blue-200 dark:border-accent-cyan/30'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10'
                    }
                  `}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/10 flex justify-center">
            <button
              type="button"
              onClick={() => {
                const today = new Date();
                const offset = today.getTimezoneOffset();
                const formatted = new Date(today.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
                onChange({ target: { name, value: formatted } });
                setIsOpen(false);
              }}
              className="text-sm font-semibold text-blue-600 dark:text-accent-cyan hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
            >
              Сьогодні
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
